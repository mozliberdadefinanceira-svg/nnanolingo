ALTER TABLE public.partner_commissions ADD COLUMN status text NOT NULL DEFAULT 'available';
ALTER TABLE public.student_access ADD COLUMN payment_source_id uuid;
CREATE INDEX student_access_payment_source_idx ON public.student_access(payment_source_id);
CREATE TABLE public.plan_entitlements (payment_request_id uuid PRIMARY KEY REFERENCES public.payment_requests(id), user_id uuid NOT NULL REFERENCES public.profiles(id), plan text NOT NULL, paid_amount text NOT NULL, months integer NOT NULL, lilas_granted integer NOT NULL, lilas_remaining integer NOT NULL, granted_at timestamptz NOT NULL DEFAULT now(), expires_at timestamptz NOT NULL, revoked_at timestamptz);
CREATE INDEX plan_entitlements_user_idx ON public.plan_entitlements(user_id, granted_at);
GRANT SELECT ON public.plan_entitlements TO authenticated; GRANT ALL ON public.plan_entitlements TO service_role;
ALTER TABLE public.plan_entitlements ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owner or admin reads plan entitlement" ON public.plan_entitlements FOR SELECT TO authenticated USING (user_id=(select auth.uid()) OR (select public.has_role((select auth.uid()),'admin')));
CREATE TABLE public.student_free_trials (user_id uuid PRIMARY KEY REFERENCES public.profiles(id), class_number integer NOT NULL, whatsapp text NOT NULL, started_at timestamptz NOT NULL DEFAULT now(), expires_at timestamptz NOT NULL DEFAULT now()+interval '5 days', last_progress_at timestamptz NOT NULL DEFAULT now(), last_completed_topic text, revoked_at timestamptz, revocation_reason text NOT NULL DEFAULT '');
GRANT SELECT ON public.student_free_trials TO authenticated; GRANT ALL ON public.student_free_trials TO service_role;
ALTER TABLE public.student_free_trials ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owner or admin reads free trial" ON public.student_free_trials FOR SELECT TO authenticated USING (user_id=(select auth.uid()) OR (select public.has_role((select auth.uid()),'admin')));
CREATE OR REPLACE FUNCTION public.validate_payment_request() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE settings jsonb; BEGIN
 IF TG_OP='UPDATE' AND current_setting('nanolingo.ai_review',true)='on' THEN
  IF OLD.status<>'pending' OR NEW.status<>'pending' OR (NEW.user_id,NEW.plan,NEW.country,NEW.method,NEW.reference,NEW.proof_path,NEW.amount,NEW.created_at,NEW.reviewed_by,NEW.reviewed_at,NEW.is_manual,NEW.commission_enabled) IS DISTINCT FROM (OLD.user_id,OLD.plan,OLD.country,OLD.method,OLD.reference,OLD.proof_path,OLD.amount,OLD.created_at,OLD.reviewed_by,OLD.reviewed_at,OLD.is_manual,OLD.commission_enabled) THEN RAISE EXCEPTION 'Only the AI verdict can change here'; END IF; RETURN NEW;
 END IF;
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Authentication required' USING ERRCODE='42501'; END IF;
 IF TG_OP='INSERT' THEN
  IF NEW.is_manual THEN
   IF current_setting('nanolingo.manual_payment',true) IS DISTINCT FROM 'on' OR NOT public.has_role(auth.uid(),'admin') OR NEW.status<>'approved' OR NEW.plan NOT IN ('basic','advanced') OR NEW.country NOT IN ('MZ','BR') OR public.money(NEW.amount)<=0 THEN RAISE EXCEPTION 'Invalid manual payment' USING ERRCODE='42501'; END IF; RETURN NEW;
  END IF;
  IF NOT NEW.commission_enabled OR NEW.user_id<>auth.uid() OR NEW.status<>'pending' OR NEW.reviewed_by IS NOT NULL OR NEW.reviewed_at IS NOT NULL OR NEW.rejection_reason<>'' OR NEW.ai_approved_at IS NOT NULL OR NEW.ai_note<>'' THEN RAISE EXCEPTION 'Invalid payment request' USING ERRCODE='42501'; END IF;
  PERFORM 1 FROM public.profiles WHERE id=NEW.user_id FOR UPDATE;
  IF NEW.plan NOT IN ('basic','advanced') OR NEW.country NOT IN ('MZ','BR') OR (NEW.country='BR' AND NEW.method<>'pix') OR (NEW.country='MZ' AND NEW.method NOT IN ('mpesa','emola','bank')) OR (btrim(NEW.reference)='' AND NEW.proof_path='') THEN RAISE EXCEPTION 'Payment details required'; END IF;
  IF length(NEW.reference)>200 OR length(NEW.proof_path)>300 THEN RAISE EXCEPTION 'Payment details too long'; END IF;
  IF NEW.proof_path<>'' AND NOT EXISTS(SELECT 1 FROM storage.objects WHERE bucket_id='payment-proofs' AND name=NEW.proof_path AND split_part(name,'/',1)=auth.uid()::text) THEN RAISE EXCEPTION 'Receipt file not found'; END IF;
  SELECT data INTO settings FROM public.payment_settings WHERE id=1;
  NEW.amount:=coalesce(settings->CASE WHEN NEW.country='BR' THEN 'br' ELSE 'mz' END->>NEW.plan,'');
  IF public.money(NEW.amount)<=0 THEN RAISE EXCEPTION 'Plan price not configured'; END IF; RETURN NEW;
 END IF;
 IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Administrator required' USING ERRCODE='42501'; END IF;
 IF OLD.status<>'pending' OR NEW.status NOT IN ('approved','rejected') THEN RAISE EXCEPTION 'Payment already reviewed'; END IF;
 IF (NEW.user_id,NEW.plan,NEW.country,NEW.method,NEW.reference,NEW.proof_path,NEW.amount,NEW.created_at,NEW.is_manual,NEW.commission_enabled,NEW.ai_approved_at,NEW.ai_note) IS DISTINCT FROM (OLD.user_id,OLD.plan,OLD.country,OLD.method,OLD.reference,OLD.proof_path,OLD.amount,OLD.created_at,OLD.is_manual,OLD.commission_enabled,OLD.ai_approved_at,OLD.ai_note) THEN RAISE EXCEPTION 'Payment details cannot be changed'; END IF;
 IF NEW.status='rejected' AND (length(btrim(NEW.rejection_reason))<3 OR length(btrim(NEW.rejection_reason))>1000) THEN RAISE EXCEPTION 'Rejection reason required'; END IF;
 NEW.rejection_reason:=CASE WHEN NEW.status='rejected' THEN btrim(NEW.rejection_reason) ELSE '' END; NEW.reviewed_by:=auth.uid(); NEW.reviewed_at:=now(); RETURN NEW;
