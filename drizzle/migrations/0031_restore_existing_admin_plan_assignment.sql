CREATE OR REPLACE FUNCTION public.admin_assign_paid_plan(_user uuid,_plan text,_key uuid) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE c text; pid uuid; BEGIN
 IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Administrator required' USING ERRCODE='42501'; END IF;
 IF _plan NOT IN ('basic','advanced') OR _key IS NULL THEN RAISE EXCEPTION 'Invalid plan'; END IF;
 SELECT CASE country WHEN 'BR' THEN 'BR' ELSE 'MZ' END INTO c FROM public.profiles WHERE id=_user FOR UPDATE; IF NOT FOUND THEN RAISE EXCEPTION 'Student not found'; END IF;
 SELECT r.id INTO pid FROM public.payment_requests r JOIN public.plan_entitlements e ON e.payment_request_id=r.id WHERE r.user_id=_user AND r.plan=_plan AND r.is_manual AND public.money(r.amount)=0 AND r.status='approved' AND e.revoked_at IS NULL AND e.expires_at>now() ORDER BY e.expires_at DESC LIMIT 1; IF FOUND THEN
 INSERT INTO public.student_access(user_id,plan,full_access,changed_by,updated_at,plan_expires_at,payment_source_id)
 SELECT _user,e.plan,true,auth.uid(),now(),e.expires_at,e.payment_request_id FROM public.plan_entitlements e WHERE e.payment_request_id=pid
 ON CONFLICT(user_id) DO UPDATE SET plan=EXCLUDED.plan,full_access=true,changed_by=EXCLUDED.changed_by,updated_at=now(),plan_expires_at=EXCLUDED.plan_expires_at,payment_source_id=EXCLUDED.payment_source_id;
 RETURN pid;
 END IF;
 SELECT id INTO pid FROM public.payment_requests WHERE id=_key AND user_id=_user AND plan=_plan AND is_manual; IF FOUND THEN RETURN pid; END IF;
 PERFORM set_config('nanolingo.manual_payment','on',true); PERFORM set_config('nanolingo.plan_assignment','on',true);
 INSERT INTO public.payment_requests(id,user_id,plan,country,method,reference,amount,is_manual,commission_enabled,status,reviewed_by,reviewed_at) VALUES(_key,_user,_plan,c,'bank','Plano atribuído pelo administrador '||_key::text,'0',true,false,'approved',auth.uid(),now()) RETURNING id INTO pid;
 PERFORM set_config('nanolingo.manual_payment','off',true); PERFORM set_config('nanolingo.plan_assignment','off',true); RETURN pid; END $$;
