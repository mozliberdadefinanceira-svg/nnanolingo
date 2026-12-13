ALTER TABLE public.payment_requests ADD COLUMN receipt_hash text;
CREATE UNIQUE INDEX payment_unique_active_receipt_hash ON public.payment_requests(receipt_hash) WHERE receipt_hash IS NOT NULL AND (status='approved' OR (status='pending' AND ai_approved_at IS NOT NULL));
CREATE UNIQUE INDEX payment_unique_active_reference ON public.payment_requests(country,method,lower(btrim(reference))) WHERE btrim(reference)<>'' AND (status='approved' OR (status='pending' AND ai_approved_at IS NOT NULL));
CREATE OR REPLACE FUNCTION public.record_receipt_verdict(_id uuid,_approved boolean,_note text,_hash text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
 IF _hash !~ '^[a-f0-9]{64}$' THEN RAISE EXCEPTION 'Invalid receipt hash'; END IF;
 PERFORM set_config('nanolingo.ai_review','on',true);
 UPDATE payment_requests SET ai_approved_at=CASE WHEN _approved THEN now() ELSE NULL END,ai_note=left(coalesce(_note,''),500),receipt_hash=_hash WHERE id=_id AND status='pending';
 PERFORM set_config('nanolingo.ai_review','off',true);
END $$;
REVOKE EXECUTE ON FUNCTION public.record_receipt_verdict(uuid,boolean,text,text) FROM public,anon,authenticated; GRANT EXECUTE ON FUNCTION public.record_receipt_verdict(uuid,boolean,text,text) TO service_role;
DO $$ DECLARE d text; BEGIN
 SELECT pg_get_functiondef('public.validate_payment_request()'::regprocedure) INTO d;
 d:=replace(d,'NEW.ai_note<>'''' THEN','NEW.ai_note<>'''' OR NEW.receipt_hash IS NOT NULL THEN');
 d:=replace(d,'NEW.ai_approved_at,NEW.ai_note) IS DISTINCT FROM','NEW.ai_approved_at,NEW.ai_note,NEW.receipt_hash) IS DISTINCT FROM');
 d:=replace(d,'OLD.ai_approved_at,OLD.ai_note) THEN','OLD.ai_approved_at,OLD.ai_note,OLD.receipt_hash) THEN'); EXECUTE d;
 SELECT pg_get_functiondef('public.my_partner_overview()'::regprocedure) INTO d;
 d:=replace(d,'''availableAt'',c.available_at','''availableAt'',CASE WHEN c.status=''pending'' THEN NULL ELSE c.available_at END,''status'',c.status'); EXECUTE d;
 SELECT pg_get_functiondef('public.admin_partner_finance()'::regprocedure) INTO d;
 d:=replace(d,'FROM partner_commissions WHERE currency=c','FROM partner_commissions WHERE status=''available'' AND currency=c');
 d:=replace(d,'WHERE c.partner_id=p.id AND currency=', 'WHERE c.status<>''removed'' AND c.partner_id=p.id AND currency='); EXECUTE d;
END $$;