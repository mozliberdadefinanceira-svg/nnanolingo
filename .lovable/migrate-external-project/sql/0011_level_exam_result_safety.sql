CREATE OR REPLACE FUNCTION public.validate_level_defense_result() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
 IF NEW.level IN (12,16) AND NEW.status = 'passed' THEN
  IF NEW.total <> 100 OR NEW.correct < 90 OR NEW.correct > 100 OR NOT public.level_exam_passed(NEW.user_id, NEW.level) OR jsonb_array_length(NEW.answers) <> 11 THEN
   RAISE EXCEPTION 'Defesa incompleta ou nota inferior a 90%%';
  END IF;
 END IF;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.validate_level_defense_result() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER validate_level_defense_result BEFORE UPDATE OF status ON public.oral_defense_attempts FOR EACH ROW EXECUTE FUNCTION public.validate_level_defense_result();
ALTER TABLE public.level_exam_attempts DROP CONSTRAINT level_exam_attempts_status_check;
ALTER TABLE public.level_exam_attempts ADD CONSTRAINT level_exam_attempts_status_check CHECK (status IN ('pending','graded','correction_failed'));
CREATE OR REPLACE FUNCTION public.begin_level_exam_part(_user uuid, _level integer, _part text) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE result uuid; best integer; strong integer; last_at timestamptz;
BEGIN
 IF _user IS NULL OR _level NOT IN (12,16) OR _part NOT IN ('listening','reading','writing','mediation') THEN RAISE EXCEPTION 'Não autorizado'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(_user::text,0));
 UPDATE public.level_exam_attempts SET status='correction_failed', finished_at=now(), feedback='A correção foi interrompida. Não há nota; volta depois de duas horas.' WHERE user_id = _user AND status = 'pending' AND created_at < now() - interval '30 minutes';
 IF EXISTS (SELECT 1 FROM public.level_exam_attempts WHERE user_id = _user AND status = 'pending') THEN RAISE EXCEPTION 'Já existe uma parte em correção'; END IF;
 IF public.level_exam_passed(_user, _level) THEN RAISE EXCEPTION 'Exame já aprovado'; END IF;
 SELECT max(score) INTO best FROM public.level_exam_attempts WHERE user_id = _user AND level = _level AND part = _part AND status = 'graded';
 SELECT count(*) INTO strong FROM public.level_exam_scores(_user, _level) s WHERE s.score >= 80;
 IF best >= 85 OR (best >= 80 AND strong < 4) THEN RAISE EXCEPTION 'Parte já aprovada'; END IF;
 SELECT max(finished_at) INTO last_at FROM public.level_exam_attempts WHERE user_id = _user AND level = _level AND part = _part AND status <> 'pending';
 IF last_at > now() - interval '2 hours' THEN RAISE EXCEPTION 'Espera duas horas para repetir esta parte'; END IF;
 IF _part IN ('writing','mediation') AND (SELECT count(*) FROM public.level_exam_attempts WHERE user_id = _user AND level = _level AND part = _part AND created_at > now() - interval '24 hours') >= 3 THEN RAISE EXCEPTION 'Limite de três tentativas por dia nesta parte'; END IF;
 INSERT INTO public.level_exam_attempts(user_id, level, part) VALUES (_user, _level, _part) RETURNING id INTO result;
 RETURN result;
END $$;
REVOKE ALL ON FUNCTION public.begin_level_exam_part(uuid, integer, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.begin_level_exam_part(uuid, integer, text) TO service_role;