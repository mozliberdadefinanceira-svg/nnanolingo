CREATE TABLE public.class_voice_attempts (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL, class_number integer NOT NULL CHECK(class_number BETWEEN 1 AND 16),
 mode text NOT NULL DEFAULT 'teacher' CHECK(mode IN ('teacher','exam_voice')),
 status text NOT NULL DEFAULT 'prepared' CHECK(status IN ('prepared','connecting','active','passed','failed','interrupted','setup_failed')),
 score integer CHECK(score BETWEEN 0 AND 100), feedback text NOT NULL DEFAULT '', mistakes jsonb NOT NULL DEFAULT '[]', review_completed_at timestamptz,
 duration_ms integer NOT NULL CHECK(duration_ms BETWEEN 120000 AND 900000), created_at timestamptz NOT NULL DEFAULT now(),
 expires_at timestamptz NOT NULL DEFAULT now()+interval '10 minutes', started_at timestamptz, finished_at timestamptz
);
GRANT SELECT ON public.class_voice_attempts TO authenticated;
GRANT ALL ON public.class_voice_attempts TO service_role;
ALTER TABLE public.class_voice_attempts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own class voice results" ON public.class_voice_attempts FOR SELECT TO authenticated USING(user_id=(SELECT auth.uid()));
CREATE INDEX class_voice_attempts_owner_idx ON public.class_voice_attempts(user_id,class_number,mode,created_at DESC);
CREATE TABLE public.class_exam_entries (
 user_id uuid NOT NULL, class_number integer NOT NULL CHECK(class_number BETWEEN 1 AND 16), entered_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY(user_id,class_number)
);
GRANT SELECT ON public.class_exam_entries TO authenticated;
GRANT ALL ON public.class_exam_entries TO service_role;
ALTER TABLE public.class_exam_entries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own class exam entries" ON public.class_exam_entries FOR SELECT TO authenticated USING(user_id=(SELECT auth.uid()));
CREATE OR REPLACE FUNCTION public.class_exercises_passed(_user uuid, _class integer) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT coalesce((SELECT bool_and(coalesce((r->>'total')::numeric,0)>0 AND (r->>'answered')::numeric=(r->>'total')::numeric AND (r->>'correct')::numeric BETWEEN 0 AND (r->>'total')::numeric AND (r->>'correct')::numeric/nullif((r->>'total')::numeric,0)>=0.85)
 FROM public.user_progress p CROSS JOIN LATERAL (VALUES(p.data->'exerciseResults'->(_class::text||'-meio')),(p.data->'exerciseResults'->(_class::text||'-final'))) t(r) WHERE p.user_id=_user),false)
$$;
REVOKE ALL ON FUNCTION public.class_exercises_passed(uuid,integer) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.class_exercises_passed(uuid,integer) TO service_role;
CREATE OR REPLACE FUNCTION public.enter_class_exam_for(_user uuid,_class integer) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF _user IS NULL OR _class NOT BETWEEN 1 AND 16 THEN RAISE EXCEPTION 'Classe indisponível'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(_user::text,71));
 IF public.has_role(_user,'admin') THEN RETURN; END IF;
 IF NOT public.class_exercises_passed(_user,_class) THEN RAISE EXCEPTION 'Aprova os Exercícios 1 e 2 com 85%% antes do exame'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.class_voice_attempts WHERE user_id=_user AND class_number=_class AND mode='teacher' AND status='passed' AND score>=70) THEN RAISE EXCEPTION 'Aprova o encontro com o professor com 70%% primeiro'; END IF;
 INSERT INTO public.class_exam_entries(user_id,class_number) VALUES(_user,_class) ON CONFLICT DO NOTHING;