END $$;
CREATE OR REPLACE FUNCTION public.apply_plan_payment() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE e public.plan_entitlements; previous public.plan_entitlements; inviter uuid; credits integer; term integer; until_at timestamptz; removed integer; BEGIN
 IF NEW.status='rejected' THEN
  SELECT * INTO e FROM public.plan_entitlements WHERE payment_request_id=NEW.id AND revoked_at IS NULL FOR UPDATE;
  IF FOUND THEN
   INSERT INTO public.lilas_wallets(user_id) VALUES(NEW.user_id) ON CONFLICT DO NOTHING;
   PERFORM 1 FROM public.lilas_wallets WHERE user_id=NEW.user_id FOR UPDATE;
   SELECT least(balance,e.lilas_remaining) INTO removed FROM public.lilas_wallets WHERE user_id=NEW.user_id;
   UPDATE public.plan_entitlements SET revoked_at=now(),lilas_remaining=0 WHERE payment_request_id=NEW.id;
   UPDATE public.lilas_wallets SET balance=balance-removed,updated_at=now() WHERE user_id=NEW.user_id;
   IF removed>0 THEN INSERT INTO public.lilas_transactions(user_id,delta,kind,reason,reference_id,actor_id) VALUES(NEW.user_id,-removed,'admin','Lilas restantes do plano retiradas: '||NEW.rejection_reason,NEW.id,auth.uid()); END IF;
   SELECT * INTO previous FROM public.plan_entitlements WHERE user_id=NEW.user_id AND revoked_at IS NULL AND expires_at>now() ORDER BY expires_at DESC LIMIT 1;
   UPDATE public.student_access SET plan=coalesce(previous.plan,'free'),full_access=previous.plan IS NOT NULL,plan_expires_at=previous.expires_at,payment_source_id=previous.payment_request_id,changed_by=auth.uid(),updated_at=now() WHERE user_id=NEW.user_id AND payment_source_id=NEW.id;
  END IF;
  UPDATE public.partner_commissions SET status='removed' WHERE payment_request_id=NEW.id AND status='pending';
  INSERT INTO public.lilas_notifications(user_id,message) VALUES(NEW.user_id,'O pagamento do Plano '||CASE NEW.plan WHEN 'advanced' THEN 'Avançado' ELSE 'Básico' END||' foi recusado. O acesso deste pagamento foi revogado e as Lilas restantes deste plano foram retiradas. Motivo: '||NEW.rejection_reason);
  SELECT referrer_id INTO inviter FROM public.referrals WHERE referred_id=NEW.user_id;
  IF inviter IS NOT NULL THEN INSERT INTO public.lilas_notifications(user_id,message) VALUES(inviter,'A comissão pendente do aluno que convidaste foi retirada porque o pagamento foi recusado. Motivo: '||NEW.rejection_reason); END IF; RETURN NEW;
 END IF;
 IF NEW.status<>'approved' AND NEW.ai_approved_at IS NULL THEN RETURN NEW; END IF;
 PERFORM 1 FROM public.profiles WHERE id=NEW.user_id FOR UPDATE;
 SELECT * INTO e FROM public.plan_entitlements WHERE payment_request_id=NEW.id;
 IF NOT FOUND THEN
  term:=CASE NEW.plan WHEN 'advanced' THEN 6 ELSE 3 END; credits:=CASE NEW.plan WHEN 'advanced' THEN 30 ELSE 10 END;
  SELECT greatest(now(),coalesce(plan_expires_at,now())) INTO until_at FROM public.student_access WHERE user_id=NEW.user_id; until_at:=coalesce(until_at,now())+make_interval(months=>term);
  INSERT INTO public.plan_entitlements(payment_request_id,user_id,plan,paid_amount,months,lilas_granted,lilas_remaining,expires_at) VALUES(NEW.id,NEW.user_id,NEW.plan,NEW.amount,term,credits,credits,until_at);
  INSERT INTO public.student_access(user_id,plan,full_access,changed_by,updated_at,plan_expires_at,payment_source_id) VALUES(NEW.user_id,NEW.plan,true,auth.uid(),now(),until_at,NEW.id) ON CONFLICT(user_id) DO UPDATE SET plan=EXCLUDED.plan,full_access=true,plan_expires_at=EXCLUDED.plan_expires_at,payment_source_id=NEW.id,changed_by=EXCLUDED.changed_by,updated_at=now();
  INSERT INTO public.lilas_wallets(user_id,balance) VALUES(NEW.user_id,credits) ON CONFLICT(user_id) DO UPDATE SET balance=lilas_wallets.balance+credits,updated_at=now();
  INSERT INTO public.lilas_transactions(user_id,delta,kind,reason,reference_id,actor_id) VALUES(NEW.user_id,credits,'admin','Lilas incluídas no Plano '||CASE NEW.plan WHEN 'advanced' THEN 'Avançado' ELSE 'Básico' END,NEW.id,auth.uid());
  INSERT INTO public.lilas_notifications(user_id,message) VALUES(NEW.user_id,'Plano ativado: todas as classes por '||term||' meses e '||credits||' Lilas para o Teacher Nano. O teu preço fica garantido até ao fim do prazo.');
 END IF;
 SELECT referrer_id INTO inviter FROM public.referrals WHERE referred_id=NEW.user_id;
 IF inviter IS NOT NULL AND NEW.commission_enabled AND NOT public.has_role(inviter,'admin') THEN
  INSERT INTO public.partner_commissions(partner_id,buyer_id,payment_request_id,plan,currency,amount,available_at,status) VALUES(inviter,NEW.user_id,NEW.id,NEW.plan,CASE NEW.country WHEN 'BR' THEN 'BRL' ELSE 'MZN' END,CASE WHEN NEW.is_manual THEN round(public.money(NEW.amount)/2,2) WHEN NEW.country='BR' THEN CASE NEW.plan WHEN 'advanced' THEN 16.90 ELSE 10 END ELSE CASE NEW.plan WHEN 'advanced' THEN 165 ELSE 100 END END,CASE NEW.status WHEN 'approved' THEN now() ELSE 'infinity'::timestamptz END,CASE NEW.status WHEN 'approved' THEN 'available' ELSE 'pending' END) ON CONFLICT(payment_request_id) DO NOTHING;
 END IF;
 IF NEW.status='approved' THEN UPDATE public.partner_commissions SET status='available',available_at=now() WHERE payment_request_id=NEW.id AND status='pending'; END IF; RETURN NEW;
