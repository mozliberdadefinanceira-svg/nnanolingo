CREATE TABLE public.lilas_wallets (
  user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  balance integer NOT NULL DEFAULT 0 CHECK (balance >= 0),
  economy_seconds numeric(10,3) NOT NULL DEFAULT 0 CHECK (economy_seconds >= 0 AND economy_seconds < 60),
  premium_seconds numeric(10,3) NOT NULL DEFAULT 0 CHECK (premium_seconds >= 0 AND premium_seconds < 60),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.lilas_wallets TO authenticated;
GRANT ALL ON public.lilas_wallets TO service_role;
ALTER TABLE public.lilas_wallets ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owner or admin reads Lilas wallet" ON public.lilas_wallets FOR SELECT TO authenticated
USING (user_id = (select auth.uid()) OR (select public.has_role((select auth.uid()), 'admin')));

CREATE TABLE public.lilas_settings (
  id smallint PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  text_price integer NOT NULL DEFAULT 2 CHECK (text_price >= 0),
  economy_per_minute integer NOT NULL DEFAULT 10 CHECK (economy_per_minute >= 0),
  premium_per_minute integer NOT NULL DEFAULT 20 CHECK (premium_per_minute >= 0),
  updated_by uuid,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.lilas_settings TO authenticated;
GRANT ALL ON public.lilas_settings TO service_role;
ALTER TABLE public.lilas_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Students read Lilas prices" ON public.lilas_settings FOR SELECT TO authenticated USING (true);
INSERT INTO public.lilas_settings(id) VALUES (1);

CREATE TABLE public.lilas_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  delta integer NOT NULL,
  kind text NOT NULL CHECK (kind IN ('purchase','admin','text','economy','premium')),
  reason text NOT NULL DEFAULT '',
  reference_id uuid,
  actor_id uuid,
  seconds numeric(10,3),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.lilas_transactions TO authenticated;
GRANT ALL ON public.lilas_transactions TO service_role;
ALTER TABLE public.lilas_transactions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owner or admin reads Lilas movements" ON public.lilas_transactions FOR SELECT TO authenticated
USING (user_id = (select auth.uid()) OR (select public.has_role((select auth.uid()), 'admin')));
CREATE INDEX lilas_transactions_user_idx ON public.lilas_transactions(user_id, created_at DESC);
CREATE UNIQUE INDEX lilas_transaction_reference_kind ON public.lilas_transactions(user_id, kind, reference_id) WHERE reference_id IS NOT NULL;

CREATE TABLE public.lilas_purchase_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES public.profiles(id) ON DELETE CASCADE,
  country text NOT NULL CHECK (country IN ('MZ','BR')),
  method text NOT NULL CHECK (method IN ('mpesa','emola','bank','pix')),
  amount numeric(12,2) NOT NULL CHECK (amount > 0),
  lilas integer NOT NULL CHECK (lilas > 0),
  proof_text text NOT NULL DEFAULT '',
  proof_path text NOT NULL DEFAULT '',
  recipient_name text NOT NULL DEFAULT '',
  ai_recipient_name text NOT NULL DEFAULT '',
  ai_amount numeric(12,2),
  ai_lilas integer,
  ai_note text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  rejection_reason text NOT NULL DEFAULT '',
  reviewed_by uuid,
  reviewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT lilas_proof_required CHECK (btrim(proof_text) <> '' OR proof_path <> ''),
  CONSTRAINT lilas_country_method CHECK ((country = 'BR' AND method = 'pix') OR (country = 'MZ' AND method IN ('mpesa','emola','bank')))
);
GRANT SELECT, INSERT ON public.lilas_purchase_requests TO authenticated;
GRANT ALL ON public.lilas_purchase_requests TO service_role;
ALTER TABLE public.lilas_purchase_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owner or admin reads Lilas purchases" ON public.lilas_purchase_requests FOR SELECT TO authenticated
USING (user_id = (select auth.uid()) OR (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Student creates own pending Lilas purchase" ON public.lilas_purchase_requests FOR INSERT TO authenticated
WITH CHECK (user_id = (select auth.uid()) AND status = 'pending' AND reviewed_by IS NULL AND reviewed_at IS NULL AND rejection_reason = '' AND ai_recipient_name = '' AND ai_amount IS NULL AND ai_lilas IS NULL AND ai_note = '');
CREATE INDEX lilas_purchase_user_idx ON public.lilas_purchase_requests(user_id, created_at DESC);
CREATE UNIQUE INDEX lilas_one_pending_purchase ON public.lilas_purchase_requests(user_id) WHERE status = 'pending';
CREATE UNIQUE INDEX lilas_unique_approved_proof ON public.lilas_purchase_requests(proof_path) WHERE status = 'approved' AND proof_path <> '';

CREATE TABLE public.lilas_notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  message text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  read_at timestamptz
);
GRANT SELECT, UPDATE ON public.lilas_notifications TO authenticated;
GRANT ALL ON public.lilas_notifications TO service_role;
ALTER TABLE public.lilas_notifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owner reads Lilas notices" ON public.lilas_notifications FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY "Owner marks Lilas notices read" ON public.lilas_notifications FOR UPDATE TO authenticated
USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));
CREATE INDEX lilas_notifications_user_idx ON public.lilas_notifications(user_id, created_at DESC);

