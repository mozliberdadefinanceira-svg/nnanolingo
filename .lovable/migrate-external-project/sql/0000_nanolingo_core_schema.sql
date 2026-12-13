CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL DEFAULT '',
  country text NOT NULL DEFAULT 'MZ',
  contact_method text NOT NULL DEFAULT 'email',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own profile read" ON public.profiles FOR SELECT TO authenticated USING (auth.uid() = id);
CREATE POLICY "Own profile insert" ON public.profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);
CREATE POLICY "Own profile update" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

CREATE TABLE public.user_progress (
  user_id uuid PRIMARY KEY,
  data jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.user_progress TO authenticated;
GRANT ALL ON public.user_progress TO service_role;
ALTER TABLE public.user_progress ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own progress read" ON public.user_progress FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Own progress insert" ON public.user_progress FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Own progress update" ON public.user_progress FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE TYPE public.app_role AS ENUM ('admin', 'user');
CREATE TABLE public.user_roles (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 role public.app_role NOT NULL,
 UNIQUE(user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own roles" ON public.user_roles FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE FUNCTION public.has_role(_user_id uuid, _role public.app_role) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
 SELECT EXISTS(SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role);
$$;
REVOKE ALL ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;
CREATE TABLE public.student_access (
 user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
 full_access boolean NOT NULL DEFAULT false,
 changed_by uuid,
 updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.student_access TO authenticated;
GRANT ALL ON public.student_access TO service_role;
ALTER TABLE public.student_access ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own or admin access" ON public.student_access FOR SELECT TO authenticated USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin insert access" ON public.student_access FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin') AND changed_by = auth.uid());
CREATE POLICY "Admin update access" ON public.student_access FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin') AND changed_by = auth.uid());
CREATE TABLE public.student_activity (
 user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
 last_access_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.student_activity TO authenticated;
GRANT ALL ON public.student_activity TO service_role;
ALTER TABLE public.student_activity ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own or admin activity" ON public.student_activity FOR SELECT TO authenticated USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));
CREATE FUNCTION public.record_student_visit() RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Authentication required' USING ERRCODE='42501'; END IF;
 INSERT INTO public.student_activity(user_id,last_access_at) VALUES(auth.uid(),now()) ON CONFLICT(user_id) DO UPDATE SET last_access_at=EXCLUDED.last_access_at;
END;
$$;
REVOKE ALL ON FUNCTION public.record_student_visit() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.record_student_visit() TO authenticated;
CREATE FUNCTION public.admin_students() RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Administrator access required' USING ERRCODE='42501'; END IF;
 RETURN coalesce((SELECT jsonb_agg(jsonb_build_object(
 'id',p.id,'name',p.name,'country',p.country,
 'contact',CASE WHEN u.email LIKE '%@telefone.nanolingo.app' THEN '+' || split_part(u.email,'@',1) ELSE coalesce(u.email,u.phone,'') END,
 'lastAccessAt',a.last_access_at,'lastPracticeDay',pr.data->>'lastDay',
 'progress',coalesce(pr.data,'{}'::jsonb),'fullAccess',coalesce(sa.full_access,false),'createdAt',p.created_at
 ) ORDER BY p.created_at DESC) FROM public.profiles p JOIN auth.users u ON u.id=p.id LEFT JOIN public.student_activity a ON a.user_id=p.id LEFT JOIN public.student_access sa ON sa.user_id=p.id LEFT JOIN public.user_progress pr ON pr.user_id=p.id),'[]'::jsonb);
END;
$$;
REVOKE ALL ON FUNCTION public.admin_students() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_students() TO authenticated;

ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS referral_code text;
ALTER TABLE public.profiles ALTER COLUMN referral_code SET DEFAULT upper(substr(md5(gen_random_uuid()::text), 1, 8));
CREATE UNIQUE INDEX IF NOT EXISTS profiles_referral_code_key ON public.profiles (referral_code);

CREATE TABLE public.referrals (
  referred_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  referrer_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  points integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX referrals_referrer_idx ON public.referrals (referrer_id);
GRANT SELECT ON public.referrals TO authenticated;
GRANT ALL ON public.referrals TO service_role;
ALTER TABLE public.referrals ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own referrals" ON public.referrals FOR SELECT TO authenticated
  USING (auth.uid() = referrer_id OR auth.uid() = referred_id OR public.has_role(auth.uid(), 'admin'));

CREATE OR REPLACE FUNCTION public.my_referrals()
RETURNS TABLE (name text, contact text, contact_method text, joined_at timestamptz, active boolean)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT p.name, u.email::text, p.contact_method, r.created_at,
         EXISTS (SELECT 1 FROM public.user_progress up WHERE up.user_id = r.referred_id)
  FROM public.referrals r
  JOIN public.profiles p ON p.id = r.referred_id
  LEFT JOIN auth.users u ON u.id = r.referred_id
  WHERE r.referrer_id = auth.uid()
  ORDER BY r.created_at DESC
$$;
REVOKE ALL ON FUNCTION public.my_referrals() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.my_referrals() TO authenticated;

CREATE TABLE public.payment_settings (
  id smallint PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  data jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_by uuid,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.payment_settings TO authenticated;
GRANT ALL ON public.payment_settings TO service_role;
ALTER TABLE public.payment_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin read payments" ON public.payment_settings FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin insert payments" ON public.payment_settings FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin') AND updated_by = auth.uid());
CREATE POLICY "Admin update payments" ON public.payment_settings FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin') AND updated_by = auth.uid());

ALTER TABLE public.student_access ADD COLUMN plan text NOT NULL DEFAULT 'free';
ALTER TABLE public.student_access ADD CONSTRAINT student_access_plan_check CHECK (plan IN ('free','basic','advanced'));
ALTER TABLE public.student_access ADD COLUMN plan_expires_at timestamptz;

CREATE TABLE public.payment_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  plan text NOT NULL CHECK (plan IN ('basic','advanced')),
  country text NOT NULL CHECK (country IN ('MZ','BR')),
  method text NOT NULL CHECK (method IN ('mpesa','emola','bank','pix')),
  reference text NOT NULL DEFAULT '',
  proof_path text NOT NULL DEFAULT '',
  amount text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  reviewed_by uuid,
  reviewed_at timestamptz,
  rejection_reason text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT payment_requests_reference_len CHECK (char_length(reference) <= 200),
  CONSTRAINT payment_requests_proof_or_ref CHECK (char_length(reference) > 0 OR char_length(proof_path) > 0)
);
GRANT SELECT, INSERT, UPDATE ON public.payment_requests TO authenticated;
GRANT ALL ON public.payment_requests TO service_role;
ALTER TABLE public.payment_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own or admin read requests" ON public.payment_requests FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Student creates pending request" ON public.payment_requests FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id AND status = 'pending' AND reviewed_by IS NULL AND reviewed_at IS NULL);
CREATE POLICY "Admin reviews requests" ON public.payment_requests FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin') AND reviewed_by = auth.uid());
CREATE INDEX payment_requests_user_idx ON public.payment_requests (user_id, created_at DESC);
CREATE UNIQUE INDEX payment_one_pending_per_student ON public.payment_requests(user_id) WHERE status = 'pending';
CREATE UNIQUE INDEX payment_unique_approved_reference ON public.payment_requests(country, method, lower(btrim(reference))) WHERE status = 'approved' AND btrim(reference) <> '';
CREATE UNIQUE INDEX payment_unique_approved_proof ON public.payment_requests(proof_path) WHERE status = 'approved' AND proof_path <> '';
ALTER TABLE public.payment_requests ADD COLUMN IF NOT EXISTS ai_approved_at timestamptz, ADD COLUMN IF NOT EXISTS ai_note text NOT NULL DEFAULT '';

CREATE OR REPLACE FUNCTION public.student_payment_info() RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT COALESCE((SELECT data FROM public.payment_settings WHERE id = 1), '{}'::jsonb)
$$;
REVOKE ALL ON FUNCTION public.student_payment_info() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.student_payment_info() TO authenticated;

CREATE OR REPLACE FUNCTION public.my_plan()
 RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
 SELECT CASE
 WHEN EXISTS(SELECT 1 FROM public.student_access WHERE user_id=auth.uid() AND plan='advanced' AND (plan_expires_at IS NULL OR plan_expires_at > now())) OR EXISTS(SELECT 1 FROM public.payment_requests WHERE user_id=auth.uid() AND status='pending' AND ai_approved_at IS NOT NULL AND plan='advanced') THEN 'advanced'
 WHEN EXISTS(SELECT 1 FROM public.student_access WHERE user_id=auth.uid() AND plan='basic' AND (plan_expires_at IS NULL OR plan_expires_at > now())) OR EXISTS(SELECT 1 FROM public.payment_requests WHERE user_id=auth.uid() AND status='pending' AND ai_approved_at IS NOT NULL AND plan='basic') THEN 'basic'
 ELSE 'free' END
$function$;
REVOKE ALL ON FUNCTION public.my_plan() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.my_plan() TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.my_plan_expiry() RETURNS timestamptz LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
 SELECT plan_expires_at FROM public.student_access WHERE user_id=auth.uid() AND plan IN ('basic','advanced') AND plan_expires_at > now()
$$;
GRANT EXECUTE ON FUNCTION public.my_plan_expiry() TO authenticated;

CREATE OR REPLACE FUNCTION public.money(t text) RETURNS numeric LANGUAGE sql IMMUTABLE AS $$
 SELECT coalesce(nullif(regexp_replace(replace(coalesce(t,''),',','.'),'[^0-9.]','','g'),'')::numeric, 0)
$$;

CREATE TABLE public.launch_offers (
  user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  basic_price integer NOT NULL CHECK (basic_price BETWEEN 100 AND 135 AND basic_price % 5 = 0),
  advanced_price integer NOT NULL CHECK (advanced_price BETWEEN 200 AND 235 AND advanced_price % 5 = 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL
);
GRANT SELECT ON public.launch_offers TO authenticated;
GRANT ALL ON public.launch_offers TO service_role;
ALTER TABLE public.launch_offers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own launch offer" ON public.launch_offers FOR SELECT TO authenticated
  USING (user_id = (select auth.uid()));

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
  ELSIF coalesce(NEW.raw_user_meta_data->>'country', 'MZ') = 'MZ' THEN
    INSERT INTO public.launch_offers (user_id, basic_price, advanced_price, created_at, expires_at)
    VALUES (
      NEW.id,
      100 + 5 * floor(random() * 8)::integer,
      200 + 5 * floor(random() * 8)::integer,
      NEW.created_at,
      NEW.created_at + interval '10 hours'
    ) ON CONFLICT (user_id) DO NOTHING;
  END IF;
  RETURN NEW;
END; $$;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
