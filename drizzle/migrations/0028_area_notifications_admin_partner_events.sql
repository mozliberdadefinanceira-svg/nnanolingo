CREATE TABLE public.area_notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  area text NOT NULL CHECK (area IN ('admin','partner')),
  kind text NOT NULL,
  title text NOT NULL,
  body text NOT NULL,
  url text NOT NULL DEFAULT '/',
  dedupe_key text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  read_at timestamptz,
  pushed_at timestamptz,
  UNIQUE (user_id, dedupe_key)
);
CREATE INDEX area_notifications_inbox_idx ON public.area_notifications (user_id, area, created_at DESC);
CREATE INDEX area_notifications_pending_push_idx ON public.area_notifications (created_at) WHERE pushed_at IS NULL;
GRANT SELECT ON public.area_notifications TO authenticated;
GRANT ALL ON public.area_notifications TO service_role;
ALTER TABLE public.area_notifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own area notifications are readable" ON public.area_notifications FOR SELECT TO authenticated USING (user_id = (select auth.uid()));

CREATE TABLE public.learning_leader (
  id smallint PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  user_id uuid,
  xp numeric NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.learning_leader TO service_role;
ALTER TABLE public.learning_leader ENABLE ROW LEVEL SECURITY;
INSERT INTO public.learning_leader (id) VALUES (1);

CREATE OR REPLACE FUNCTION public.notify_admins(_kind text, _title text, _body text, _url text, _dedupe text)
RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  INSERT INTO public.area_notifications (user_id, area, kind, title, body, url, dedupe_key)
  SELECT r.user_id, 'admin', _kind, _title, _body, _url, _dedupe
  FROM public.user_roles r JOIN public.profiles p ON p.id = r.user_id
  WHERE r.role = 'admin'
  ON CONFLICT (user_id, dedupe_key) DO NOTHING;
$$;
CREATE OR REPLACE FUNCTION public.notify_partner(_user uuid, _kind text, _title text, _body text, _url text, _dedupe text, _pushed boolean)
RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  INSERT INTO public.area_notifications (user_id, area, kind, title, body, url, dedupe_key, pushed_at)
  SELECT p.id, 'partner', _kind, _title, _body, _url, _dedupe, CASE WHEN _pushed THEN now() END
  FROM public.profiles p WHERE p.id = _user
  ON CONFLICT (user_id, dedupe_key) DO NOTHING;
$$;
REVOKE EXECUTE ON FUNCTION public.notify_admins(text,text,text,text,text) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.notify_partner(uuid,text,text,text,text,text,boolean) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.mark_area_notifications_read(_area text)
RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  UPDATE public.area_notifications SET read_at = now()
  WHERE user_id = auth.uid() AND area = _area AND read_at IS NULL;
$$;
REVOKE EXECUTE ON FUNCTION public.mark_area_notifications_read(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.mark_area_notifications_read(text) TO authenticated;

CREATE OR REPLACE FUNCTION public.area_person_name(_user uuid)
RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT COALESCE(NULLIF(btrim((SELECT name FROM public.profiles WHERE id = _user)), ''), 'Um aluno');
$$;
REVOKE EXECUTE ON FUNCTION public.area_person_name(uuid) FROM PUBLIC, anon, authenticated;

-- One trigger function for every table event; a failed notice must never block the learner's action.
CREATE OR REPLACE FUNCTION public.area_notify_event()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  who text;
  plan_name text;
BEGIN
  BEGIN
    IF TG_TABLE_NAME = 'profiles' THEN
      IF NEW.created_at > now() - interval '15 minutes' THEN
        PERFORM public.notify_admins('signup', 'Nova conta criada',
          COALESCE(NULLIF(btrim(NEW.name), ''), 'Um aluno') || ' (' || NEW.country || ') acabou de criar conta no NanoLingo.',
          '/administracao', 'signup:' || NEW.id);
      END IF;
    ELSIF TG_TABLE_NAME = 'referrals' THEN
      IF NEW.created_at > now() - interval '15 minutes' THEN
        PERFORM public.notify_partner(NEW.referrer_id, 'referral_joined', 'Novo convidado',
          public.area_person_name(NEW.referred_id) || ' criou conta com o teu convite.', '/convidar', 'referral:' || NEW.referred_id, false);
      END IF;
    ELSIF TG_TABLE_NAME = 'payment_requests' THEN
      IF NOT NEW.is_manual AND NEW.created_at > now() - interval '15 minutes' THEN
        plan_name := CASE WHEN NEW.plan = 'advanced' THEN 'Plano Avançado' ELSE 'Plano Básico' END;
        PERFORM public.notify_admins('receipt', 'Comprovativo enviado',
          public.area_person_name(NEW.user_id) || ' enviou um comprovativo do ' || plan_name || ' (' || NEW.amount || '). Está à espera da sua aprovação — por favor verifique a prova.',
          '/administracao/solicitacoes', 'receipt:' || NEW.id);
      END IF;
    ELSIF TG_TABLE_NAME = 'lilas_purchase_requests' THEN
      IF NEW.created_at > now() - interval '15 minutes' THEN
        PERFORM public.notify_admins('receipt_lilas', 'Comprovativo de Lilas enviado',
          public.area_person_name(NEW.user_id) || ' enviou um comprovativo de ' || NEW.lilas || ' Lilas (' || NEW.amount || '). Está à espera da sua aprovação — por favor verifique a prova.',
          '/administracao/lilas', 'receipt_lilas:' || NEW.id);
      END IF;
    ELSIF TG_TABLE_NAME = 'partner_withdrawals' THEN
      IF TG_OP = 'INSERT' THEN
        PERFORM public.notify_admins('withdrawal', 'Pedido de saque',
          public.area_person_name(NEW.partner_id) || ' pediu um saque de ' || NEW.amount || ' ' || NEW.currency || '.',
          '/administracao/parceiros', 'withdrawal:' || NEW.id);
      ELSIF NEW.status IS DISTINCT FROM OLD.status AND NEW.status IN ('paid','rejected') THEN
        PERFORM public.notify_partner(NEW.partner_id, 'withdrawal_' || NEW.status,
          CASE WHEN NEW.status = 'paid' THEN 'Saque pago' ELSE 'Saque rejeitado' END,
          CASE WHEN NEW.status = 'paid' THEN 'O teu saque de ' || NEW.amount || ' ' || NEW.currency || ' foi pago.'
               ELSE 'O teu saque de ' || NEW.amount || ' ' || NEW.currency || ' foi rejeitado' || CASE WHEN btrim(NEW.rejection_reason) <> '' THEN ': ' || NEW.rejection_reason ELSE '.' END END,
          '/parceiros', 'withdrawal:' || NEW.id || ':' || NEW.status, false);
      END IF;
    ELSIF TG_TABLE_NAME = 'partner_commissions' THEN
      IF TG_OP = 'INSERT' OR NEW.status IS DISTINCT FROM OLD.status THEN
        PERFORM public.notify_partner(NEW.partner_id, 'commission_' || NEW.status,
          CASE NEW.status WHEN 'pending' THEN 'Comissão pendente' WHEN 'available' THEN 'Comissão disponível' ELSE 'Comissão removida' END,
          CASE NEW.status WHEN 'pending' THEN 'O teu convidado ' || public.area_person_name(NEW.buyer_id) || ' pagou um plano. A tua comissão de ' || NEW.amount || ' ' || NEW.currency || ' está pendente de confirmação.'
               WHEN 'available' THEN 'A tua comissão de ' || NEW.amount || ' ' || NEW.currency || ' já está disponível para saque.'
               ELSE 'A comissão de ' || NEW.amount || ' ' || NEW.currency || ' foi removida porque o pagamento não foi confirmado.' END,
          '/parceiros', 'commission:' || NEW.id || ':' || NEW.status, NEW.status IN ('pending','available'));
      END IF;
    ELSIF TG_TABLE_NAME = 'level_exam_attempts' THEN
      IF NEW.status = 'graded' AND OLD.status IS DISTINCT FROM 'graded' AND NOT public.has_role(NEW.user_id, 'admin') THEN
        PERFORM public.notify_admins('exam_finished', 'Exame terminado',
          public.area_person_name(NEW.user_id) || ' terminou a parte "' || NEW.part || '" do exame de nível da Classe ' || NEW.level || ' com ' || NEW.score || '%.',
          '/administracao', 'level_exam:' || NEW.id);
      END IF;
    ELSIF TG_TABLE_NAME = 'oral_defense_attempts' THEN
      IF NEW.status IN ('passed','failed') AND OLD.status IS DISTINCT FROM NEW.status AND NOT public.has_role(NEW.user_id, 'admin') THEN
        who := public.area_person_name(NEW.user_id);
        PERFORM public.notify_admins('exam_finished', 'Defesa oral terminada',
          who || ' terminou a defesa oral da Classe ' || NEW.level || ': ' || CASE WHEN NEW.status = 'passed' THEN 'aprovado' ELSE 'não passou' END || ' (' || NEW.correct || ' de ' || NEW.total || ').',
          '/administracao', 'defense:' || NEW.id);
        IF NEW.status = 'passed' THEN
          PERFORM public.notify_admins('level_up', 'Aluno avançou de nível',
            who || ' passou a defesa da Classe ' || NEW.level || ' e avançou para a Classe ' || (NEW.level + 1) || '.',
            '/administracao', 'level_up_defense:' || NEW.user_id || ':' || NEW.level);
        END IF;
      END IF;
    ELSIF TG_TABLE_NAME = 'class_voice_attempts' THEN
      IF NEW.mode = 'exam_voice' AND NEW.status IN ('passed','failed') AND OLD.status IS DISTINCT FROM NEW.status AND NOT public.has_role(NEW.user_id, 'admin') THEN
        PERFORM public.notify_admins('exam_finished', 'Exame de voz terminado',
          public.area_person_name(NEW.user_id) || ' terminou o exame de voz da Classe ' || NEW.class_number || ': ' || CASE WHEN NEW.status = 'passed' THEN 'aprovado' ELSE 'não passou' END || COALESCE(' (' || NEW.score || '%)', '') || '.',
          '/administracao', 'voice_exam:' || NEW.id);
      END IF;
    ELSIF TG_TABLE_NAME = 'placement_interviews' THEN
      IF NEW.status = 'finished' AND OLD.status IS DISTINCT FROM 'finished' AND NEW.start_class IS NOT NULL AND NOT public.has_role(NEW.user_id, 'admin') THEN
        PERFORM public.notify_admins('placement', 'Conversa de nível terminada',
          public.area_person_name(NEW.user_id) || ' terminou a conversa de nível com a professora e começa na Classe ' || NEW.start_class || '.',
          '/administracao', 'placement_interview:' || NEW.id);
      END IF;
    ELSIF TG_TABLE_NAME = 'certificates' THEN
      PERFORM public.notify_admins('certificate', 'Certificado emitido',
        NEW.student_name || ' recebeu o certificado da Classe ' || NEW.level || '.', '/administracao', 'certificate:' || NEW.id);
    END IF;
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'area_notify_event failed on %: %', TG_TABLE_NAME, SQLERRM;
  END;
  RETURN NEW;
END;
$$;

CREATE TRIGGER area_notify_profiles AFTER INSERT ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.area_notify_event();
CREATE TRIGGER area_notify_referrals AFTER INSERT ON public.referrals FOR EACH ROW EXECUTE FUNCTION public.area_notify_event();
CREATE TRIGGER area_notify_payment_requests AFTER INSERT ON public.payment_requests FOR EACH ROW EXECUTE FUNCTION public.area_notify_event();
CREATE TRIGGER area_notify_lilas_purchases AFTER INSERT ON public.lilas_purchase_requests FOR EACH ROW EXECUTE FUNCTION public.area_notify_event();
CREATE TRIGGER area_notify_withdrawals AFTER INSERT OR UPDATE OF status ON public.partner_withdrawals FOR EACH ROW EXECUTE FUNCTION public.area_notify_event();
CREATE TRIGGER area_notify_commissions AFTER INSERT OR UPDATE OF status ON public.partner_commissions FOR EACH ROW EXECUTE FUNCTION public.area_notify_event();
CREATE TRIGGER area_notify_level_exams AFTER UPDATE OF status ON public.level_exam_attempts FOR EACH ROW EXECUTE FUNCTION public.area_notify_event();
CREATE TRIGGER area_notify_defenses AFTER UPDATE OF status ON public.oral_defense_attempts FOR EACH ROW EXECUTE FUNCTION public.area_notify_event();
CREATE TRIGGER area_notify_voice_exams AFTER UPDATE OF status ON public.class_voice_attempts FOR EACH ROW EXECUTE FUNCTION public.area_notify_event();
CREATE TRIGGER area_notify_placements AFTER UPDATE OF status ON public.placement_interviews FOR EACH ROW EXECUTE FUNCTION public.area_notify_event();
CREATE TRIGGER area_notify_certificates AFTER INSERT ON public.certificates FOR EACH ROW EXECUTE FUNCTION public.area_notify_event();

-- Learning events come from the synced progress row: new exams, placement test, ranking leader and fast starters.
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
      SELECT * INTO leader FROM public.learning_leader WHERE id = 1;
      IF leader.user_id IS NULL OR leader.user_id = NEW.user_id THEN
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
CREATE TRIGGER area_notify_user_progress AFTER UPDATE OF data ON public.user_progress FOR EACH ROW EXECUTE FUNCTION public.area_notify_progress();
REVOKE EXECUTE ON FUNCTION public.area_notify_event() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.area_notify_progress() FROM PUBLIC, anon, authenticated;