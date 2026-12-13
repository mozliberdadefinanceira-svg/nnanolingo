ALTER TABLE public.launch_offers ADD COLUMN IF NOT EXISTS reset_v2 boolean NOT NULL DEFAULT false;
UPDATE public.launch_offers SET basic_price = 100, advanced_price = 200;

CREATE OR REPLACE FUNCTION public.claim_launch_offer()
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE uid uuid := auth.uid(); o public.launch_offers;
BEGIN
  IF uid IS NULL THEN RETURN NULL; END IF;
  SELECT * INTO o FROM public.launch_offers WHERE user_id = uid;
  IF FOUND AND NOT o.reset_v2 THEN
    UPDATE public.launch_offers SET basic_price = 100, advanced_price = 200, created_at = now(),
      expires_at = now() + interval '10 hours', reset_v2 = true
      WHERE user_id = uid RETURNING * INTO o;
  END IF;
  IF NOT FOUND AND o.user_id IS NULL THEN
    IF EXISTS(SELECT 1 FROM public.referrals WHERE referred_id = uid)
       OR public.has_role(uid, 'admin')
       OR public.my_paid_plan() <> 'free'
       OR NOT EXISTS(SELECT 1 FROM public.profiles WHERE id = uid) THEN RETURN NULL; END IF;
    INSERT INTO public.launch_offers (user_id, basic_price, advanced_price, created_at, expires_at, reset_v2)
    VALUES (uid, 100, 200, now(), now() + interval '10 hours', true)
    ON CONFLICT (user_id) DO NOTHING RETURNING * INTO o;
    IF o.user_id IS NULL THEN SELECT * INTO o FROM public.launch_offers WHERE user_id = uid; END IF;
  END IF;
  RETURN jsonb_build_object('basic_price', 100, 'advanced_price', 200, 'created_at', o.created_at, 'expires_at', o.expires_at);
END; $$;
REVOKE ALL ON FUNCTION public.claim_launch_offer() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.claim_launch_offer() TO authenticated, service_role;