CREATE TABLE public.oral_defense_attempts (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL,
 level integer NOT NULL CHECK (level BETWEEN 1 AND 10),
 status text NOT NULL DEFAULT 'prepared' CHECK (status IN ('prepared','connecting','active','passed','failed','interrupted','setup_failed')),
 created_at timestamptz NOT NULL DEFAULT now(),
 expires_at timestamptz NOT NULL DEFAULT now() + interval '5 minutes',
 started_at timestamptz,
 finished_at timestamptz,
 answers jsonb NOT NULL DEFAULT '[]'::jsonb,
 correct integer NOT NULL DEFAULT 0,
 total integer NOT NULL DEFAULT 0,
 feedback text NOT NULL DEFAULT ''
);
GRANT SELECT ON public.oral_defense_attempts TO authenticated;
GRANT ALL ON public.oral_defense_attempts TO service_role;
ALTER TABLE public.oral_defense_attempts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Students read own oral defense" ON public.oral_defense_attempts FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE UNIQUE INDEX one_active_oral_defense ON public.oral_defense_attempts(user_id) WHERE status IN ('prepared','connecting','active');
CREATE OR REPLACE FUNCTION public.prepare_oral_defense(_level integer) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE uid uuid := auth.uid(); result uuid; progress jsonb; phase jsonb; i integer;
BEGIN
 IF uid IS NULL OR _level NOT BETWEEN 1 AND 10 THEN RAISE EXCEPTION 'Não autorizado'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(uid::text,0));
 SELECT data INTO progress FROM public.user_progress WHERE user_id = uid;
 FOR i IN 1..3 LOOP
  phase := progress->'examPhases'->(_level::text || '-' || i::text);
  IF phase IS NULL OR coalesce((phase->>'total')::integer,0) <> 20 OR coalesce((phase->>'answered')::integer,0) <> 20 OR coalesce((phase->>'correct')::integer,0) < 17 THEN RAISE EXCEPTION 'Conclui as três fases do exame com pelo menos 85%%'; END IF;
 END LOOP;
 UPDATE public.oral_defense_attempts SET status = CASE WHEN started_at IS NULL THEN 'setup_failed' ELSE 'interrupted' END, finished_at = now() WHERE user_id=uid AND status IN ('prepared','connecting','active') AND expires_at < now();
 IF EXISTS (SELECT 1 FROM public.oral_defense_attempts WHERE user_id=uid AND level=_level AND status IN ('failed','interrupted') AND finished_at > now()-interval '24 hours') THEN RAISE EXCEPTION 'Espera 24 horas para repetir a defesa'; END IF;
 IF EXISTS (SELECT 1 FROM public.oral_defense_attempts WHERE user_id=uid AND status IN ('prepared','connecting','active')) THEN RAISE EXCEPTION 'Já existe uma defesa em curso'; END IF;
 IF EXISTS (SELECT 1 FROM public.oral_defense_attempts WHERE user_id=uid AND level=_level AND status='passed') THEN RAISE EXCEPTION 'Defesa já aprovada'; END IF;
 INSERT INTO public.oral_defense_attempts(user_id,level) VALUES(uid,_level) RETURNING id INTO result;
 RETURN result;
END $$;
REVOKE ALL ON FUNCTION public.prepare_oral_defense(integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.prepare_oral_defense(integer) TO authenticated;
CREATE OR REPLACE FUNCTION public.my_defense_results() RETURNS TABLE(level integer,passed boolean,retry_at timestamptz,correct integer,total integer,feedback text) LANGUAGE sql SECURITY DEFINER SET search_path=public STABLE AS $$
 SELECT DISTINCT ON (a.level) a.level, a.status='passed', CASE WHEN a.status IN ('failed','interrupted') THEN a.finished_at+interval '24 hours' ELSE NULL END,a.correct,a.total,a.feedback FROM public.oral_defense_attempts a WHERE a.user_id=auth.uid() AND a.status IN ('passed','failed','interrupted','setup_failed') ORDER BY a.level,(a.status='passed') DESC,a.finished_at DESC;
$$;
REVOKE ALL ON FUNCTION public.my_defense_results() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.my_defense_results() TO authenticated;