DO $$ DECLARE d text; BEGIN
 SELECT pg_get_functiondef('public.apply_plan_payment()'::regprocedure) INTO d;
 d:=replace(d,'''Lilas restantes do plano retiradas: ''||NEW.rejection_reason,NEW.id,auth.uid()', '''Lilas restantes do plano retiradas: ''||NEW.rejection_reason,NULL,auth.uid()'); EXECUTE d;
 SELECT pg_get_functiondef('public.track_remaining_plan_lilas()'::regprocedure) INTO d;
 d:=replace(d,'IF NEW.delta>=0 OR NEW.kind NOT IN (''text'',''economy'',''premium'') THEN','IF NEW.delta>=0 THEN'); EXECUTE d;
END $$;
ALTER TABLE public.plan_entitlements DROP CONSTRAINT plan_entitlements_payment_request_id_fkey;
ALTER TABLE public.plan_entitlements ADD CONSTRAINT plan_entitlements_payment_request_id_fkey FOREIGN KEY(payment_request_id) REFERENCES public.payment_requests(id) ON DELETE CASCADE;
ALTER TABLE public.plan_entitlements DROP CONSTRAINT plan_entitlements_user_id_fkey;
ALTER TABLE public.plan_entitlements ADD CONSTRAINT plan_entitlements_user_id_fkey FOREIGN KEY(user_id) REFERENCES public.profiles(id) ON DELETE CASCADE;
ALTER TABLE public.student_free_trials DROP CONSTRAINT student_free_trials_user_id_fkey;
ALTER TABLE public.student_free_trials ADD CONSTRAINT student_free_trials_user_id_fkey FOREIGN KEY(user_id) REFERENCES public.profiles(id) ON DELETE CASCADE;