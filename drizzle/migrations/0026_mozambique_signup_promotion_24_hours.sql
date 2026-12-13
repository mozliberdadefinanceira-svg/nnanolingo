ALTER TABLE public.launch_offers ADD COLUMN signup_country text NOT NULL DEFAULT '';
ALTER TABLE public.launch_offers DROP CONSTRAINT launch_offers_basic_price_check, DROP CONSTRAINT launch_offers_advanced_price_check;
UPDATE public.launch_offers o SET signup_country=p.country,basic_price=150,advanced_price=250,created_at=p.created_at,expires_at=p.created_at+interval '24 hours',reset_v2=true FROM public.profiles p WHERE p.id=o.user_id;
ALTER TABLE public.launch_offers ADD CONSTRAINT launch_offers_basic_price_check CHECK(basic_price=150), ADD CONSTRAINT launch_offers_advanced_price_check CHECK(advanced_price=250);
INSERT INTO public.launch_offers(user_id,basic_price,advanced_price,created_at,expires_at,reset_v2,signup_country) SELECT id,150,250,created_at,created_at+interval '24 hours',true,country FROM public.profiles WHERE country='MZ' ON CONFLICT(user_id) DO NOTHING;
CREATE OR REPLACE FUNCTION public.create_signup_launch_offer() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
 IF NEW.raw_user_meta_data->>'country'='MZ' THEN
 INSERT INTO public.launch_offers(user_id,basic_price,advanced_price,created_at,expires_at,reset_v2,signup_country) VALUES(NEW.id,150,250,NEW.created_at,NEW.created_at+interval '24 hours',true,'MZ') ON CONFLICT(user_id) DO NOTHING;
 END IF; RETURN NEW; END $$;
REVOKE ALL ON FUNCTION public.create_signup_launch_offer() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER z_nano_signup_launch_offer AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.create_signup_launch_offer();
CREATE OR REPLACE FUNCTION public.claim_launch_offer() RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE uid uuid:=auth.uid(); o public.launch_offers; BEGIN
 IF uid IS NULL OR public.has_role(uid,'admin') OR public.my_paid_plan()<>'free' THEN RETURN NULL; END IF;
 SELECT * INTO o FROM public.launch_offers WHERE user_id=uid AND signup_country='MZ';
 IF NOT FOUND OR o.expires_at<=now() THEN RETURN NULL; END IF;
 RETURN jsonb_build_object('basic_price',o.basic_price,'advanced_price',o.advanced_price,'created_at',o.created_at,'expires_at',o.expires_at); END $$;
