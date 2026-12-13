ALTER TABLE public.oral_defense_attempts ADD COLUMN claimed_at timestamptz;
CREATE OR REPLACE FUNCTION public.guard_level_defense_paid_start() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF NEW.level IN (12,16) AND NEW.status='connecting' AND OLD.status='prepared' THEN
  PERFORM pg_advisory_xact_lock(hashtextextended(NEW.user_id::text,0));
  IF (SELECT count(*) FROM public.oral_defense_attempts a WHERE a.user_id=NEW.user_id AND a.level=NEW.level AND a.claimed_at>now()-interval '24 hours') >= 3 THEN RAISE EXCEPTION 'Limite de três defesas por dia'; END IF;
  NEW.claimed_at := now();
 END IF;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.guard_level_defense_paid_start() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER guard_level_defense_paid_start BEFORE UPDATE OF status ON public.oral_defense_attempts FOR EACH ROW EXECUTE FUNCTION public.guard_level_defense_paid_start();
