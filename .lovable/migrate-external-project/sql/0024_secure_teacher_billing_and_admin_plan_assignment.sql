DO $$ DECLARE definition text; BEGIN SELECT pg_get_functiondef('public.validate_payment_request()'::regprocedure) INTO definition; definition:=replace(definition,'public.money(NEW.amount)<=0','(public.money(NEW.amount)<0 OR (public.money(NEW.amount)=0 AND current_setting(''nanolingo.plan_assignment'',true) IS DISTINCT FROM ''on''))'); EXECUTE definition; END $$;
CREATE OR REPLACE FUNCTION public.admin_assign_paid_plan(_user uuid,_plan text,_key uuid) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE c text; pid uuid; BEGIN
 IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Administrator required' USING ERRCODE='42501'; END IF;
 IF _plan NOT IN ('basic','advanced') OR _key IS NULL THEN RAISE EXCEPTION 'Invalid plan'; END IF;
 SELECT CASE country WHEN 'BR' THEN 'BR' ELSE 'MZ' END INTO c FROM public.profiles WHERE id=_user FOR UPDATE; IF NOT FOUND THEN RAISE EXCEPTION 'Student not found'; END IF;
 SELECT r.id INTO pid FROM public.payment_requests r JOIN public.plan_entitlements e ON e.payment_request_id=r.id WHERE r.user_id=_user AND r.plan=_plan AND r.is_manual AND public.money(r.amount)=0 AND r.status='approved' AND e.revoked_at IS NULL AND e.expires_at>now() ORDER BY e.expires_at DESC LIMIT 1; IF FOUND THEN RETURN pid; END IF;
 SELECT id INTO pid FROM public.payment_requests WHERE id=_key AND user_id=_user AND plan=_plan AND is_manual; IF FOUND THEN RETURN pid; END IF;
 PERFORM set_config('nanolingo.manual_payment','on',true); PERFORM set_config('nanolingo.plan_assignment','on',true);
 INSERT INTO public.payment_requests(id,user_id,plan,country,method,reference,amount,is_manual,commission_enabled,status,reviewed_by,reviewed_at) VALUES(_key,_user,_plan,c,'bank','Plano atribuído pelo administrador '||_key::text,'0',true,false,'approved',auth.uid(),now()) RETURNING id INTO pid;
 PERFORM set_config('nanolingo.manual_payment','off',true); PERFORM set_config('nanolingo.plan_assignment','off',true); RETURN pid; END $$;
REVOKE ALL ON FUNCTION public.admin_assign_paid_plan(uuid,text,uuid) FROM PUBLIC,anon; GRANT EXECUTE ON FUNCTION public.admin_assign_paid_plan(uuid,text,uuid) TO authenticated,service_role;
REVOKE ALL ON FUNCTION public.complete_teacher_turn(uuid,text,text,text,numeric,uuid) FROM PUBLIC,anon,authenticated;
REVOKE ALL ON FUNCTION public.consume_teacher_lilas(text,numeric,uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.complete_teacher_turn(uuid,text,text,text,numeric,uuid),public.consume_teacher_lilas(text,numeric,uuid) TO service_role;
CREATE OR REPLACE FUNCTION public.complete_teacher_turn_trusted(_user uuid,_thread_id uuid,_user_text text,_reply text,_mode text,_seconds numeric,_reference uuid) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
 PERFORM set_config('request.jwt.claim.sub',_user::text,true); PERFORM set_config('request.jwt.claims',jsonb_build_object('sub',_user,'role','service_role')::text,true);
 RETURN public.complete_teacher_turn(_thread_id,_user_text,_reply,_mode,_seconds,_reference); END $$;
CREATE OR REPLACE FUNCTION public.consume_teacher_lilas_trusted(_user uuid,_mode text,_seconds numeric,_reference uuid) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
 PERFORM set_config('request.jwt.claim.sub',_user::text,true); PERFORM set_config('request.jwt.claims',jsonb_build_object('sub',_user,'role','service_role')::text,true);
 RETURN public.consume_teacher_lilas(_mode,_seconds,_reference); END $$;
REVOKE ALL ON FUNCTION public.complete_teacher_turn_trusted(uuid,uuid,text,text,text,numeric,uuid), public.consume_teacher_lilas_trusted(uuid,text,numeric,uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.complete_teacher_turn_trusted(uuid,uuid,text,text,text,numeric,uuid), public.consume_teacher_lilas_trusted(uuid,text,numeric,uuid) TO service_role;