END $$;
REVOKE ALL ON FUNCTION public.enter_class_exam_for(uuid,integer) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.enter_class_exam_for(uuid,integer) TO service_role;
CREATE OR REPLACE FUNCTION public.enter_class_exam(_class integer) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN PERFORM public.enter_class_exam_for(auth.uid(),_class); END $$;
REVOKE ALL ON FUNCTION public.enter_class_exam(integer) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.enter_class_exam(integer) TO authenticated;
CREATE OR REPLACE FUNCTION public.prepare_class_voice(_class integer,_mode text DEFAULT 'teacher') RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE uid uuid:=auth.uid(); aid uuid; latest public.class_voice_attempts; duration integer; is_admin boolean;
BEGIN
 IF uid IS NULL OR _class NOT BETWEEN 1 AND 16 OR _mode NOT IN ('teacher','exam_voice') OR (_mode='exam_voice' AND _class NOT IN (12,16)) THEN RAISE EXCEPTION 'Classe indisponível'; END IF;
 is_admin:=public.has_role(uid,'admin');
 PERFORM pg_advisory_xact_lock(hashtextextended(uid::text,71));
 UPDATE public.class_voice_attempts SET status=CASE WHEN started_at IS NULL THEN 'setup_failed' ELSE 'interrupted' END,finished_at=now() WHERE user_id=uid AND status IN ('prepared','connecting','active') AND expires_at<now();
 IF EXISTS(SELECT 1 FROM public.class_voice_attempts WHERE user_id=uid AND status IN ('prepared','connecting','active')) THEN RAISE EXCEPTION 'Já existe uma conversa preparada ou em curso'; END IF;
 IF NOT is_admin THEN
  IF NOT public.class_exercises_passed(uid,_class) THEN RAISE EXCEPTION 'Aprova os dois exercícios primeiro'; END IF;
  IF _mode='teacher' AND EXISTS(SELECT 1 FROM public.class_exam_entries WHERE user_id=uid AND class_number=_class) THEN RAISE EXCEPTION 'O professor encerrou ao entrares no exame'; END IF;
  IF EXISTS(SELECT 1 FROM public.class_voice_attempts WHERE user_id=uid AND class_number=_class AND mode=_mode AND status='passed') THEN RAISE EXCEPTION 'Encontro aprovado e encerrado'; END IF;
  IF (SELECT count(*) FROM public.class_voice_attempts WHERE user_id=uid AND class_number=_class AND mode=_mode AND created_at >= date_trunc('day',now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC')>=2 THEN RAISE EXCEPTION 'Duas conversas hoje nesta classe. Volta amanhã'; END IF;
  IF _mode='exam_voice' THEN
   PERFORM public.enter_class_exam_for(uid,_class);
   IF NOT public.level_exam_passed(uid,_class) THEN RAISE EXCEPTION 'Aprova as quatro partes antes da parte por voz'; END IF;
  END IF;
 END IF;
 SELECT * INTO latest FROM public.class_voice_attempts WHERE user_id=uid AND class_number=_class AND mode=_mode ORDER BY created_at DESC LIMIT 1;
 IF NOT is_admin AND _mode='teacher' AND latest.status IN ('failed','interrupted') AND latest.review_completed_at IS NULL THEN RAISE EXCEPTION 'Faz a revisão grátis antes de repetir a conversa'; END IF;
 duration:=CASE WHEN _mode='exam_voice' THEN 600000 WHEN latest.id IS NOT NULL THEN 120000 WHEN _class<=2 THEN 180000 WHEN _class<=5 THEN 240000 WHEN _class<=7 THEN 300000 WHEN _class<=10 THEN 360000 WHEN _class<=12 THEN 420000 ELSE 480000 END;
 INSERT INTO public.class_voice_attempts(user_id,class_number,mode,duration_ms) VALUES(uid,_class,_mode,duration) RETURNING id INTO aid;
 RETURN aid;
END $$;
REVOKE ALL ON FUNCTION public.prepare_class_voice(integer,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.prepare_class_voice(integer,text) TO authenticated;
CREATE OR REPLACE FUNCTION public.guard_required_class_voice() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF public.has_role(NEW.user_id,'admin') THEN RETURN NEW; END IF;
 IF NEW.level IN (1,12,16) AND NEW.status IN ('prepared','passed') THEN
  IF NOT EXISTS(SELECT 1 FROM public.class_exam_entries WHERE user_id=NEW.user_id AND class_number=NEW.level) THEN RAISE EXCEPTION 'Conclui os exercícios, o professor e o exame primeiro'; END IF;
  IF NEW.level IN (12,16) AND NOT EXISTS(SELECT 1 FROM public.class_voice_attempts WHERE user_id=NEW.user_id AND class_number=NEW.level AND mode='exam_voice' AND status='passed' AND score>=85) THEN RAISE EXCEPTION 'Aprova a parte do exame por voz com 85%% antes da defesa'; END IF;
 END IF;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.guard_required_class_voice() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER required_class_voice_before_defense BEFORE INSERT OR UPDATE ON public.oral_defense_attempts FOR EACH ROW EXECUTE FUNCTION public.guard_required_class_voice();
CREATE OR REPLACE FUNCTION public.begin_level_exam_part(_user uuid, _level integer, _part text) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE result uuid; best integer; strong integer; last_at timestamptz; is_admin boolean;
BEGIN
 IF _user IS NULL OR _level NOT IN (12,16) OR _part NOT IN ('listening','reading','writing','mediation') THEN RAISE EXCEPTION 'Não autorizado'; END IF;
 is_admin := public.has_role(_user, 'admin');
 PERFORM public.enter_class_exam_for(_user,_level);
 PERFORM pg_advisory_xact_lock(hashtextextended(_user::text,0));
 UPDATE public.level_exam_attempts SET status='correction_failed', finished_at=now(), feedback='A correção foi interrompida. Não há nota; volta depois de duas horas.' WHERE user_id = _user AND status = 'pending' AND created_at < now() - interval '30 minutes';
 IF EXISTS (SELECT 1 FROM public.level_exam_attempts WHERE user_id = _user AND status = 'pending') THEN RAISE EXCEPTION 'Já existe uma parte em correção'; END IF;
 IF NOT is_admin THEN
  IF public.level_exam_passed(_user, _level) THEN RAISE EXCEPTION 'Exame já aprovado'; END IF;
  SELECT max(score) INTO best FROM public.level_exam_attempts WHERE user_id = _user AND level = _level AND part = _part AND status = 'graded';
  SELECT count(*) INTO strong FROM public.level_exam_scores(_user, _level) s WHERE s.score >= 80;
  IF best >= 85 OR (best >= 80 AND strong < 4) THEN RAISE EXCEPTION 'Parte já aprovada'; END IF;
  SELECT max(finished_at) INTO last_at FROM public.level_exam_attempts WHERE user_id = _user AND level = _level AND part = _part AND status <> 'pending';
  IF last_at > now() - interval '2 hours' THEN RAISE EXCEPTION 'Espera duas horas para repetir esta parte'; END IF;
  IF _part IN ('writing','mediation') AND (SELECT count(*) FROM public.level_exam_attempts WHERE user_id = _user AND level = _level AND part = _part AND created_at > now() - interval '24 hours') >= 3 THEN RAISE EXCEPTION 'Limite de três tentativas por dia nesta parte'; END IF;
 END IF;
 INSERT INTO public.level_exam_attempts(user_id, level, part) VALUES (_user, _level, _part) RETURNING id INTO result;
 RETURN result;
END $$;
REVOKE ALL ON FUNCTION public.begin_level_exam_part(uuid, integer, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.begin_level_exam_part(uuid, integer, text) TO service_role;