END $$;
CREATE TRIGGER apply_plan_payment AFTER INSERT OR UPDATE OF status,ai_approved_at ON public.payment_requests FOR EACH ROW EXECUTE FUNCTION public.apply_plan_payment();
CREATE OR REPLACE FUNCTION public.track_remaining_plan_lilas() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE remaining integer; item record; used integer; BEGIN
 IF NEW.delta>=0 OR NEW.kind NOT IN ('text','economy','premium') THEN RETURN NEW; END IF;
 remaining:=-NEW.delta;
 FOR item IN SELECT payment_request_id,lilas_remaining FROM public.plan_entitlements WHERE user_id=NEW.user_id AND revoked_at IS NULL AND lilas_remaining>0 ORDER BY granted_at FOR UPDATE LOOP
  used:=least(remaining,item.lilas_remaining); UPDATE public.plan_entitlements SET lilas_remaining=lilas_remaining-used WHERE payment_request_id=item.payment_request_id; remaining:=remaining-used; EXIT WHEN remaining=0;
 END LOOP; RETURN NEW;
END $$;
CREATE TRIGGER track_remaining_plan_lilas AFTER INSERT ON public.lilas_transactions FOR EACH ROW EXECUTE FUNCTION public.track_remaining_plan_lilas();
CREATE OR REPLACE FUNCTION public.my_paid_plan() RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$ SELECT CASE WHEN public.has_role(auth.uid(),'admin') THEN 'advanced' ELSE coalesce((SELECT plan FROM public.student_access WHERE user_id=auth.uid() AND plan IN ('basic','advanced') AND (plan_expires_at IS NULL OR plan_expires_at>now())),'free') END $$;
CREATE OR REPLACE FUNCTION public.my_plan() RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$ SELECT CASE WHEN EXISTS(SELECT 1 FROM public.student_access WHERE user_id=auth.uid() AND temporary_expires_at>now()) THEN 'advanced' ELSE public.my_paid_plan() END $$;
CREATE OR REPLACE FUNCTION public.partner_wallet(_uid uuid,_cur text) RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$ SELECT jsonb_build_object('pending',coalesce((SELECT sum(amount) FROM partner_commissions WHERE partner_id=_uid AND currency=_cur AND status='pending'),0),'earned',coalesce((SELECT sum(amount) FROM partner_commissions WHERE partner_id=_uid AND currency=_cur AND status='available'),0),'inReview',coalesce((SELECT sum(amount) FROM partner_withdrawals WHERE partner_id=_uid AND currency=_cur AND status='pending'),0),'withdrawn',coalesce((SELECT sum(amount) FROM partner_withdrawals WHERE partner_id=_uid AND currency=_cur AND status='paid'),0)) $$;
CREATE OR REPLACE FUNCTION public.admin_manual_payment(_user uuid,_plan text,_amount numeric,_commission boolean,_key uuid) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE c text; pid uuid; BEGIN
 IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Administrator required' USING ERRCODE='42501'; END IF;
 IF _plan NOT IN ('basic','advanced') OR _amount IS NULL OR _amount<=0 OR _amount<>round(_amount,2) OR _amount>99999999 OR _key IS NULL OR _commission IS NULL THEN RAISE EXCEPTION 'Invalid payment'; END IF;
 SELECT CASE country WHEN 'BR' THEN 'BR' ELSE 'MZ' END INTO c FROM profiles WHERE id=_user FOR UPDATE; IF NOT FOUND THEN RAISE EXCEPTION 'Student not found'; END IF;
 SELECT id INTO pid FROM payment_requests WHERE id=_key AND user_id=_user AND is_manual AND plan=_plan AND public.money(amount)=_amount AND commission_enabled=_commission; IF FOUND THEN RETURN pid; END IF;
 PERFORM set_config('nanolingo.manual_payment','on',true);
 INSERT INTO payment_requests(id,user_id,plan,country,method,reference,amount,is_manual,commission_enabled,status,reviewed_by,reviewed_at) VALUES(_key,_user,_plan,c,'bank','Manual '||_key::text,_amount::text,true,_commission,'approved',auth.uid(),now()) RETURNING id INTO pid;
 PERFORM set_config('nanolingo.manual_payment','off',true); RETURN pid;
