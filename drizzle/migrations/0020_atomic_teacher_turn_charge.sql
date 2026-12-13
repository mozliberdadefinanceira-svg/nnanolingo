CREATE OR REPLACE FUNCTION public.complete_teacher_turn(_thread_id uuid, _user_text text, _reply text, _mode text, _seconds numeric, _reference uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _result jsonb;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Authentication required' USING ERRCODE='42501'; END IF;
  IF NOT EXISTS(SELECT 1 FROM public.teacher_nano_threads WHERE id=_thread_id AND user_id=auth.uid()) THEN RAISE EXCEPTION 'Conversation not found' USING ERRCODE='42501'; END IF;
  IF length(btrim(_user_text))=0 OR length(btrim(_reply))=0 OR length(_user_text)>4000 OR length(_reply)>12000 THEN RAISE EXCEPTION 'Invalid teacher turn'; END IF;
  _result := public.consume_teacher_lilas(_mode,_seconds,_reference);
  INSERT INTO public.teacher_nano_messages(user_id,thread_id,role,content) VALUES
    (auth.uid(),_thread_id,'user',_user_text),
    (auth.uid(),_thread_id,'assistant',_reply);
  UPDATE public.teacher_nano_threads SET updated_at=now() WHERE id=_thread_id;
  RETURN _result;
END; $$;
REVOKE ALL ON FUNCTION public.complete_teacher_turn(uuid,text,text,text,numeric,uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.complete_teacher_turn(uuid,text,text,text,numeric,uuid) TO authenticated, service_role;