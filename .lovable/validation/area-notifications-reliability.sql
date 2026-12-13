ALTER TABLE public.area_notifications ADD COLUMN push_claimed_at timestamptz, ADD COLUMN push_retry_at timestamptz;
CREATE OR REPLACE FUNCTION public.claim_area_notification_pushes()
RETURNS SETOF public.area_notifications LANGUAGE sql SECURITY DEFINER SET search_path=public AS $$
  WITH pending AS (
    SELECT a.id FROM public.area_notifications a
    WHERE a.pushed_at IS NULL AND a.created_at > now()-interval '1 day'
      AND (a.push_claimed_at IS NULL OR a.push_claimed_at < now()-interval '10 minutes')
      AND (a.push_retry_at IS NULL OR a.push_retry_at <= now())
      AND EXISTS (SELECT 1 FROM public.push_subscriptions s WHERE s.user_id=a.user_id)
    ORDER BY a.created_at LIMIT 50 FOR UPDATE SKIP LOCKED
  )
  UPDATE public.area_notifications a SET push_claimed_at=now()
  FROM pending WHERE a.id=pending.id RETURNING a.*;
$$;
REVOKE EXECUTE ON FUNCTION public.claim_area_notification_pushes() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.claim_area_notification_pushes() TO service_role;
CREATE OR REPLACE FUNCTION public.area_notify_progress()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  who text;
  n int;
  new_xp numeric; old_xp numeric;
  new_topics int; old_topics int;
  joined timestamptz; age interval; average numeric;
  leader public.learning_leader%ROWTYPE;
  step record;
  fail record;
