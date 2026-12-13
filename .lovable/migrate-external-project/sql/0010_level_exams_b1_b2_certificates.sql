ALTER TABLE public.oral_defense_attempts DROP CONSTRAINT IF EXISTS oral_defense_attempts_level_check;
ALTER TABLE public.oral_defense_attempts ADD CONSTRAINT oral_defense_attempts_level_check CHECK (level BETWEEN 1 AND 24);

CREATE TABLE public.level_exam_attempts (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL,
 level integer NOT NULL CHECK (level IN (12,16)),
 part text NOT NULL CHECK (part IN ('listening','reading','writing','mediation')),
 status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','graded')),
 score integer NOT NULL DEFAULT 0 CHECK (score BETWEEN 0 AND 100),
 feedback text NOT NULL DEFAULT '',
 topics jsonb NOT NULL DEFAULT '[]'::jsonb,
 created_at timestamptz NOT NULL DEFAULT now(),
 finished_at timestamptz
);
GRANT SELECT ON public.level_exam_attempts TO authenticated;
GRANT ALL ON public.level_exam_attempts TO service_role;
ALTER TABLE public.level_exam_attempts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Students read own level exam attempts" ON public.level_exam_attempts FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE INDEX level_exam_attempts_user_idx ON public.level_exam_attempts(user_id, level, part, created_at DESC);
CREATE UNIQUE INDEX one_pending_level_exam_part ON public.level_exam_attempts(user_id) WHERE status = 'pending';

CREATE TABLE public.certificates (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL,
 level integer NOT NULL CHECK (level IN (12,16)),
 code text NOT NULL UNIQUE,
 student_name text NOT NULL,
 scores jsonb NOT NULL,
 issued_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE (user_id, level)
);
GRANT SELECT ON public.certificates TO authenticated;
GRANT ALL ON public.certificates TO service_role;
ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Students read own certificates" ON public.certificates FOR SELECT TO authenticated USING (user_id = (select auth.uid()));

CREATE OR REPLACE FUNCTION public.level_exam_scores(_user uuid, _level integer) RETURNS TABLE(part text, score integer) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
 SELECT a.part, max(a.score)::integer FROM public.level_exam_attempts a WHERE a.user_id = _user AND a.level = _level AND a.status = 'graded' GROUP BY a.part;
