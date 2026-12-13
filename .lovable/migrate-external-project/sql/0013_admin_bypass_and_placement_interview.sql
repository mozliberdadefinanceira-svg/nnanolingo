CREATE OR REPLACE FUNCTION public.prepare_oral_defense(_level integer) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE uid uuid := auth.uid(); result uuid; progress jsonb; phase jsonb; i integer; is_admin boolean;
BEGIN
 IF uid IS NULL OR _level NOT IN (1,12,16) THEN RAISE EXCEPTION 'Não autorizado'; END IF;
 is_admin := public.has_role(uid, 'admin');
 PERFORM pg_advisory_xact_lock(hashtextextended(uid::text,0));
 UPDATE public.oral_defense_attempts SET status = CASE WHEN started_at IS NULL THEN 'setup_failed' ELSE 'interrupted' END, finished_at = now() WHERE user_id=uid AND status IN ('prepared','connecting','active') AND (expires_at < now() OR is_admin);
 IF NOT is_admin THEN
  IF EXISTS (SELECT 1 FROM public.oral_defense_attempts WHERE user_id=uid AND level=_level AND status='passed') THEN RAISE EXCEPTION 'Defesa aprovada e encerrada'; END IF;
  IF _level = 1 THEN
   SELECT data INTO progress FROM public.user_progress WHERE user_id = uid;
   FOR i IN 1..3 LOOP
    phase := progress->'examPhases'->(_level::text || '-' || i::text);
    IF phase IS NULL OR coalesce((phase->>'total')::integer,0) <> 20 OR coalesce((phase->>'answered')::integer,0) <> 20 OR coalesce((phase->>'correct')::integer,0) < 17 OR coalesce((phase->>'correct')::integer,0)>20 THEN RAISE EXCEPTION 'Conclui as três fases do exame com pelo menos 85%%'; END IF;
   END LOOP;
  ELSIF NOT public.level_exam_passed(uid, _level) THEN
   RAISE EXCEPTION 'Aprova as quatro partes do exame primeiro: 80%% em cada parte e 85%% de nota geral';
  END IF;
  IF EXISTS (SELECT 1 FROM public.oral_defense_attempts WHERE user_id=uid AND level=_level AND status IN ('failed','interrupted') AND finished_at > now()-interval '2 hours') THEN RAISE EXCEPTION 'Espera duas horas para repetir a defesa'; END IF;
  IF _level <> 1 AND (SELECT count(*) FROM public.oral_defense_attempts WHERE user_id=uid AND level=_level AND started_at > now()-interval '24 hours') >= 3 THEN RAISE EXCEPTION 'Limite de três defesas por dia'; END IF;
  IF EXISTS (SELECT 1 FROM public.oral_defense_attempts WHERE user_id=uid AND status IN ('prepared','connecting','active')) THEN RAISE EXCEPTION 'Já existe uma defesa em curso'; END IF;
 END IF;
 INSERT INTO public.oral_defense_attempts(user_id,level) VALUES(uid,_level) RETURNING id INTO result;
 RETURN result;
END $$;
REVOKE ALL ON FUNCTION public.prepare_oral_defense(integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.prepare_oral_defense(integer) TO authenticated;

CREATE OR REPLACE FUNCTION public.guard_level_defense_paid_start() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF NEW.level IN (12,16) AND NEW.status='connecting' AND OLD.status='prepared' THEN
  PERFORM pg_advisory_xact_lock(hashtextextended(NEW.user_id::text,0));
  IF NOT public.has_role(NEW.user_id, 'admin') AND (SELECT count(*) FROM public.oral_defense_attempts a WHERE a.user_id=NEW.user_id AND a.level=NEW.level AND a.claimed_at>now()-interval '24 hours') >= 3 THEN RAISE EXCEPTION 'Limite de três defesas por dia'; END IF;
  NEW.claimed_at := now();
 END IF;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.guard_level_defense_paid_start() FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.validate_level_defense_result() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
 IF NEW.level IN (12,16) AND NEW.status = 'passed' THEN
  IF NEW.total <> 100 OR NEW.correct < 90 OR NEW.correct > 100 OR jsonb_array_length(NEW.answers) <> 11
     OR (NOT public.level_exam_passed(NEW.user_id, NEW.level) AND NOT public.has_role(NEW.user_id, 'admin')) THEN
   RAISE EXCEPTION 'Defesa incompleta ou nota inferior a 90%%';
  END IF;
 END IF;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.validate_level_defense_result() FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.begin_level_exam_part(_user uuid, _level integer, _part text) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE result uuid; best integer; strong integer; last_at timestamptz; is_admin boolean;
BEGIN
 IF _user IS NULL OR _level NOT IN (12,16) OR _part NOT IN ('listening','reading','writing','mediation') THEN RAISE EXCEPTION 'Não autorizado'; END IF;
 is_admin := public.has_role(_user, 'admin');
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

CREATE TABLE public.placement_interviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  status text NOT NULL DEFAULT 'prepared' CHECK (status IN ('prepared','connecting','active','finished','interrupted','setup_failed')),
  start_class integer CHECK (start_class BETWEEN 1 AND 16),
  wait_c1 boolean NOT NULL DEFAULT false,
  summary text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL DEFAULT (now() + interval '10 minutes'),
  started_at timestamptz,
  finished_at timestamptz
);
CREATE INDEX placement_interviews_user_idx ON public.placement_interviews(user_id);
ALTER TABLE public.placement_interviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Students read own placement" ON public.placement_interviews FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()));
GRANT SELECT ON public.placement_interviews TO authenticated;
GRANT ALL ON public.placement_interviews TO service_role;

CREATE OR REPLACE FUNCTION public.prepare_placement_interview() RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE uid uuid := auth.uid(); result uuid;
BEGIN
 IF uid IS NULL THEN RAISE EXCEPTION 'Não autorizado'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(uid::text,1));
 IF EXISTS (SELECT 1 FROM public.placement_interviews WHERE user_id = uid AND start_class IS NOT NULL) THEN RAISE EXCEPTION 'A entrevista de nível já foi feita'; END IF;
 UPDATE public.placement_interviews SET status = CASE WHEN started_at IS NULL THEN 'setup_failed' ELSE 'interrupted' END, finished_at = now()
  WHERE user_id = uid AND status IN ('prepared','connecting','active') AND (expires_at < now() OR status = 'prepared');
 IF EXISTS (SELECT 1 FROM public.placement_interviews WHERE user_id = uid AND status IN ('connecting','active')) THEN RAISE EXCEPTION 'A entrevista já está a decorrer'; END IF;
 IF (SELECT count(*) FROM public.placement_interviews WHERE user_id = uid AND started_at IS NOT NULL) >= 3 THEN RAISE EXCEPTION 'A entrevista de nível já foi feita'; END IF;
 INSERT INTO public.placement_interviews(user_id) VALUES (uid) RETURNING id INTO result;
 RETURN result;
END $$;
REVOKE ALL ON FUNCTION public.prepare_placement_interview() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.prepare_placement_interview() TO authenticated;