CREATE OR REPLACE FUNCTION public.validate_payment_request()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$ DECLARE settings jsonb; offer public.launch_offers; BEGIN
 IF TG_OP='UPDATE' AND current_setting('nanolingo.ai_review',true)='on' THEN
  IF OLD.status<>'pending' OR NEW.status<>'pending' OR (NEW.user_id,NEW.plan,NEW.country,NEW.method,NEW.reference,NEW.proof_path,NEW.amount,NEW.created_at,NEW.reviewed_by,NEW.reviewed_at,NEW.is_manual,NEW.commission_enabled) IS DISTINCT FROM (OLD.user_id,OLD.plan,OLD.country,OLD.method,OLD.reference,OLD.proof_path,OLD.amount,OLD.created_at,OLD.reviewed_by,OLD.reviewed_at,OLD.is_manual,OLD.commission_enabled) THEN RAISE EXCEPTION 'Only the AI verdict can change here'; END IF; RETURN NEW;
 END IF;
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Authentication required' USING ERRCODE='42501'; END IF;
 IF TG_OP='INSERT' THEN
  IF NEW.is_manual THEN
   IF current_setting('nanolingo.manual_payment',true) IS DISTINCT FROM 'on' OR NOT public.has_role(auth.uid(),'admin') OR NEW.status<>'approved' OR NEW.plan NOT IN ('basic','advanced') OR NEW.country NOT IN ('MZ','BR') OR (public.money(NEW.amount)<0 OR (public.money(NEW.amount)=0 AND current_setting('nanolingo.plan_assignment',true) IS DISTINCT FROM 'on')) THEN RAISE EXCEPTION 'Invalid manual payment' USING ERRCODE='42501'; END IF; RETURN NEW;
  END IF;
  IF NOT NEW.commission_enabled OR NEW.user_id<>auth.uid() OR NEW.status<>'pending' OR NEW.reviewed_by IS NOT NULL OR NEW.reviewed_at IS NOT NULL OR NEW.rejection_reason<>'' OR NEW.ai_approved_at IS NOT NULL OR NEW.ai_note<>'' OR NEW.receipt_hash IS NOT NULL THEN RAISE EXCEPTION 'Invalid payment request' USING ERRCODE='42501'; END IF;
  PERFORM 1 FROM public.profiles WHERE id=NEW.user_id FOR UPDATE;
  IF NEW.plan NOT IN ('basic','advanced') OR NEW.country NOT IN ('MZ','BR') OR (NEW.country='BR' AND NEW.method<>'pix') OR (NEW.country='MZ' AND NEW.method NOT IN ('mpesa','emola','bank')) OR (btrim(NEW.reference)='' AND NEW.proof_path='') THEN RAISE EXCEPTION 'Payment details required'; END IF;
  IF length(NEW.reference)>200 OR length(NEW.proof_path)>300 THEN RAISE EXCEPTION 'Payment details too long'; END IF;
  IF NEW.proof_path<>'' AND NOT EXISTS(SELECT 1 FROM storage.objects WHERE bucket_id='payment-proofs' AND name=NEW.proof_path AND split_part(name,'/',1)=auth.uid()::text) THEN RAISE EXCEPTION 'Receipt file not found'; END IF;
  SELECT data INTO settings FROM public.payment_settings WHERE id=1;
  SELECT * INTO offer FROM public.launch_offers WHERE user_id=NEW.user_id AND signup_country='MZ' AND expires_at>now();
  IF NEW.country='MZ' AND offer.user_id IS NOT NULL AND public.my_paid_plan()='free' THEN NEW.amount:=CASE WHEN NEW.plan='basic' THEN offer.basic_price ELSE offer.advanced_price END::text;
  ELSE NEW.amount:=coalesce(settings->CASE WHEN NEW.country='BR' THEN 'br' ELSE 'mz' END->>NEW.plan,''); END IF;
  IF (public.money(NEW.amount)<0 OR (public.money(NEW.amount)=0 AND current_setting('nanolingo.plan_assignment',true) IS DISTINCT FROM 'on')) THEN RAISE EXCEPTION 'Plan price not configured'; END IF; RETURN NEW;
 END IF;
 IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Administrator required' USING ERRCODE='42501'; END IF;
 IF OLD.status<>'pending' OR NEW.status NOT IN ('approved','rejected') THEN RAISE EXCEPTION 'Payment already reviewed'; END IF;
 IF (NEW.user_id,NEW.plan,NEW.country,NEW.method,NEW.reference,NEW.proof_path,NEW.amount,NEW.created_at,NEW.is_manual,NEW.commission_enabled,NEW.ai_approved_at,NEW.ai_note,NEW.receipt_hash) IS DISTINCT FROM (OLD.user_id,OLD.plan,OLD.country,OLD.method,OLD.reference,OLD.proof_path,OLD.amount,OLD.created_at,OLD.is_manual,OLD.commission_enabled,OLD.ai_approved_at,OLD.ai_note,OLD.receipt_hash) THEN RAISE EXCEPTION 'Payment details cannot be changed'; END IF;
 IF NEW.status='rejected' AND (length(btrim(NEW.rejection_reason))<3 OR length(btrim(NEW.rejection_reason))>1000) THEN RAISE EXCEPTION 'Rejection reason required'; END IF;
 NEW.rejection_reason:=CASE WHEN NEW.status='rejected' THEN btrim(NEW.rejection_reason) ELSE '' END; NEW.reviewed_by:=auth.uid(); NEW.reviewed_at:=now(); RETURN NEW;
END $function$;
