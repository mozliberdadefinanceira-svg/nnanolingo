CREATE OR REPLACE FUNCTION public.mark_area_notifications_seen(_area text, _through timestamptz)
RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path=public AS $$
 UPDATE public.area_notifications SET read_at=now() WHERE user_id=auth.uid() AND area=_area AND read_at IS NULL AND created_at<=least(_through,now());
$$;
REVOKE EXECUTE ON FUNCTION public.mark_area_notifications_seen(text,timestamptz) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.mark_area_notifications_seen(text,timestamptz) TO authenticated;