CREATE OR REPLACE FUNCTION public.consume_teacher_lilas(_mode text, _seconds numeric, _reference uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _user uuid := auth.uid(); _wallet public.lilas_wallets; _price integer; _cost integer := 0; _total numeric := 0; _minutes integer := 0; _remaining numeric := 0;
BEGIN
  IF _user IS NULL THEN RAISE EXCEPTION 'Authentication required' USING ERRCODE='42501'; END IF;
  IF _mode NOT IN ('text','economy','premium') THEN RAISE EXCEPTION 'Invalid teacher mode'; END IF;
  INSERT INTO public.lilas_wallets(user_id) VALUES (_user) ON CONFLICT(user_id) DO NOTHING;
  SELECT * INTO _wallet FROM public.lilas_wallets WHERE user_id=_user FOR UPDATE;
  IF _mode = 'text' THEN
    SELECT text_price INTO _price FROM public.lilas_settings WHERE id=1;
    _cost := _price;
  ELSE
    IF _seconds IS NULL OR _seconds < 0 OR _seconds > 900 THEN RAISE EXCEPTION 'Invalid audio duration'; END IF;
    IF _mode = 'economy' THEN
      SELECT economy_per_minute INTO _price FROM public.lilas_settings WHERE id=1;
      _total := _wallet.economy_seconds + _seconds;
    ELSE
      SELECT premium_per_minute INTO _price FROM public.lilas_settings WHERE id=1;
      _total := _wallet.premium_seconds + _seconds;
    END IF;
    _minutes := floor(_total / 60);
    _cost := _minutes * _price;
    _remaining := _total - (_minutes * 60);
  END IF;
  IF _wallet.balance < _cost THEN RAISE EXCEPTION 'INSUFFICIENT_LILAS' USING ERRCODE='P0001'; END IF;
  UPDATE public.lilas_wallets SET balance=balance-_cost,
    economy_seconds=CASE WHEN _mode='economy' THEN _remaining ELSE economy_seconds END,
    premium_seconds=CASE WHEN _mode='premium' THEN _remaining ELSE premium_seconds END,
    updated_at=now() WHERE user_id=_user;
  IF _cost > 0 THEN
    INSERT INTO public.lilas_transactions(user_id,delta,kind,reason,reference_id,seconds)
    VALUES (_user,-_cost,_mode,CASE _mode WHEN 'text' THEN 'Mensagem de texto no Teacher Nano' WHEN 'economy' THEN 'Minuto acumulado no Teacher Nano Económico' ELSE 'Minuto no Teacher Nano Premium' END,_reference,CASE WHEN _mode='text' THEN NULL ELSE _seconds END);
  END IF;
  RETURN jsonb_build_object('balance',_wallet.balance-_cost,'charged',_cost,'remainingSeconds',_remaining);
END; $$;
REVOKE ALL ON FUNCTION public.consume_teacher_lilas(text,numeric,uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.consume_teacher_lilas(text,numeric,uuid) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.review_lilas_purchase(_id uuid, _approve boolean, _reason text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _request public.lilas_purchase_requests; _credit integer; _balance integer;
BEGIN
  IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Administrator required' USING ERRCODE='42501'; END IF;
  IF NOT _approve AND length(btrim(coalesce(_reason,''))) < 3 THEN RAISE EXCEPTION 'Rejection reason required'; END IF;
  SELECT * INTO _request FROM public.lilas_purchase_requests WHERE id=_id AND status='pending' FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Purchase already reviewed'; END IF;
  IF _approve THEN
    _credit := coalesce(nullif(_request.ai_lilas,0),_request.lilas);
    INSERT INTO public.lilas_wallets(user_id,balance) VALUES (_request.user_id,_credit)
    ON CONFLICT(user_id) DO UPDATE SET balance=public.lilas_wallets.balance+_credit,updated_at=now()
    RETURNING balance INTO _balance;
    INSERT INTO public.lilas_transactions(user_id,delta,kind,reason,reference_id,actor_id)
    VALUES (_request.user_id,_credit,'purchase','Compra de Lilas aprovada',_request.id,auth.uid());
    INSERT INTO public.lilas_notifications(user_id,message) VALUES (_request.user_id,'Foram adicionadas '||_credit||' Lilas à tua carteira. Bom estudo!');
  ELSE
    _credit := 0;
    INSERT INTO public.lilas_notifications(user_id,message) VALUES (_request.user_id,'O pedido de Lilas foi recusado. Motivo: '||left(btrim(_reason),1000));
  END IF;
  UPDATE public.lilas_purchase_requests SET status=CASE WHEN _approve THEN 'approved' ELSE 'rejected' END,
    rejection_reason=CASE WHEN _approve THEN '' ELSE left(btrim(_reason),1000) END,
    reviewed_by=auth.uid(),reviewed_at=now() WHERE id=_request.id;
  RETURN jsonb_build_object('credited',_credit,'balance',_balance);
END; $$;
REVOKE ALL ON FUNCTION public.review_lilas_purchase(uuid,boolean,text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.review_lilas_purchase(uuid,boolean,text) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.admin_adjust_lilas(_user uuid, _delta integer, _reason text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _balance integer;
BEGIN
  IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Administrator required' USING ERRCODE='42501'; END IF;
  IF _delta = 0 OR _delta < -1000000 OR _delta > 1000000 THEN RAISE EXCEPTION 'Invalid Lilas adjustment'; END IF;
  IF length(btrim(coalesce(_reason,''))) < 3 THEN RAISE EXCEPTION 'Adjustment reason required'; END IF;
  INSERT INTO public.lilas_wallets(user_id,balance) VALUES (_user,GREATEST(_delta,0)) ON CONFLICT(user_id) DO NOTHING;
  UPDATE public.lilas_wallets SET balance=balance+_delta,updated_at=now() WHERE user_id=_user AND balance+_delta >= 0 RETURNING balance INTO _balance;
  IF NOT FOUND THEN RAISE EXCEPTION 'Adjustment would make balance negative'; END IF;
  INSERT INTO public.lilas_transactions(user_id,delta,kind,reason,actor_id) VALUES (_user,_delta,'admin',left(btrim(_reason),1000),auth.uid());
  INSERT INTO public.lilas_notifications(user_id,message) VALUES (_user,CASE WHEN _delta>0 THEN 'Recebeste ' ELSE 'Foram descontadas ' END||abs(_delta)||' Lilas. Motivo: '||left(btrim(_reason),1000));
  RETURN jsonb_build_object('balance',_balance,'delta',_delta);
END; $$;
REVOKE ALL ON FUNCTION public.admin_adjust_lilas(uuid,integer,text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.admin_adjust_lilas(uuid,integer,text) TO authenticated, service_role;