$$;
REVOKE ALL ON FUNCTION public.level_exam_scores(uuid, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.level_exam_scores(uuid, integer) TO service_role;

CREATE OR REPLACE FUNCTION public.level_exam_passed(_user uuid, _level integer) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
 SELECT count(*) = 4 AND min(s.score) >= 80 AND avg(s.score) >= 85 FROM public.level_exam_scores(_user, _level) s;
$$;
REVOKE ALL ON FUNCTION public.level_exam_passed(uuid, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.level_exam_passed(uuid, integer) TO service_role;

CREATE OR REPLACE FUNCTION public.begin_level_exam_part(_user uuid, _level integer, _part text) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE result uuid; best integer; strong integer; last_at timestamptz;
BEGIN
 IF _user IS NULL OR _level NOT IN (12,16) OR _part NOT IN ('listening','reading','writing','mediation') THEN RAISE EXCEPTION 'Não autorizado'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(_user::text,0));
 DELETE FROM public.level_exam_attempts WHERE user_id = _user AND status = 'pending' AND created_at < now() - interval '10 minutes';
 IF EXISTS (SELECT 1 FROM public.level_exam_attempts WHERE user_id = _user AND status = 'pending') THEN RAISE EXCEPTION 'Já existe uma parte em correção'; END IF;
 IF public.level_exam_passed(_user, _level) THEN RAISE EXCEPTION 'Exame já aprovado'; END IF;
 SELECT max(score) INTO best FROM public.level_exam_attempts WHERE user_id = _user AND level = _level AND part = _part AND status = 'graded';
 SELECT count(*) INTO strong FROM public.level_exam_scores(_user, _level) s WHERE s.score >= 80;
 IF best >= 85 OR (best >= 80 AND strong < 4) THEN RAISE EXCEPTION 'Parte já aprovada'; END IF;
 SELECT max(finished_at) INTO last_at FROM public.level_exam_attempts WHERE user_id = _user AND level = _level AND part = _part AND status = 'graded';
 IF last_at > now() - interval '2 hours' THEN RAISE EXCEPTION 'Espera duas horas para repetir esta parte'; END IF;
 IF _part IN ('writing','mediation') AND (SELECT count(*) FROM public.level_exam_attempts WHERE user_id = _user AND level = _level AND part = _part AND created_at > now() - interval '24 hours') >= 3 THEN RAISE EXCEPTION 'Limite de três tentativas por dia nesta parte'; END IF;
 INSERT INTO public.level_exam_attempts(user_id, level, part) VALUES (_user, _level, _part) RETURNING id INTO result;
 RETURN result;
END $$;
REVOKE ALL ON FUNCTION public.begin_level_exam_part(uuid, integer, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.begin_level_exam_part(uuid, integer, text) TO service_role;

CREATE OR REPLACE FUNCTION public.prepare_oral_defense(_level integer) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE uid uuid := auth.uid(); result uuid; progress jsonb; phase jsonb; i integer;
BEGIN
 IF uid IS NULL OR _level NOT IN (1,12,16) THEN RAISE EXCEPTION 'Não autorizado'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(uid::text,0));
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
 UPDATE public.oral_defense_attempts SET status = CASE WHEN started_at IS NULL THEN 'setup_failed' ELSE 'interrupted' END, finished_at = now() WHERE user_id=uid AND status IN ('prepared','connecting','active') AND expires_at < now();
 IF EXISTS (SELECT 1 FROM public.oral_defense_attempts WHERE user_id=uid AND level=_level AND status IN ('failed','interrupted') AND finished_at > now()-interval '2 hours') THEN RAISE EXCEPTION 'Espera duas horas para repetir a defesa'; END IF;
 IF _level <> 1 AND (SELECT count(*) FROM public.oral_defense_attempts WHERE user_id=uid AND level=_level AND started_at > now()-interval '24 hours') >= 3 THEN RAISE EXCEPTION 'Limite de três defesas por dia'; END IF;
 IF EXISTS (SELECT 1 FROM public.oral_defense_attempts WHERE user_id=uid AND status IN ('prepared','connecting','active')) THEN RAISE EXCEPTION 'Já existe uma defesa em curso'; END IF;
 INSERT INTO public.oral_defense_attempts(user_id,level) VALUES(uid,_level) RETURNING id INTO result;
 RETURN result;
END $$;
REVOKE ALL ON FUNCTION public.prepare_oral_defense(integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.prepare_oral_defense(integer) TO authenticated;

CREATE OR REPLACE FUNCTION public.issue_level_certificate() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE parts jsonb; overall integer; student text;
BEGIN
 IF NEW.level NOT IN (12,16) OR NEW.status <> 'passed' OR OLD.status = 'passed' OR NEW.total <= 0 THEN RETURN NEW; END IF;
 IF NOT public.level_exam_passed(NEW.user_id, NEW.level) THEN RETURN NEW; END IF;
 SELECT jsonb_object_agg(s.part, s.score), round(avg(s.score))::integer INTO parts, overall FROM public.level_exam_scores(NEW.user_id, NEW.level) s;
 SELECT nullif(btrim(p.name), '') INTO student FROM public.profiles p WHERE p.id = NEW.user_id;
 INSERT INTO public.certificates(user_id, level, code, student_name, scores)
 VALUES (NEW.user_id, NEW.level,
  'NL-' || CASE NEW.level WHEN 12 THEN 'B1' ELSE 'B2' END || '-' || upper(substr(replace(gen_random_uuid()::text,'-',''),1,12)),
  coalesce(student, 'Aluno NanoLingo'),
  parts || jsonb_build_object('overall', overall, 'defense', round(NEW.correct * 100.0 / NEW.total)::integer))
 ON CONFLICT (user_id, level) DO NOTHING;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.issue_level_certificate() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER issue_level_certificate_on_pass AFTER UPDATE OF status ON public.oral_defense_attempts FOR EACH ROW EXECUTE FUNCTION public.issue_level_certificate();

CREATE OR REPLACE FUNCTION public.verify_certificate(_code text) RETURNS TABLE(code text, student_name text, level integer, issued_at timestamptz, scores jsonb) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
 SELECT c.code, c.student_name, c.level, c.issued_at, c.scores FROM public.certificates c WHERE c.code = upper(btrim(_code)) AND length(_code) BETWEEN 10 AND 40;
$$;
REVOKE ALL ON FUNCTION public.verify_certificate(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.verify_certificate(text) TO anon, authenticated, service_role;
