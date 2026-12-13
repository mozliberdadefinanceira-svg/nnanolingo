CREATE POLICY "Admin read payment images" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'payment-images' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin upload payment images" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'payment-images' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin update payment images" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'payment-images' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin delete payment images" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'payment-images' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Students upload own proofs" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'payment-proofs' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "Own or admin read proofs" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'payment-proofs' AND ((storage.foldername(name))[1] = auth.uid()::text OR public.has_role(auth.uid(), 'admin')));

CREATE TABLE public.partner_commissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  partner_id uuid NOT NULL,
  buyer_id uuid NOT NULL,
  payment_request_id uuid NOT NULL UNIQUE,
  plan text NOT NULL,
  currency text NOT NULL CHECK (currency IN ('MZN','BRL')),
  amount numeric(12,2) NOT NULL,
  available_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX partner_commissions_partner_idx ON public.partner_commissions (partner_id);
GRANT SELECT ON public.partner_commissions TO authenticated;
GRANT ALL ON public.partner_commissions TO service_role;
ALTER TABLE public.partner_commissions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own or admin commissions" ON public.partner_commissions FOR SELECT TO authenticated USING (auth.uid() = partner_id OR public.has_role(auth.uid(),'admin'));

CREATE TABLE public.partner_withdrawals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  partner_id uuid NOT NULL,
  currency text NOT NULL CHECK (currency IN ('MZN','BRL')),
  amount numeric(12,2) NOT NULL CHECK (amount > 0),
  holder text NOT NULL,
  method text NOT NULL CHECK (method IN ('mpesa','emola','pix')),
  account text NOT NULL,
  key_type text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','paid','rejected')),
  rejection_reason text NOT NULL DEFAULT '',
  reviewed_by uuid,
  reviewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX partner_withdrawals_partner_idx ON public.partner_withdrawals (partner_id);
GRANT SELECT ON public.partner_withdrawals TO authenticated;
GRANT ALL ON public.partner_withdrawals TO service_role;
ALTER TABLE public.partner_withdrawals ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own or admin withdrawals" ON public.partner_withdrawals FOR SELECT TO authenticated USING (auth.uid() = partner_id OR public.has_role(auth.uid(),'admin'));

CREATE TABLE public.partner_payout_details (
  user_id uuid NOT NULL,
  currency text NOT NULL CHECK (currency IN ('MZN','BRL')),
  holder text NOT NULL,
  method text NOT NULL,
  account text NOT NULL,
  key_type text NOT NULL DEFAULT '',
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, currency)
);
GRANT SELECT ON public.partner_payout_details TO authenticated;
GRANT ALL ON public.partner_payout_details TO service_role;
ALTER TABLE public.partner_payout_details ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own payout details" ON public.partner_payout_details FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE TABLE public.admin_cash_withdrawals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  currency text NOT NULL CHECK (currency IN ('MZN','BRL')),
  amount numeric(12,2) NOT NULL CHECK (amount > 0),
  note text NOT NULL DEFAULT '',
  created_by uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.admin_cash_withdrawals TO authenticated;
GRANT ALL ON public.admin_cash_withdrawals TO service_role;
ALTER TABLE public.admin_cash_withdrawals ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin reads cash withdrawals" ON public.admin_cash_withdrawals FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'admin'));