END $$;
CREATE OR REPLACE FUNCTION public.activate_free_trial(_class integer,_whatsapp text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Authentication required' USING ERRCODE='42501'; END IF;
 IF _class<1 OR _class>24 OR _whatsapp IS NULL OR _whatsapp !~ '^\+[1-9][0-9]{7,14}$' THEN RAISE EXCEPTION 'Valid WhatsApp required'; END IF;
 PERFORM 1 FROM profiles WHERE id=auth.uid() FOR UPDATE;
 IF EXISTS(SELECT 1 FROM student_free_trials WHERE user_id=auth.uid()) THEN RAISE EXCEPTION 'Free trial already used'; END IF;
 UPDATE profiles SET whatsapp=_whatsapp,updated_at=now() WHERE id=auth.uid();
 INSERT INTO student_free_trials(user_id,class_number,whatsapp) VALUES(auth.uid(),_class,_whatsapp);
END $$;
CREATE OR REPLACE FUNCTION public.my_free_trial() RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE t student_free_trials; BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Authentication required' USING ERRCODE='42501'; END IF;
 UPDATE student_free_trials SET revoked_at=now(),revocation_reason=CASE WHEN expires_at<=now() THEN 'Os teus 5 dias grátis terminaram. Escolhe um plano para continuar.' ELSE 'O acesso grátis foi encerrado porque passaste 2 dias seguidos sem concluir um tema e avançar para a aula seguinte. Escolhe um plano para retomar.' END WHERE user_id=auth.uid() AND revoked_at IS NULL AND (expires_at<=now() OR last_progress_at<=now()-interval '2 days');
 SELECT * INTO t FROM student_free_trials WHERE user_id=auth.uid(); IF NOT FOUND THEN RETURN NULL; END IF; RETURN to_jsonb(t);
END $$;
CREATE OR REPLACE FUNCTION public.record_trial_lesson(_topic text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE t student_free_trials; previous_topic text; progress jsonb; BEGIN
 PERFORM public.my_free_trial(); SELECT * INTO t FROM student_free_trials WHERE user_id=auth.uid() AND revoked_at IS NULL FOR UPDATE; IF NOT FOUND THEN RETURN; END IF;
 IF _topic !~ '^[0-9]{1,2}\.[0-9]{1,2}$' OR split_part(_topic,'.',1)::integer<>t.class_number OR split_part(_topic,'.',2)::integer<2 THEN RETURN; END IF;
 previous_topic:=t.class_number::text||'.'||(split_part(_topic,'.',2)::integer-1)::text;
 SELECT data INTO progress FROM user_progress WHERE user_id=auth.uid();
 IF coalesce(progress->'topicsDone','[]'::jsonb) ? previous_topic AND (t.last_completed_topic IS NULL OR split_part(previous_topic,'.',2)::integer>split_part(t.last_completed_topic,'.',2)::integer) THEN UPDATE student_free_trials SET last_completed_topic=previous_topic,last_progress_at=now() WHERE user_id=auth.uid(); END IF;
END $$;
CREATE OR REPLACE FUNCTION public.cancel_free_trial(_user uuid,_reason text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
 IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Administrator required' USING ERRCODE='42501'; END IF;
 IF length(btrim(_reason))<3 THEN RAISE EXCEPTION 'Reason required'; END IF;
 UPDATE student_free_trials SET revoked_at=now(),revocation_reason=btrim(_reason) WHERE user_id=_user AND revoked_at IS NULL;
 IF FOUND THEN INSERT INTO lilas_notifications(user_id,message) VALUES(_user,'O teu acesso gratuito foi cancelado. Motivo: '||btrim(_reason)); END IF;
END $$;
REVOKE EXECUTE ON FUNCTION public.apply_plan_payment(),public.track_remaining_plan_lilas(),public.activate_free_trial(integer,text),public.my_free_trial(),public.record_trial_lesson(text),public.cancel_free_trial(uuid,text) FROM public,anon;
GRANT EXECUTE ON FUNCTION public.activate_free_trial(integer,text),public.my_free_trial(),public.record_trial_lesson(text),public.cancel_free_trial(uuid,text) TO authenticated,service_role;