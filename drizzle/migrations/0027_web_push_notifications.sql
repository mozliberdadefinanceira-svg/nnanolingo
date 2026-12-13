CREATE TABLE public.push_subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  endpoint text NOT NULL UNIQUE,
  p256dh text NOT NULL,
  auth text NOT NULL,
  user_agent text,
  created_at timestamptz NOT NULL DEFAULT now(),
  last_success_at timestamptz,
  failed_count integer NOT NULL DEFAULT 0 CHECK (failed_count >= 0)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.push_subscriptions TO authenticated;
GRANT ALL ON public.push_subscriptions TO service_role;
ALTER TABLE public.push_subscriptions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owner reads push devices" ON public.push_subscriptions FOR SELECT TO authenticated USING (user_id=(select auth.uid()));
CREATE POLICY "Owner adds push devices" ON public.push_subscriptions FOR INSERT TO authenticated WITH CHECK (user_id=(select auth.uid()));
CREATE POLICY "Owner updates push devices" ON public.push_subscriptions FOR UPDATE TO authenticated USING (user_id=(select auth.uid())) WITH CHECK (user_id=(select auth.uid()));
CREATE POLICY "Owner removes push devices" ON public.push_subscriptions FOR DELETE TO authenticated USING (user_id=(select auth.uid()));
CREATE INDEX push_subscriptions_user_idx ON public.push_subscriptions(user_id);

CREATE TABLE public.notification_preferences (
  user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  study_reminders boolean NOT NULL DEFAULT true,
  sales boolean NOT NULL DEFAULT true,
  account boolean NOT NULL DEFAULT true,
  preferred_hour integer NOT NULL DEFAULT 18 CHECK (preferred_hour BETWEEN 7 AND 21),
  timezone text NOT NULL DEFAULT 'Africa/Maputo',
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.notification_preferences TO authenticated;
GRANT ALL ON public.notification_preferences TO service_role;
ALTER TABLE public.notification_preferences ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owner reads notification preferences" ON public.notification_preferences FOR SELECT TO authenticated USING (user_id=(select auth.uid()));
CREATE POLICY "Owner creates notification preferences" ON public.notification_preferences FOR INSERT TO authenticated WITH CHECK (user_id=(select auth.uid()));
CREATE POLICY "Owner updates notification preferences" ON public.notification_preferences FOR UPDATE TO authenticated USING (user_id=(select auth.uid())) WITH CHECK (user_id=(select auth.uid()));

CREATE TABLE public.notification_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  kind text NOT NULL,
  category text NOT NULL CHECK (category IN ('study','sales','account')),
  dedupe_key text NOT NULL,
  title text NOT NULL,
  body text NOT NULL,
  url text NOT NULL,
  sent_at timestamptz NOT NULL DEFAULT now(),
  clicked_at timestamptz,
  local_day date,
  UNIQUE (user_id,dedupe_key)
);
GRANT SELECT ON public.notification_log TO authenticated;
GRANT ALL ON public.notification_log TO service_role;
ALTER TABLE public.notification_log ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owner reads notification history" ON public.notification_log FOR SELECT TO authenticated USING (user_id=(select auth.uid()));
CREATE INDEX notification_log_user_sent_idx ON public.notification_log(user_id,sent_at DESC);
CREATE INDEX notification_log_kind_stats_idx ON public.notification_log(kind,clicked_at);
CREATE UNIQUE INDEX notification_one_study_or_sale_per_day ON public.notification_log(user_id,local_day) WHERE local_day IS NOT NULL AND category IN ('study','sales');

CREATE TABLE public.notification_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  kind text NOT NULL,
  data jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id,kind)
);
GRANT ALL ON public.notification_events TO service_role;
ALTER TABLE public.notification_events ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.create_notification_preferences() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
  INSERT INTO public.notification_preferences(user_id,timezone)
  VALUES(NEW.id,CASE NEW.country WHEN 'BR' THEN 'America/Sao_Paulo' ELSE 'Africa/Maputo' END)
  ON CONFLICT(user_id) DO NOTHING;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.create_notification_preferences() FROM public,anon,authenticated;
CREATE TRIGGER create_notification_preferences AFTER INSERT ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.create_notification_preferences();
INSERT INTO public.notification_preferences(user_id,timezone)
SELECT id,CASE country WHEN 'BR' THEN 'America/Sao_Paulo' ELSE 'Africa/Maputo' END FROM public.profiles
ON CONFLICT(user_id) DO NOTHING;

CREATE OR REPLACE FUNCTION public.record_payment_checkout(_plan text) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Authentication required' USING ERRCODE='42501'; END IF;
  IF _plan NOT IN ('basic','advanced') THEN RAISE EXCEPTION 'Invalid plan'; END IF;
  INSERT INTO public.notification_events(user_id,kind,data,created_at)
  VALUES(auth.uid(),'payment_checkout',jsonb_build_object('plan',_plan),now())
  ON CONFLICT(user_id,kind) DO UPDATE SET data=EXCLUDED.data,created_at=EXCLUDED.created_at;
END $$;
REVOKE ALL ON FUNCTION public.record_payment_checkout(text) FROM public,anon;
GRANT EXECUTE ON FUNCTION public.record_payment_checkout(text) TO authenticated,service_role;

CREATE OR REPLACE FUNCTION public.admin_notification_stats() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Administrator required' USING ERRCODE='42501'; END IF;
  RETURN coalesce((SELECT jsonb_agg(jsonb_build_object('kind',kind,'sent',sent,'clicked',clicked) ORDER BY kind) FROM (
    SELECT kind,count(*)::integer AS sent,count(clicked_at)::integer AS clicked
    FROM public.notification_log GROUP BY kind
  ) stats),'[]'::jsonb);
END $$;
REVOKE ALL ON FUNCTION public.admin_notification_stats() FROM public,anon;
GRANT EXECUTE ON FUNCTION public.admin_notification_stats() TO authenticated,service_role;
