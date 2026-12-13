CREATE OR REPLACE FUNCTION public.issue_level_certificate() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE parts jsonb; overall integer; student text;
BEGIN
 IF NEW.level NOT IN (12,16) OR NEW.status <> 'passed' OR OLD.status = 'passed' OR NEW.total <= 0 THEN RETURN NEW; END IF;
 -- The administrator account is for reviewing the course, never for certification.
 IF public.has_role(NEW.user_id, 'admin') THEN RETURN NEW; END IF;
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