CREATE OR REPLACE FUNCTION public.validate_payment_request()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE settings jsonb; inviter uuid; cur text; amt numeric; offer record;
BEGIN
  IF TG_OP = 'UPDATE' AND current_setting('nanolingo.ai_review', true) = 'on' THEN
    IF OLD.status <> 'pending' OR NEW.status <> 'pending' OR
       (NEW.user_id,NEW.plan,NEW.country,NEW.method,NEW.reference,NEW.proof_path,NEW.amount,NEW.created_at,NEW.reviewed_by,NEW.reviewed_at) IS DISTINCT FROM (OLD.user_id,OLD.plan,OLD.country,OLD.method,OLD.reference,OLD.proof_path,OLD.amount,OLD.created_at,OLD.reviewed_by,OLD.reviewed_at)
    THEN RAISE EXCEPTION 'Only the AI verdict can change here'; END IF;
    RETURN NEW;
  END IF;
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Authentication required' USING ERRCODE='42501'; END IF;
  IF TG_OP = 'INSERT' THEN
    IF NEW.user_id <> auth.uid() OR NEW.status <> 'pending' OR NEW.reviewed_by IS NOT NULL OR NEW.reviewed_at IS NOT NULL OR NEW.rejection_reason <> '' OR NEW.ai_approved_at IS NOT NULL OR NEW.ai_note <> '' THEN
      RAISE EXCEPTION 'Invalid payment request' USING ERRCODE='42501';
    END IF;
    PERFORM 1 FROM public.profiles WHERE id = NEW.user_id FOR UPDATE;
    IF NEW.plan NOT IN ('basic','advanced') OR NEW.country NOT IN ('MZ','BR') OR
       (NEW.country = 'BR' AND NEW.method <> 'pix') OR
       (NEW.country = 'MZ' AND NEW.method NOT IN ('mpesa','emola','bank')) OR
       (btrim(NEW.reference) = '' AND NEW.proof_path = '') THEN RAISE EXCEPTION 'Payment details required'; END IF;
    IF length(NEW.reference) > 200 OR length(NEW.proof_path) > 300 THEN RAISE EXCEPTION 'Payment details too long'; END IF;
    IF NEW.proof_path <> '' AND NOT EXISTS(SELECT 1 FROM storage.objects WHERE bucket_id='payment-proofs' AND name=NEW.proof_path AND split_part(name,'/',1)=auth.uid()::text) THEN RAISE EXCEPTION 'Receipt file not found'; END IF;
    SELECT data INTO settings FROM public.payment_settings WHERE id=1;
    NEW.amount := coalesce(settings->CASE WHEN NEW.country='BR' THEN 'br' ELSE 'mz' END->>NEW.plan,'');
    IF NEW.country = 'MZ' THEN
      SELECT basic_price, advanced_price INTO offer FROM public.launch_offers
        WHERE user_id = NEW.user_id AND expires_at > now();
      IF FOUND THEN
        NEW.amount := (CASE WHEN NEW.plan = 'advanced' THEN offer.advanced_price ELSE offer.basic_price END)::text;
      END IF;
    END IF;
    RETURN NEW;
  END IF;
  IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Administrator required' USING ERRCODE='42501'; END IF;
  IF OLD.status <> 'pending' OR NEW.status NOT IN ('approved','rejected') THEN RAISE EXCEPTION 'Payment already reviewed'; END IF;
  IF (NEW.user_id,NEW.plan,NEW.country,NEW.method,NEW.reference,NEW.proof_path,NEW.amount,NEW.created_at) IS DISTINCT FROM (OLD.user_id,OLD.plan,OLD.country,OLD.method,OLD.reference,OLD.proof_path,OLD.amount,OLD.created_at) THEN RAISE EXCEPTION 'Payment details cannot be changed'; END IF;
  IF NEW.status='rejected' AND (length(btrim(NEW.rejection_reason)) < 3 OR length(btrim(NEW.rejection_reason))>1000) THEN RAISE EXCEPTION 'Rejection reason required'; END IF;
  NEW.rejection_reason := CASE WHEN NEW.status='rejected' THEN btrim(NEW.rejection_reason) ELSE '' END;
  NEW.reviewed_by := auth.uid(); NEW.reviewed_at := now();
  PERFORM 1 FROM public.profiles WHERE id=NEW.user_id FOR UPDATE;
  IF NEW.status='approved' THEN
    INSERT INTO public.student_access(user_id,plan,full_access,changed_by,updated_at,plan_expires_at)
    VALUES(NEW.user_id, NEW.plan, NEW.plan='advanced', auth.uid(), now(), now() + interval '3 months')
    ON CONFLICT(user_id) DO UPDATE SET
      plan = CASE WHEN student_access.plan='advanced' AND student_access.plan_expires_at > now() THEN 'advanced' ELSE EXCLUDED.plan END,
      full_access = CASE WHEN student_access.plan='advanced' AND student_access.plan_expires_at > now() THEN true ELSE EXCLUDED.full_access END,
      plan_expires_at = EXCLUDED.plan_expires_at, changed_by=EXCLUDED.changed_by, updated_at=EXCLUDED.updated_at;
    SELECT r.referrer_id INTO inviter FROM public.referrals r WHERE r.referred_id = NEW.user_id;
    IF inviter IS NOT NULL AND NOT public.has_role(inviter,'admin') THEN
      cur := CASE WHEN NEW.country='BR' THEN 'BRL' ELSE 'MZN' END;
      amt := CASE WHEN cur='BRL' THEN CASE WHEN NEW.plan='advanced' THEN 16.90 ELSE 10.00 END
                  ELSE CASE WHEN NEW.plan='advanced' THEN 165 ELSE 100 END END;
      INSERT INTO public.partner_commissions(partner_id,buyer_id,payment_request_id,plan,currency,amount,available_at)
      VALUES(inviter, NEW.user_id, NEW.id, NEW.plan, cur, amt, now() + interval '24 hours') ON CONFLICT (payment_request_id) DO NOTHING;
    END IF;
  ELSE
    INSERT INTO public.student_access(user_id,plan,full_access,changed_by,updated_at,plan_expires_at)
    VALUES(NEW.user_id,'free',false,auth.uid(),now(),NULL)
    ON CONFLICT(user_id) DO UPDATE SET
      plan = CASE WHEN student_access.plan_expires_at > now() THEN student_access.plan ELSE 'free' END,
      full_access = CASE WHEN student_access.plan_expires_at > now() THEN student_access.full_access ELSE false END,
      changed_by=EXCLUDED.changed_by, updated_at=EXCLUDED.updated_at;
  END IF;
  RETURN NEW;