BEGIN
  BEGIN
    IF public.has_role(NEW.user_id, 'admin') THEN RETURN NEW; END IF;
    who := public.area_person_name(NEW.user_id);

    IF jsonb_typeof(NEW.data->'examsPassed') = 'array' THEN
      FOR n IN
        SELECT (e.value)::text::int FROM jsonb_array_elements(NEW.data->'examsPassed') e
        WHERE jsonb_typeof(e.value) = 'number'
          AND NOT COALESCE(CASE WHEN jsonb_typeof(OLD.data->'examsPassed') = 'array' THEN OLD.data->'examsPassed' END, '[]'::jsonb) @> jsonb_build_array(e.value)
      LOOP
        PERFORM public.notify_admins('exam_finished', 'Exame terminado', who || ' terminou e passou no exame da Classe ' || n || '.', '/administracao', 'exam:' || NEW.user_id || ':' || n);
        PERFORM public.notify_admins('level_up', 'Aluno avançou de nível', who || ' passou da Classe ' || n || ' para a Classe ' || (n + 1) || '.', '/administracao', 'level_up:' || NEW.user_id || ':' || n);
      END LOOP;
    END IF;

    IF jsonb_typeof(NEW.data->'advanceFailedAt') = 'object' THEN
      FOR fail IN
        SELECT f.key, f.value FROM jsonb_each_text(NEW.data->'advanceFailedAt') f
        WHERE f.value IS DISTINCT FROM (CASE WHEN jsonb_typeof(OLD.data->'advanceFailedAt') = 'object' THEN OLD.data->'advanceFailedAt'->>f.key END)
      LOOP
        PERFORM public.notify_admins('exam_finished', 'Exame terminado', who || ' terminou o exame de avanço (' || fail.key || ') sem passar. Pode tentar de novo mais tarde.', '/administracao', 'advance_failed:' || NEW.user_id || ':' || fail.key || ':' || fail.value);
      END LOOP;
    END IF;

    IF NEW.data->'profile'->>'placedAt' IS NOT NULL AND NEW.data->'profile'->>'placedBy' = 'test'
       AND (OLD.data->'profile'->>'placedAt') IS DISTINCT FROM (NEW.data->'profile'->>'placedAt') THEN
      PERFORM public.notify_admins('placement', 'Teste de nível terminado',
        who || ' terminou o teste de nível e começa na Classe ' || COALESCE(substring(NEW.data->'profile'->>'level' from '^c(\d+)$'), '1') || '.',
        '/administracao', 'placement_test:' || NEW.user_id);
    END IF;

    new_xp := CASE WHEN jsonb_typeof(NEW.data->'xp') = 'number' THEN (NEW.data->>'xp')::numeric ELSE 0 END;
    old_xp := CASE WHEN jsonb_typeof(OLD.data->'xp') = 'number' THEN (OLD.data->>'xp')::numeric ELSE 0 END;
    IF new_xp > old_xp THEN
      SELECT * INTO leader FROM public.learning_leader WHERE id = 1 FOR UPDATE;
      IF leader.user_id IS NULL THEN
        UPDATE public.learning_leader SET user_id = NEW.user_id, xp = new_xp, updated_at = now() WHERE id = 1;
        PERFORM public.notify_admins('rank_first', 'Novo 1.º lugar no ranking', who || ' chegou ao 1.º lugar do ranking de aprendizagem com ' || new_xp || ' XP.', '/administracao', 'rank_first:' || NEW.user_id || ':' || to_char(now(), 'YYYY-MM-DD'));
      ELSIF leader.user_id = NEW.user_id THEN
        UPDATE public.learning_leader SET user_id = NEW.user_id, xp = new_xp, updated_at = now() WHERE id = 1 AND (user_id IS NULL OR xp < new_xp);
      ELSIF new_xp > leader.xp THEN
        UPDATE public.learning_leader SET user_id = NEW.user_id, xp = new_xp, updated_at = now() WHERE id = 1;
        PERFORM public.notify_admins('rank_first', 'Novo 1.º lugar no ranking',
          who || ' chegou ao 1.º lugar do ranking de aprendizagem com ' || new_xp || ' XP, ultrapassando ' || public.area_person_name(leader.user_id) || '.',
          '/administracao', 'rank_first:' || NEW.user_id || ':' || to_char(now(), 'YYYY-MM-DD'));
      END IF;
    END IF;

    new_topics := CASE WHEN jsonb_typeof(NEW.data->'topicsDone') = 'array' THEN jsonb_array_length(NEW.data->'topicsDone') ELSE 0 END;
    old_topics := CASE WHEN jsonb_typeof(OLD.data->'topicsDone') = 'array' THEN jsonb_array_length(OLD.data->'topicsDone') ELSE 0 END;
    IF new_topics > old_topics AND new_topics >= 3 THEN
      SELECT created_at INTO joined FROM public.profiles WHERE id = NEW.user_id;
      age := now() - COALESCE(joined, now());
      FOR step IN SELECT * FROM (VALUES (3, interval '1 day'), (5, interval '2 days'), (8, interval '4 days'), (12, interval '7 days'), (20, interval '14 days')) AS s(topics, within)
      LOOP
        IF new_topics >= step.topics AND old_topics < step.topics AND age <= step.within THEN
          SELECT COALESCE(avg(jsonb_array_length(u.data->'topicsDone')), 0) INTO average
          FROM public.user_progress u
          WHERE u.user_id <> NEW.user_id AND jsonb_typeof(u.data->'topicsDone') = 'array' AND u.updated_at > now() - interval '60 days';
          IF new_topics > average THEN
            PERFORM public.notify_admins('fast_learner', 'Aluno em destaque',
              who || ' merece um elogio: criou conta ' || CASE WHEN age < interval '1 day' THEN 'hoje' WHEN age < interval '2 days' THEN 'ontem' ELSE 'há ' || extract(day FROM age)::int || ' dias' END
                || ' e já concluiu ' || new_topics || ' temas. A média dos outros alunos é ' || round(average, 1) || '.',
              '/administracao', 'fast_learner:' || NEW.user_id || ':' || step.topics);
          END IF;
        END IF;
      END LOOP;
    END IF;
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'area_notify_progress failed: %', SQLERRM;
  END;
  RETURN NEW;
END;
$$;
DROP TRIGGER area_notify_user_progress ON public.user_progress;
CREATE TRIGGER area_notify_user_progress AFTER INSERT OR UPDATE OF data ON public.user_progress FOR EACH ROW EXECUTE FUNCTION public.area_notify_progress();
