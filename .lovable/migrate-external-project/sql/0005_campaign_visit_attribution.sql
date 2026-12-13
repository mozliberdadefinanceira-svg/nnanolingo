CREATE TABLE public.campaign_visits (
 token_hash text PRIMARY KEY,
 source text NOT NULL CHECK (source IN ('meta','tiktok','direct')),
 partner_id uuid,
 started_at timestamptz NOT NULL DEFAULT now(),
 last_seen_at timestamptz NOT NULL DEFAULT now(),
 ended_at timestamptz,
 signup_user_id uuid UNIQUE,
 signup_at timestamptz
);
GRANT ALL ON public.campaign_visits TO service_role;
ALTER TABLE public.campaign_visits ENABLE ROW LEVEL SECURITY;
CREATE INDEX campaign_visits_started_idx ON public.campaign_visits(started_at);
CREATE INDEX campaign_visits_partner_started_idx ON public.campaign_visits(partner_id, started_at);

CREATE FUNCTION public.record_campaign_visit(_token uuid, _source text DEFAULT 'direct', _ref text DEFAULT '', _action text DEFAULT 'start') RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE p uuid;
BEGIN
 IF _action NOT IN ('start','pulse','leave') OR _source NOT IN ('meta','tiktok','direct') THEN RAISE EXCEPTION 'Invalid visit'; END IF;
 IF _action = 'start' THEN
  SELECT id INTO p FROM public.profiles WHERE referral_code = upper(left(_ref,16)) AND NOT public.has_role(id,'admin') LIMIT 1;
  INSERT INTO public.campaign_visits(token_hash,source,partner_id) VALUES(md5(_token::text),_source,p) ON CONFLICT DO NOTHING;
 END IF;
 UPDATE public.campaign_visits SET last_seen_at=now(), ended_at=CASE WHEN _action='leave' THEN now() ELSE NULL END
 WHERE token_hash=md5(_token::text) AND started_at > now()-interval '24 hours'
 AND (_action IN ('start','leave') OR last_seen_at < now()-interval '20 seconds' OR ended_at IS NOT NULL);
END; $$;
REVOKE ALL ON FUNCTION public.record_campaign_visit(uuid,text,text,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.record_campaign_visit(uuid,text,text,text) TO anon,authenticated,service_role;

CREATE FUNCTION public.attach_campaign_signup() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE t text;
BEGIN
 t := NEW.raw_user_meta_data->>'campaign_visit';
 IF t IS NOT NULL AND t ~ '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$' THEN
  UPDATE public.campaign_visits SET signup_user_id=NEW.id,signup_at=now(),ended_at=NULL
  WHERE token_hash=md5(t::uuid::text) AND signup_user_id IS NULL AND last_seen_at > now()-interval '30 minutes';
 END IF;
 RETURN NEW;
END; $$;
REVOKE ALL ON FUNCTION public.attach_campaign_signup() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER campaign_signup AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.attach_campaign_signup();

CREATE FUNCTION public.campaign_report(_day date DEFAULT (now() AT TIME ZONE 'Africa/Maputo')::date, _admin boolean DEFAULT false) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE uid uuid := auth.uid(); result jsonb;
BEGIN
 IF uid IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
 IF _admin AND NOT public.has_role(uid,'admin') THEN RAISE EXCEPTION 'Forbidden'; END IF;
 SELECT coalesce(jsonb_agg(to_jsonb(r)),'[]'::jsonb) INTO result FROM (
 SELECT v.partner_id, CASE WHEN v.partner_id IS NULL THEN 'Anúncios próprios' ELSE coalesce(p.name,'Parceiro') END AS partner_name,
 p.referral_code AS partner_code, v.source,
 count(*)::integer AS visits,
 count(*) FILTER (WHERE signup_user_id IS NOT NULL)::integer AS signups,
 count(*) FILTER (WHERE signup_user_id IS NULL AND (ended_at IS NOT NULL OR last_seen_at < now()-interval '30 minutes'))::integer AS exits,
 count(*) FILTER (WHERE signup_user_id IS NULL AND ended_at IS NULL AND last_seen_at >= now()-interval '30 minutes')::integer AS pending
 FROM public.campaign_visits v LEFT JOIN public.profiles p ON p.id=v.partner_id
 WHERE v.started_at >= (_day::timestamp AT TIME ZONE 'Africa/Maputo') AND v.started_at < ((_day+1)::timestamp AT TIME ZONE 'Africa/Maputo') AND (_admin OR v.partner_id=uid)
 GROUP BY v.partner_id,p.name,p.referral_code,v.source ORDER BY v.partner_id NULLS FIRST,v.source
 ) r;
 RETURN result;
END; $$;
REVOKE ALL ON FUNCTION public.campaign_report(date,boolean) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.campaign_report(date,boolean) TO authenticated,service_role;