END; $function$;
REVOKE ALL ON FUNCTION public.validate_payment_request() FROM PUBLIC;
CREATE TRIGGER validate_payment_request BEFORE INSERT OR UPDATE ON public.payment_requests FOR EACH ROW EXECUTE FUNCTION public.validate_payment_request();

CREATE OR REPLACE FUNCTION public.record_ai_payment_verdict(_id uuid, _approved boolean, _note text)
 RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
BEGIN
  PERFORM set_config('nanolingo.ai_review', 'on', true);
  UPDATE public.payment_requests SET ai_approved_at = CASE WHEN _approved THEN now() ELSE NULL END, ai_note = left(coalesce(_note,''), 500)
   WHERE id = _id AND status = 'pending';
  PERFORM set_config('nanolingo.ai_review', 'off', true);
END; $function$;
REVOKE EXECUTE ON FUNCTION public.record_ai_payment_verdict(uuid, boolean, text) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.record_ai_payment_verdict(uuid, boolean, text) TO service_role;

CREATE OR REPLACE FUNCTION public.partner_wallet(_uid uuid, _cur text) RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT jsonb_build_object(
    'pending', coalesce((SELECT sum(amount) FROM partner_commissions WHERE partner_id=_uid AND currency=_cur AND available_at > now()),0),
    'earned', coalesce((SELECT sum(amount) FROM partner_commissions WHERE partner_id=_uid AND currency=_cur AND available_at <= now()),0),
    'inReview', coalesce((SELECT sum(amount) FROM partner_withdrawals WHERE partner_id=_uid AND currency=_cur AND status='pending'),0),
    'withdrawn', coalesce((SELECT sum(amount) FROM partner_withdrawals WHERE partner_id=_uid AND currency=_cur AND status='paid'),0))
