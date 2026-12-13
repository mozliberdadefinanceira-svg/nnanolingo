CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE inviter uuid;
BEGIN
  INSERT INTO public.profiles (id, name, country, contact_method)
  VALUES (
    NEW.id,
    left(coalesce(NEW.raw_user_meta_data->>'name', ''), 80),
    left(coalesce(NEW.raw_user_meta_data->>'country', 'MZ'), 4),
    CASE WHEN NEW.raw_user_meta_data->>'contact_method' = 'phone' THEN 'phone' ELSE 'email' END
  ) ON CONFLICT (id) DO NOTHING;
  IF coalesce(NEW.raw_user_meta_data->>'ref', '') <> '' THEN
    SELECT id INTO inviter FROM public.profiles
      WHERE referral_code = upper(left(NEW.raw_user_meta_data->>'ref', 16)) AND id <> NEW.id;
    IF inviter IS NOT NULL THEN
      INSERT INTO public.referrals (referred_id, referrer_id, points) VALUES (NEW.id, inviter, 0)
      ON CONFLICT (referred_id) DO NOTHING;
    END IF;
  END IF;
  RETURN NEW;
END; $$;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.claim_launch_offer()
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE uid uuid := auth.uid(); o public.launch_offers;
BEGIN
  IF uid IS NULL THEN RETURN NULL; END IF;
  SELECT * INTO o FROM public.launch_offers WHERE user_id = uid;
  IF NOT FOUND THEN
    IF EXISTS(SELECT 1 FROM public.referrals WHERE referred_id = uid)
       OR public.has_role(uid, 'admin')
       OR public.my_paid_plan() <> 'free'
       OR NOT EXISTS(SELECT 1 FROM public.profiles WHERE id = uid) THEN RETURN NULL; END IF;
    INSERT INTO public.launch_offers (user_id, basic_price, advanced_price, created_at, expires_at)
    VALUES (uid, 100, 200, now(), now() + interval '10 hours')
    ON CONFLICT (user_id) DO NOTHING RETURNING * INTO o;
    IF o.user_id IS NULL THEN SELECT * INTO o FROM public.launch_offers WHERE user_id = uid; END IF;
  END IF;
  RETURN jsonb_build_object('basic_price', o.basic_price, 'advanced_price', o.advanced_price, 'created_at', o.created_at, 'expires_at', o.expires_at);
END; $$;
REVOKE ALL ON FUNCTION public.claim_launch_offer() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.claim_launch_offer() TO authenticated, service_role;