$$;
REVOKE EXECUTE ON FUNCTION public.partner_wallet(uuid,text) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.my_partner_overview() RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE u uuid := auth.uid(); res jsonb;
BEGIN
  IF u IS NULL THEN RAISE EXCEPTION 'Authentication required' USING ERRCODE='42501'; END IF;
  SELECT jsonb_build_object(
    'code', (SELECT referral_code FROM profiles WHERE id=u),
    'isAdmin', public.has_role(u,'admin'),
    'wallets', jsonb_build_object('MZN', public.partner_wallet(u,'MZN'), 'BRL', public.partner_wallet(u,'BRL')),
    'level1', coalesce((SELECT jsonb_agg(jsonb_build_object('id',p.id,'name',p.name,'joinedAt',r.created_at,'country',p.country,
        'plan', CASE WHEN sa.plan IN ('basic','advanced') AND (sa.plan_expires_at IS NULL OR sa.plan_expires_at > now()) THEN sa.plan ELSE 'free' END,
        'commissions', coalesce((SELECT jsonb_agg(jsonb_build_object('amount',c.amount,'currency',c.currency,'plan',c.plan,'availableAt',c.available_at) ORDER BY c.created_at) FROM partner_commissions c WHERE c.partner_id=u AND c.buyer_id=p.id),'[]'::jsonb))
        ORDER BY r.created_at DESC)
      FROM referrals r JOIN profiles p ON p.id=r.referred_id LEFT JOIN student_access sa ON sa.user_id=p.id WHERE r.referrer_id=u),'[]'::jsonb),
    'level2', coalesce((SELECT jsonb_agg(jsonb_build_object('name',p2.name,'joinedAt',r2.created_at,'via',p1.name) ORDER BY r2.created_at DESC)
      FROM referrals r1 JOIN referrals r2 ON r2.referrer_id=r1.referred_id JOIN profiles p2 ON p2.id=r2.referred_id JOIN profiles p1 ON p1.id=r1.referred_id WHERE r1.referrer_id=u),'[]'::jsonb),
    'withdrawals', coalesce((SELECT jsonb_agg(jsonb_build_object('id',w.id,'currency',w.currency,'amount',w.amount,'method',w.method,'status',w.status,'reason',w.rejection_reason,'createdAt',w.created_at) ORDER BY w.created_at DESC) FROM partner_withdrawals w WHERE w.partner_id=u),'[]'::jsonb),
    'payout', coalesce((SELECT jsonb_object_agg(d.currency, jsonb_build_object('holder',d.holder,'method',d.method,'account',d.account,'keyType',d.key_type)) FROM partner_payout_details d WHERE d.user_id=u),'{}'::jsonb)
  ) INTO res;
  RETURN res;
END $$;
GRANT EXECUTE ON FUNCTION public.my_partner_overview() TO authenticated;

CREATE OR REPLACE FUNCTION public.request_partner_withdrawal(_currency text, _holder text, _method text, _account text, _key_type text) RETURNS numeric LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE u uuid := auth.uid(); w jsonb; avail numeric; minimum numeric;
BEGIN
  IF u IS NULL THEN RAISE EXCEPTION 'Authentication required' USING ERRCODE='42501'; END IF;
  IF public.has_role(u,'admin') THEN RAISE EXCEPTION 'Administrators are not partners' USING ERRCODE='42501'; END IF;
  IF _currency NOT IN ('MZN','BRL') THEN RAISE EXCEPTION 'Invalid currency'; END IF;
  IF (_currency='MZN' AND _method NOT IN ('mpesa','emola')) OR (_currency='BRL' AND (_method <> 'pix' OR _key_type NOT IN ('phone','email','cpf','random'))) THEN RAISE EXCEPTION 'Invalid method'; END IF;
  IF length(btrim(coalesce(_holder,''))) < 3 OR length(_holder) > 120 OR length(btrim(coalesce(_account,''))) < 5 OR length(_account) > 120 THEN RAISE EXCEPTION 'Payout details required'; END IF;
  PERFORM 1 FROM profiles WHERE id=u FOR UPDATE;
  w := public.partner_wallet(u,_currency);
  avail := (w->>'earned')::numeric - (w->>'inReview')::numeric - (w->>'withdrawn')::numeric;
  minimum := CASE WHEN _currency='BRL' THEN 12 ELSE 120 END;
  IF avail < minimum THEN RAISE EXCEPTION 'Insufficient balance' USING ERRCODE='P0001'; END IF;
  INSERT INTO partner_withdrawals(partner_id,currency,amount,holder,method,account,key_type) VALUES(u,_currency,avail,btrim(_holder),_method,btrim(_account),CASE WHEN _method='pix' THEN _key_type ELSE '' END);
  INSERT INTO partner_payout_details(user_id,currency,holder,method,account,key_type,updated_at) VALUES(u,_currency,btrim(_holder),_method,btrim(_account),CASE WHEN _method='pix' THEN _key_type ELSE '' END,now())
  ON CONFLICT(user_id,currency) DO UPDATE SET holder=EXCLUDED.holder,method=EXCLUDED.method,account=EXCLUDED.account,key_type=EXCLUDED.key_type,updated_at=now();
  RETURN avail;
END $$;
GRANT EXECUTE ON FUNCTION public.request_partner_withdrawal(text,text,text,text,text) TO authenticated;

CREATE OR REPLACE FUNCTION public.save_partner_payout(_currency text, _holder text, _method text, _account text, _key_type text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Authentication required' USING ERRCODE='42501'; END IF;
  IF (_currency='MZN' AND _method NOT IN ('mpesa','emola')) OR (_currency='BRL' AND (_method <> 'pix' OR _key_type NOT IN ('phone','email','cpf','random'))) OR _currency NOT IN ('MZN','BRL') THEN RAISE EXCEPTION 'Invalid method'; END IF;
  IF length(btrim(coalesce(_holder,''))) < 3 OR length(_holder) > 120 OR length(btrim(coalesce(_account,''))) < 5 OR length(_account) > 120 THEN RAISE EXCEPTION 'Payout details required'; END IF;
  INSERT INTO partner_payout_details(user_id,currency,holder,method,account,key_type,updated_at) VALUES(auth.uid(),_currency,btrim(_holder),_method,btrim(_account),CASE WHEN _method='pix' THEN _key_type ELSE '' END,now())
  ON CONFLICT(user_id,currency) DO UPDATE SET holder=EXCLUDED.holder,method=EXCLUDED.method,account=EXCLUDED.account,key_type=EXCLUDED.key_type,updated_at=now();
END $$;
GRANT EXECUTE ON FUNCTION public.save_partner_payout(text,text,text,text,text) TO authenticated;

CREATE OR REPLACE FUNCTION public.review_partner_withdrawal(_id uuid, _pay boolean, _reason text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Administrator required' USING ERRCODE='42501'; END IF;
  IF NOT _pay AND length(btrim(coalesce(_reason,''))) < 3 THEN RAISE EXCEPTION 'Rejection reason required'; END IF;
  UPDATE partner_withdrawals SET status = CASE WHEN _pay THEN 'paid' ELSE 'rejected' END,
    rejection_reason = CASE WHEN _pay THEN '' ELSE left(btrim(_reason),1000) END, reviewed_by=auth.uid(), reviewed_at=now()
  WHERE id=_id AND status='pending';
  IF NOT FOUND THEN RAISE EXCEPTION 'Withdrawal already reviewed'; END IF;
END $$;
GRANT EXECUTE ON FUNCTION public.review_partner_withdrawal(uuid,boolean,text) TO authenticated;

CREATE OR REPLACE FUNCTION public.record_admin_cash_withdrawal(_currency text, _amount numeric, _note text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Administrator required' USING ERRCODE='42501'; END IF;
  IF _currency NOT IN ('MZN','BRL') OR _amount IS NULL OR _amount <= 0 THEN RAISE EXCEPTION 'Invalid amount'; END IF;
  INSERT INTO admin_cash_withdrawals(currency,amount,note,created_by) VALUES(_currency,round(_amount,2),left(coalesce(_note,''),300),auth.uid());
END $$;
GRANT EXECUTE ON FUNCTION public.record_admin_cash_withdrawal(text,numeric,text) TO authenticated;

CREATE OR REPLACE FUNCTION public.admin_partner_finance() RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE res jsonb;
BEGIN
  IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Administrator required' USING ERRCODE='42501'; END IF;
  WITH cur(c, country) AS (VALUES ('MZN','MZ'),('BRL','BR')),
  cash AS (
    SELECT c,
      coalesce((SELECT sum(public.money(amount)) FROM payment_requests WHERE status='approved' AND country=cur.country),0) AS revenue,
      coalesce((SELECT sum(amount) FROM partner_commissions WHERE currency=c),0) AS commissions,
      coalesce((SELECT sum(amount) FROM partner_withdrawals WHERE currency=c AND status='paid'),0) AS partner_paid,
      coalesce((SELECT sum(amount) FROM partner_withdrawals WHERE currency=c AND status='pending'),0) AS in_review,
      coalesce((SELECT sum(amount) FROM admin_cash_withdrawals WHERE currency=c),0) AS admin_out
    FROM cur)
  SELECT jsonb_build_object(
    'cash', (SELECT jsonb_object_agg(c, jsonb_build_object('revenue',revenue,'reserve',commissions-partner_paid,'inReview',in_review,'partnerPaid',partner_paid,'adminOut',admin_out,
        'balance', revenue-partner_paid-admin_out, 'free', revenue-(commissions-partner_paid)-partner_paid-admin_out)) FROM cash),
    'withdrawals', coalesce((SELECT jsonb_agg(jsonb_build_object('id',w.id,'name',p.name,'createdAt',w.created_at,'amount',w.amount,'currency',w.currency,'holder',w.holder,'method',w.method,'account',w.account,'keyType',w.key_type,'status',w.status,'reason',w.rejection_reason) ORDER BY (w.status='pending') DESC, w.created_at DESC)
      FROM (SELECT * FROM partner_withdrawals ORDER BY created_at DESC LIMIT 300) w LEFT JOIN profiles p ON p.id=w.partner_id),'[]'::jsonb),
    'adminWithdrawals', coalesce((SELECT jsonb_agg(jsonb_build_object('currency',currency,'amount',amount,'note',note,'createdAt',created_at) ORDER BY created_at DESC) FROM (SELECT * FROM admin_cash_withdrawals ORDER BY created_at DESC LIMIT 50) a),'[]'::jsonb),
    'ranking', coalesce((SELECT jsonb_agg(x ORDER BY (x->>'invited')::int DESC) FROM (
      SELECT jsonb_build_object('name',p.name,'invited',count(DISTINCT r.referred_id),
        'mzn',coalesce((SELECT sum(amount) FROM partner_commissions c WHERE c.partner_id=p.id AND currency='MZN'),0),
        'brl',coalesce((SELECT sum(amount) FROM partner_commissions c WHERE c.partner_id=p.id AND currency='BRL'),0)) x
      FROM referrals r JOIN profiles p ON p.id=r.referrer_id WHERE NOT public.has_role(p.id,'admin') GROUP BY p.id, p.name LIMIT 200) s),'[]'::jsonb)
  ) INTO res;
  RETURN res;
END $$;
GRANT EXECUTE ON FUNCTION public.admin_partner_finance() TO authenticated;

CREATE OR REPLACE FUNCTION public.admin_partner_network()
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'Not allowed'; END IF;
  RETURN COALESCE((
    SELECT jsonb_agg(jsonb_build_object('id', p.id, 'name', p.name, 'country', p.country, 'invited', inv.list) ORDER BY jsonb_array_length(inv.list) DESC)
    FROM public.profiles p
    JOIN LATERAL (
      SELECT jsonb_agg(jsonb_build_object(
        'name', c.name, 'country', c.country, 'joinedAt', r.created_at,
        'plan', COALESCE(CASE WHEN sa.plan IN ('basic','advanced') AND (sa.plan_expires_at IS NULL OR sa.plan_expires_at > now()) THEN sa.plan END, 'free'),
        'sub', COALESCE((SELECT jsonb_agg(jsonb_build_object('name', c2.name, 'joinedAt', r2.created_at) ORDER BY r2.created_at DESC)
                FROM public.referrals r2 JOIN public.profiles c2 ON c2.id = r2.referred_id WHERE r2.referrer_id = c.id), '[]'::jsonb)
      ) ORDER BY r.created_at DESC) AS list
      FROM public.referrals r JOIN public.profiles c ON c.id = r.referred_id
      LEFT JOIN public.student_access sa ON sa.user_id = c.id
      WHERE r.referrer_id = p.id
    ) inv ON inv.list IS NOT NULL
  ), '[]'::jsonb);
END $$;
REVOKE ALL ON FUNCTION public.admin_partner_network() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_partner_network() TO authenticated;

ALTER TABLE public.profiles ADD COLUMN whatsapp text;
ALTER TABLE public.profiles ADD CONSTRAINT profiles_whatsapp_format CHECK (whatsapp IS NULL OR whatsapp ~ '^\+[1-9][0-9]{7,14}$');
ALTER TABLE public.student_access ADD COLUMN temporary_expires_at timestamptz;
ALTER TABLE public.student_access ADD COLUMN free_from integer;
ALTER TABLE public.student_access ADD COLUMN free_to integer;
ALTER TABLE public.student_access ADD CONSTRAINT free_lesson_range CHECK ((free_from IS NULL AND free_to IS NULL) OR (free_from BETWEEN 0 AND 59 AND free_to BETWEEN free_from AND 59));
ALTER TABLE public.payment_requests ADD COLUMN is_manual boolean NOT NULL DEFAULT false;
ALTER TABLE public.payment_requests ADD COLUMN commission_enabled boolean NOT NULL DEFAULT true;
DO $$ DECLARE f text; BEGIN
 SELECT pg_get_functiondef('public.validate_payment_request()'::regprocedure) INTO f;
 f := replace(f, 'IF TG_OP = ''INSERT'' THEN', 'IF TG_OP = ''INSERT'' THEN
    IF NEW.is_manual THEN
      IF current_setting(''nanolingo.manual_payment'',true) IS DISTINCT FROM ''on'' OR NOT public.has_role(auth.uid(),''admin'') OR NEW.status <> ''approved'' OR NEW.plan NOT IN (''basic'',''advanced'') OR NEW.country NOT IN (''MZ'',''BR'') OR public.money(NEW.amount) <= 0 THEN RAISE EXCEPTION ''Invalid manual payment'' USING ERRCODE=''42501''; END IF;
      RETURN NEW;
    END IF;
    IF NOT NEW.commission_enabled THEN RAISE EXCEPTION ''Invalid commission setting'' USING ERRCODE=''42501''; END IF;');
 f := replace(f, 'IF OLD.status <> ''pending'' OR NEW.status NOT IN', 'IF (NEW.is_manual,NEW.commission_enabled) IS DISTINCT FROM (OLD.is_manual,OLD.commission_enabled) THEN RAISE EXCEPTION ''Payment settings cannot change''; END IF;
  IF OLD.status <> ''pending'' OR NEW.status NOT IN');
 f := replace(f, 'IF inviter IS NOT NULL AND NOT public.has_role(inviter,''admin'') THEN', 'IF inviter IS NOT NULL AND NEW.commission_enabled AND NOT public.has_role(inviter,''admin'') THEN');
 f := replace(f, 'INSERT INTO public.partner_commissions(partner_id', 'IF NEW.is_manual THEN amt := round(public.money(NEW.amount) / 2, 2); END IF;
      INSERT INTO public.partner_commissions(partner_id');
 EXECUTE f;
END $$;
CREATE OR REPLACE FUNCTION public.save_my_whatsapp(_phone text DEFAULT NULL) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Authentication required' USING ERRCODE='42501'; END IF;
 IF _phone IS NOT NULL AND _phone !~ '^\+[1-9][0-9]{7,14}$' THEN RAISE EXCEPTION 'Invalid phone'; END IF;
 UPDATE public.profiles SET whatsapp=_phone,updated_at=now() WHERE id=auth.uid();
 IF NOT FOUND THEN RAISE EXCEPTION 'Profile not found'; END IF;
END $$;
REVOKE ALL ON FUNCTION public.save_my_whatsapp(text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.save_my_whatsapp(text) TO authenticated;
CREATE OR REPLACE FUNCTION public.admin_grant_access(_user uuid,_until timestamptz DEFAULT NULL,_from integer DEFAULT NULL,_to integer DEFAULT NULL) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
 IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Administrator required' USING ERRCODE='42501'; END IF;
 IF _until IS NOT NULL AND _until <= now() THEN RAISE EXCEPTION 'Choose a future date'; END IF;
 IF (_from IS NULL) <> (_to IS NULL) OR (_from IS NOT NULL AND (_from < 0 OR _to > 59 OR _from > _to)) THEN RAISE EXCEPTION 'Invalid lesson range'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.profiles WHERE id=_user) THEN RAISE EXCEPTION 'Student not found'; END IF;
 INSERT INTO public.student_access(user_id,changed_by,temporary_expires_at,free_from,free_to) VALUES(_user,auth.uid(),_until,_from,_to)
 ON CONFLICT(user_id) DO UPDATE SET temporary_expires_at=_until,free_from=_from,free_to=_to,changed_by=auth.uid(),updated_at=now();
END $$;
REVOKE ALL ON FUNCTION public.admin_grant_access(uuid,timestamptz,integer,integer) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.admin_grant_access(uuid,timestamptz,integer,integer) TO authenticated;
CREATE OR REPLACE FUNCTION public.admin_manual_payment(_user uuid,_plan text,_amount numeric,_commission boolean,_key uuid) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE pid uuid; c text; inviter uuid; BEGIN
 IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Administrator required' USING ERRCODE='42501'; END IF;
 IF _plan NOT IN ('basic','advanced') OR _amount IS NULL OR _amount <= 0 OR _amount <> round(_amount,2) OR _amount > 99999999 OR _key IS NULL OR _commission IS NULL THEN RAISE EXCEPTION 'Invalid payment'; END IF;
 SELECT CASE WHEN country='BR' THEN 'BR' ELSE 'MZ' END INTO c FROM public.profiles WHERE id=_user FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Student not found'; END IF;
 SELECT id INTO pid FROM public.payment_requests WHERE id=_key AND user_id=_user AND is_manual AND plan=_plan AND public.money(amount)=_amount AND commission_enabled=_commission;
 IF FOUND THEN RETURN pid; END IF;
 PERFORM set_config('nanolingo.manual_payment','on',true);
 INSERT INTO public.payment_requests(id,user_id,plan,country,method,reference,amount,is_manual,commission_enabled,status,reviewed_by,reviewed_at) VALUES(_key,_user,_plan,c,'bank','Manual '||_key::text,_amount::text,true,_commission,'approved',auth.uid(),now()) RETURNING id INTO pid;
 PERFORM set_config('nanolingo.manual_payment','off',true);
 INSERT INTO public.student_access(user_id,plan,full_access,changed_by,updated_at,plan_expires_at) VALUES(_user,_plan,_plan='advanced',auth.uid(),now(),now()+interval '3 months')
 ON CONFLICT(user_id) DO UPDATE SET plan=EXCLUDED.plan,full_access=EXCLUDED.full_access,plan_expires_at=EXCLUDED.plan_expires_at,changed_by=auth.uid(),updated_at=now();
 SELECT referrer_id INTO inviter FROM public.referrals WHERE referred_id=_user;
 IF _commission AND inviter IS NOT NULL THEN
 INSERT INTO public.partner_commissions(partner_id,buyer_id,payment_request_id,plan,currency,amount,available_at) VALUES(inviter,_user,pid,_plan,CASE WHEN c='BR' THEN 'BRL' ELSE 'MZN' END,round(_amount/2,2),now()+interval '24 hours');
 END IF;
 RETURN pid;
END $$;
REVOKE ALL ON FUNCTION public.admin_manual_payment(uuid,text,numeric,boolean,uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.admin_manual_payment(uuid,text,numeric,boolean,uuid) TO authenticated;
DO $$ DECLARE f text; BEGIN
 SELECT pg_get_functiondef('public.my_plan()'::regprocedure) INTO f;
 f:=replace(f,'public.my_plan()','public.my_paid_plan()');
 EXECUTE f;
 SELECT pg_get_functiondef('public.my_plan()'::regprocedure) INTO f;
 f:=replace(f,'SELECT CASE','SELECT CASE WHEN EXISTS(SELECT 1 FROM public.student_access WHERE user_id=auth.uid() AND temporary_expires_at>now()) THEN ''advanced'''); EXECUTE f;
 SELECT pg_get_functiondef('public.admin_students()'::regprocedure) INTO f;
 f:=replace(f,'''lastAccessAt'',a.last_access_at', '''whatsapp'',p.whatsapp,''temporaryExpiresAt'',sa.temporary_expires_at,''freeFrom'',sa.free_from,''freeTo'',sa.free_to,''plan'',coalesce(CASE WHEN sa.plan_expires_at IS NULL OR sa.plan_expires_at>now() THEN sa.plan END,''free''),''planExpiresAt'',sa.plan_expires_at,''lastAccessAt'',a.last_access_at');
 f:=replace(f,'coalesce(sa.full_access,false)','(coalesce(sa.full_access,false) AND (sa.plan_expires_at IS NULL OR sa.plan_expires_at>now())) OR coalesce(sa.temporary_expires_at>now(),false)');
 f:=replace(f,'FROM public.profiles p JOIN auth.users','FROM (SELECT * FROM public.profiles ORDER BY created_at DESC LIMIT 1000) p JOIN auth.users'); EXECUTE f;
END $$;
REVOKE ALL ON FUNCTION public.my_paid_plan() FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.my_paid_plan() TO authenticated;
CREATE OR REPLACE FUNCTION public.sales_plan_prices() RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$ SELECT jsonb_build_object('mz',jsonb_build_object('basic',data->'mz'->>'basic','advanced',data->'mz'->>'advanced'),'br',jsonb_build_object('basic',data->'br'->>'basic','advanced',data->'br'->>'advanced')) FROM public.payment_settings WHERE id=1 $$;
REVOKE ALL ON FUNCTION public.sales_plan_prices() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.sales_plan_prices() TO anon, authenticated, service_role;
