ALTER TABLE public.launch_offers ADD COLUMN premium_price integer NOT NULL DEFAULT 497 CHECK (premium_price = 497);
ALTER TABLE public.student_access DROP CONSTRAINT student_access_plan_check;
ALTER TABLE public.student_access ADD CONSTRAINT student_access_plan_check CHECK (plan = ANY (ARRAY['free'::text,'basic'::text,'advanced'::text,'premium'::text]));
ALTER TABLE public.payment_requests DROP CONSTRAINT payment_requests_plan_check;
ALTER TABLE public.payment_requests ADD CONSTRAINT payment_requests_plan_check CHECK (plan = ANY (ARRAY['basic'::text,'advanced'::text,'premium'::text]));

CREATE OR REPLACE FUNCTION public.admin_assign_paid_plan(_user uuid, _plan text, _key uuid)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$ DECLARE c text; pid uuid; BEGIN
 IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Administrator required' USING ERRCODE='42501'; END IF;
 IF _plan NOT IN ('basic','advanced','premium') OR _key IS NULL THEN RAISE EXCEPTION 'Invalid plan'; END IF;
 SELECT CASE country WHEN 'BR' THEN 'BR' ELSE 'MZ' END INTO c FROM public.profiles WHERE id=_user FOR UPDATE; IF NOT FOUND THEN RAISE EXCEPTION 'Student not found'; END IF;
 SELECT r.id INTO pid FROM public.payment_requests r JOIN public.plan_entitlements e ON e.payment_request_id=r.id WHERE r.user_id=_user AND r.plan=_plan AND r.is_manual AND public.money(r.amount)=0 AND r.status='approved' AND e.revoked_at IS NULL AND e.expires_at>now() ORDER BY e.expires_at DESC LIMIT 1; IF FOUND THEN
 INSERT INTO public.student_access(user_id,plan,full_access,changed_by,updated_at,plan_expires_at,payment_source_id)
 SELECT _user,e.plan,true,auth.uid(),now(),e.expires_at,e.payment_request_id FROM public.plan_entitlements e WHERE e.payment_request_id=pid
 ON CONFLICT(user_id) DO UPDATE SET plan=EXCLUDED.plan,full_access=true,changed_by=EXCLUDED.changed_by,updated_at=now(),plan_expires_at=EXCLUDED.plan_expires_at,payment_source_id=EXCLUDED.payment_source_id;
 RETURN pid;
 END IF;
 SELECT id INTO pid FROM public.payment_requests WHERE id=_key AND user_id=_user AND plan=_plan AND is_manual; IF FOUND THEN RETURN pid; END IF;
 PERFORM set_config('nanolingo.manual_payment','on',true); PERFORM set_config('nanolingo.plan_assignment','on',true);
 INSERT INTO public.payment_requests(id,user_id,plan,country,method,reference,amount,is_manual,commission_enabled,status,reviewed_by,reviewed_at) VALUES(_key,_user,_plan,c,'bank','Plano atribuído pelo administrador '||_key::text,'0',true,false,'approved',auth.uid(),now()) RETURNING id INTO pid;
 PERFORM set_config('nanolingo.manual_payment','off',true); PERFORM set_config('nanolingo.plan_assignment','off',true); RETURN pid; END $function$;

CREATE OR REPLACE FUNCTION public.admin_manual_payment(_user uuid, _plan text, _amount numeric, _commission boolean, _key uuid)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$ DECLARE c text; pid uuid; BEGIN
 IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Administrator required' USING ERRCODE='42501'; END IF;
 IF _plan NOT IN ('basic','advanced','premium') OR _amount IS NULL OR _amount<=0 OR _amount<>round(_amount,2) OR _amount>99999999 OR _key IS NULL OR _commission IS NULL THEN RAISE EXCEPTION 'Invalid payment'; END IF;
 SELECT CASE country WHEN 'BR' THEN 'BR' ELSE 'MZ' END INTO c FROM profiles WHERE id=_user FOR UPDATE; IF NOT FOUND THEN RAISE EXCEPTION 'Student not found'; END IF;
 SELECT id INTO pid FROM payment_requests WHERE id=_key AND user_id=_user AND is_manual AND plan=_plan AND public.money(amount)=_amount AND commission_enabled=_commission; IF FOUND THEN RETURN pid; END IF;
 PERFORM set_config('nanolingo.manual_payment','on',true);
 INSERT INTO payment_requests(id,user_id,plan,country,method,reference,amount,is_manual,commission_enabled,status,reviewed_by,reviewed_at) VALUES(_key,_user,_plan,c,'bank','Manual '||_key::text,_amount::text,true,_commission,'approved',auth.uid(),now()) RETURNING id INTO pid;
 PERFORM set_config('nanolingo.manual_payment','off',true); RETURN pid;
END $function$;

CREATE OR REPLACE FUNCTION public.admin_partner_network()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'Not allowed'; END IF;
  RETURN COALESCE((
    SELECT jsonb_agg(jsonb_build_object('id', p.id, 'name', p.name, 'country', p.country, 'invited', inv.list) ORDER BY jsonb_array_length(inv.list) DESC)
    FROM public.profiles p
    JOIN LATERAL (
      SELECT jsonb_agg(jsonb_build_object(
        'name', c.name, 'country', c.country, 'joinedAt', r.created_at,
        'plan', COALESCE(CASE WHEN sa.plan IN ('basic','advanced','premium') AND (sa.plan_expires_at IS NULL OR sa.plan_expires_at > now()) THEN sa.plan END, 'free'),
        'sub', COALESCE((SELECT jsonb_agg(jsonb_build_object('name', c2.name, 'joinedAt', r2.created_at) ORDER BY r2.created_at DESC)
                FROM public.referrals r2 JOIN public.profiles c2 ON c2.id = r2.referred_id WHERE r2.referrer_id = c.id), '[]'::jsonb)
      ) ORDER BY r.created_at DESC) AS list
      FROM public.referrals r JOIN public.profiles c ON c.id = r.referred_id
      LEFT JOIN public.student_access sa ON sa.user_id = c.id
      WHERE r.referrer_id = p.id
    ) inv ON inv.list IS NOT NULL
  ), '[]'::jsonb);
END $function$;

CREATE OR REPLACE FUNCTION public.apply_plan_payment()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$ DECLARE e public.plan_entitlements; previous public.plan_entitlements; inviter uuid; credits integer; term integer; until_at timestamptz; removed integer; BEGIN
 IF NEW.status='rejected' THEN
  SELECT * INTO e FROM public.plan_entitlements WHERE payment_request_id=NEW.id AND revoked_at IS NULL FOR UPDATE;
  IF FOUND THEN
   INSERT INTO public.lilas_wallets(user_id) VALUES(NEW.user_id) ON CONFLICT DO NOTHING;
   PERFORM 1 FROM public.lilas_wallets WHERE user_id=NEW.user_id FOR UPDATE;
   SELECT least(balance,e.lilas_remaining) INTO removed FROM public.lilas_wallets WHERE user_id=NEW.user_id;
   UPDATE public.plan_entitlements SET revoked_at=now(),lilas_remaining=0 WHERE payment_request_id=NEW.id;
   UPDATE public.lilas_wallets SET balance=balance-removed,updated_at=now() WHERE user_id=NEW.user_id;
   IF removed>0 THEN INSERT INTO public.lilas_transactions(user_id,delta,kind,reason,reference_id,actor_id) VALUES(NEW.user_id,-removed,'admin','Lilas restantes do plano retiradas: '||NEW.rejection_reason,NULL,auth.uid()); END IF;
   SELECT * INTO previous FROM public.plan_entitlements WHERE user_id=NEW.user_id AND revoked_at IS NULL AND expires_at>now() ORDER BY expires_at DESC LIMIT 1;
   UPDATE public.student_access SET plan=coalesce(previous.plan,'free'),full_access=previous.plan IS NOT NULL,plan_expires_at=previous.expires_at,payment_source_id=previous.payment_request_id,changed_by=auth.uid(),updated_at=now() WHERE user_id=NEW.user_id AND payment_source_id=NEW.id;
  END IF;
  UPDATE public.partner_commissions SET status='removed' WHERE payment_request_id=NEW.id AND status='pending';
  INSERT INTO public.lilas_notifications(user_id,message) VALUES(NEW.user_id,'O pagamento do Plano '||CASE NEW.plan WHEN 'premium' THEN 'Prémio' WHEN 'advanced' THEN 'Avançado' ELSE 'Básico' END||' foi recusado. O acesso deste pagamento foi revogado e as Lilas restantes deste plano foram retiradas. Motivo: '||NEW.rejection_reason);
  SELECT referrer_id INTO inviter FROM public.referrals WHERE referred_id=NEW.user_id;
  IF inviter IS NOT NULL THEN INSERT INTO public.lilas_notifications(user_id,message) VALUES(inviter,'A comissão pendente do aluno que convidaste foi retirada porque o pagamento foi recusado. Motivo: '||NEW.rejection_reason); END IF; RETURN NEW;
 END IF;
 IF NEW.status<>'approved' AND NEW.ai_approved_at IS NULL THEN RETURN NEW; END IF;
 PERFORM 1 FROM public.profiles WHERE id=NEW.user_id FOR UPDATE;
 SELECT * INTO e FROM public.plan_entitlements WHERE payment_request_id=NEW.id;
 IF NOT FOUND THEN
  term:=CASE NEW.plan WHEN 'premium' THEN 12 WHEN 'advanced' THEN 6 ELSE 3 END; credits:=CASE NEW.plan WHEN 'premium' THEN 80 WHEN 'advanced' THEN 30 ELSE 10 END;
  SELECT greatest(now(),coalesce(plan_expires_at,now())) INTO until_at FROM public.student_access WHERE user_id=NEW.user_id; until_at:=coalesce(until_at,now())+make_interval(months=>term);
  INSERT INTO public.plan_entitlements(payment_request_id,user_id,plan,paid_amount,months,lilas_granted,lilas_remaining,expires_at) VALUES(NEW.id,NEW.user_id,NEW.plan,NEW.amount,term,credits,credits,until_at);
  INSERT INTO public.student_access(user_id,plan,full_access,changed_by,updated_at,plan_expires_at,payment_source_id) VALUES(NEW.user_id,NEW.plan,true,auth.uid(),now(),until_at,NEW.id) ON CONFLICT(user_id) DO UPDATE SET plan=EXCLUDED.plan,full_access=true,plan_expires_at=EXCLUDED.plan_expires_at,payment_source_id=NEW.id,changed_by=EXCLUDED.changed_by,updated_at=now();
  INSERT INTO public.lilas_wallets(user_id,balance) VALUES(NEW.user_id,credits) ON CONFLICT(user_id) DO UPDATE SET balance=lilas_wallets.balance+credits,updated_at=now();
  INSERT INTO public.lilas_transactions(user_id,delta,kind,reason,reference_id,actor_id) VALUES(NEW.user_id,credits,'admin','Lilas incluídas no Plano '||CASE NEW.plan WHEN 'premium' THEN 'Prémio' WHEN 'advanced' THEN 'Avançado' ELSE 'Básico' END,NEW.id,auth.uid());
  INSERT INTO public.lilas_notifications(user_id,message) VALUES(NEW.user_id,'Plano ativado: todas as classes por '||term||' meses e '||credits||' Lilas para o Teacher Nano. O teu preço fica garantido até ao fim do prazo.');
 END IF;
 SELECT referrer_id INTO inviter FROM public.referrals WHERE referred_id=NEW.user_id;
 IF inviter IS NOT NULL AND NEW.commission_enabled AND NOT public.has_role(inviter,'admin') THEN
  INSERT INTO public.partner_commissions(partner_id,buyer_id,payment_request_id,plan,currency,amount,available_at,status) VALUES(inviter,NEW.user_id,NEW.id,NEW.plan,CASE NEW.country WHEN 'BR' THEN 'BRL' ELSE 'MZN' END,CASE WHEN NEW.is_manual THEN round(public.money(NEW.amount)/2,2) WHEN NEW.country='BR' THEN CASE NEW.plan WHEN 'premium' THEN 29.95 WHEN 'advanced' THEN 16.90 ELSE 10 END ELSE CASE NEW.plan WHEN 'premium' THEN 275 WHEN 'advanced' THEN 165 ELSE 100 END END,CASE NEW.status WHEN 'approved' THEN now() ELSE 'infinity'::timestamptz END,CASE NEW.status WHEN 'approved' THEN 'available' ELSE 'pending' END) ON CONFLICT(payment_request_id) DO NOTHING;
 END IF;
 IF NEW.status='approved' THEN UPDATE public.partner_commissions SET status='available',available_at=now() WHERE payment_request_id=NEW.id AND status='pending'; END IF; RETURN NEW;
END $function$;

CREATE OR REPLACE FUNCTION public.area_notify_event()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  who text;
  plan_name text;
BEGIN
  BEGIN
    IF TG_TABLE_NAME = 'profiles' THEN
      IF NEW.created_at > now() - interval '15 minutes' THEN
        PERFORM public.notify_admins('signup', 'Nova conta criada',
          COALESCE(NULLIF(btrim(NEW.name), ''), 'Um aluno') || ' (' || NEW.country || ') acabou de criar conta no NanoLingo.',
          '/administracao', 'signup:' || NEW.id);
      END IF;
    ELSIF TG_TABLE_NAME = 'referrals' THEN
      IF NEW.created_at > now() - interval '15 minutes' THEN
        PERFORM public.notify_partner(NEW.referrer_id, 'referral_joined', 'Novo convidado',
          public.area_person_name(NEW.referred_id) || ' criou conta com o teu convite.', '/convidar', 'referral:' || NEW.referred_id, false);
      END IF;
    ELSIF TG_TABLE_NAME = 'payment_requests' THEN
      IF NOT NEW.is_manual AND NEW.created_at > now() - interval '15 minutes' THEN
        plan_name := CASE WHEN NEW.plan = 'premium' THEN 'Plano Prémio' WHEN NEW.plan = 'advanced' THEN 'Plano Avançado' ELSE 'Plano Básico' END;
        PERFORM public.notify_admins('receipt', 'Comprovativo enviado',
          public.area_person_name(NEW.user_id) || ' enviou um comprovativo do ' || plan_name || ' (' || NEW.amount || '). Está à espera da sua aprovação — por favor verifique a prova.',
          '/administracao/solicitacoes', 'receipt:' || NEW.id);
      END IF;
    ELSIF TG_TABLE_NAME = 'lilas_purchase_requests' THEN
      IF NEW.created_at > now() - interval '15 minutes' THEN
        PERFORM public.notify_admins('receipt_lilas', 'Comprovativo de Lilas enviado',
          public.area_person_name(NEW.user_id) || ' enviou um comprovativo de ' || NEW.lilas || ' Lilas (' || NEW.amount || '). Está à espera da sua aprovação — por favor verifique a prova.',
          '/administracao/lilas', 'receipt_lilas:' || NEW.id);
      END IF;
    ELSIF TG_TABLE_NAME = 'partner_withdrawals' THEN
      IF TG_OP = 'INSERT' THEN
        PERFORM public.notify_admins('withdrawal', 'Pedido de saque',
          public.area_person_name(NEW.partner_id) || ' pediu um saque de ' || NEW.amount || ' ' || NEW.currency || '.',
          '/administracao/parceiros', 'withdrawal:' || NEW.id);
      ELSIF NEW.status IS DISTINCT FROM OLD.status AND NEW.status IN ('paid','rejected') THEN
        PERFORM public.notify_partner(NEW.partner_id, 'withdrawal_' || NEW.status,
          CASE WHEN NEW.status = 'paid' THEN 'Saque pago' ELSE 'Saque rejeitado' END,
          CASE WHEN NEW.status = 'paid' THEN 'O teu saque de ' || NEW.amount || ' ' || NEW.currency || ' foi pago.'
               ELSE 'O teu saque de ' || NEW.amount || ' ' || NEW.currency || ' foi rejeitado' || CASE WHEN btrim(NEW.rejection_reason) <> '' THEN ': ' || NEW.rejection_reason ELSE '.' END END,
          '/parceiros', 'withdrawal:' || NEW.id || ':' || NEW.status, false);
      END IF;
    ELSIF TG_TABLE_NAME = 'partner_commissions' THEN
      IF TG_OP = 'INSERT' OR NEW.status IS DISTINCT FROM OLD.status THEN
        PERFORM public.notify_partner(NEW.partner_id, 'commission_' || NEW.status,
          CASE NEW.status WHEN 'pending' THEN 'Comissão pendente' WHEN 'available' THEN 'Comissão disponível' ELSE 'Comissão removida' END,
          CASE NEW.status WHEN 'pending' THEN 'O teu convidado ' || public.area_person_name(NEW.buyer_id) || ' pagou um plano. A tua comissão de ' || NEW.amount || ' ' || NEW.currency || ' está pendente de confirmação.'
               WHEN 'available' THEN 'A tua comissão de ' || NEW.amount || ' ' || NEW.currency || ' já está disponível para saque.'
               ELSE 'A comissão de ' || NEW.amount || ' ' || NEW.currency || ' foi removida porque o pagamento não foi confirmado.' END,
          '/parceiros', 'commission:' || NEW.id || ':' || NEW.status, NEW.status IN ('pending','available'));
      END IF;
    ELSIF TG_TABLE_NAME = 'level_exam_attempts' THEN
      IF NEW.status = 'graded' AND OLD.status IS DISTINCT FROM 'graded' AND NOT public.has_role(NEW.user_id, 'admin') THEN
        PERFORM public.notify_admins('exam_finished', 'Exame terminado',
          public.area_person_name(NEW.user_id) || ' terminou a parte "' || NEW.part || '" do exame de nível da Classe ' || NEW.level || ' com ' || NEW.score || '%.',
          '/administracao', 'level_exam:' || NEW.id);
      END IF;
    ELSIF TG_TABLE_NAME = 'oral_defense_attempts' THEN
      IF NEW.status IN ('passed','failed') AND OLD.status IS DISTINCT FROM NEW.status AND NOT public.has_role(NEW.user_id, 'admin') THEN
        who := public.area_person_name(NEW.user_id);
        PERFORM public.notify_admins('exam_finished', 'Defesa oral terminada',
          who || ' terminou a defesa oral da Classe ' || NEW.level || ': ' || CASE WHEN NEW.status = 'passed' THEN 'aprovado' ELSE 'não passou' END || ' (' || NEW.correct || ' de ' || NEW.total || ').',
          '/administracao', 'defense:' || NEW.id);
        IF NEW.status = 'passed' THEN
          PERFORM public.notify_admins('level_up', 'Aluno avançou de nível',
            who || ' passou a defesa da Classe ' || NEW.level || ' e avançou para a Classe ' || (NEW.level + 1) || '.',
            '/administracao', 'level_up_defense:' || NEW.user_id || ':' || NEW.level);
        END IF;
      END IF;
    ELSIF TG_TABLE_NAME = 'class_voice_attempts' THEN
      IF NEW.mode = 'exam_voice' AND NEW.status IN ('passed','failed') AND OLD.status IS DISTINCT FROM NEW.status AND NOT public.has_role(NEW.user_id, 'admin') THEN
        PERFORM public.notify_admins('exam_finished', 'Exame de voz terminado',
          public.area_person_name(NEW.user_id) || ' terminou o exame de voz da Classe ' || NEW.class_number || ': ' || CASE WHEN NEW.status = 'passed' THEN 'aprovado' ELSE 'não passou' END || COALESCE(' (' || NEW.score || '%)', '') || '.',
          '/administracao', 'voice_exam:' || NEW.id);
      END IF;
    ELSIF TG_TABLE_NAME = 'placement_interviews' THEN
      IF NEW.status = 'finished' AND OLD.status IS DISTINCT FROM 'finished' AND NEW.start_class IS NOT NULL AND NOT public.has_role(NEW.user_id, 'admin') THEN
        PERFORM public.notify_admins('placement', 'Conversa de nível terminada',
          public.area_person_name(NEW.user_id) || ' terminou a conversa de nível com a professora e começa na Classe ' || NEW.start_class || '.',
          '/administracao', 'placement_interview:' || NEW.id);
      END IF;
    ELSIF TG_TABLE_NAME = 'certificates' THEN
      PERFORM public.notify_admins('certificate', 'Certificado emitido',
        NEW.student_name || ' recebeu o certificado da Classe ' || NEW.level || '.', '/administracao', 'certificate:' || NEW.id);
    END IF;
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'area_notify_event failed on %: %', TG_TABLE_NAME, SQLERRM;
  END;
  RETURN NEW;
END;
$function$;

CREATE OR REPLACE FUNCTION public.claim_launch_offer()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$ DECLARE uid uuid:=auth.uid(); o public.launch_offers; BEGIN
 IF uid IS NULL OR public.has_role(uid,'admin') OR public.my_paid_plan()<>'free' THEN RETURN NULL; END IF;
 SELECT * INTO o FROM public.launch_offers WHERE user_id=uid AND signup_country='MZ';
 IF NOT FOUND OR o.expires_at<=now() THEN RETURN NULL; END IF;
 RETURN jsonb_build_object('basic_price',o.basic_price,'advanced_price',o.advanced_price,'premium_price',o.premium_price,'created_at',o.created_at,'expires_at',o.expires_at); END $function$;

CREATE OR REPLACE FUNCTION public.my_paid_plan()
 RETURNS text
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$ SELECT CASE WHEN public.has_role(auth.uid(),'admin') THEN 'advanced' ELSE coalesce((SELECT plan FROM public.student_access WHERE user_id=auth.uid() AND plan IN ('basic','advanced','premium') AND (plan_expires_at IS NULL OR plan_expires_at>now())),'free') END $function$;

CREATE OR REPLACE FUNCTION public.my_partner_overview()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE u uuid := auth.uid(); res jsonb;
BEGIN
  IF u IS NULL THEN RAISE EXCEPTION 'Authentication required' USING ERRCODE='42501'; END IF;
  SELECT jsonb_build_object(
    'code', (SELECT referral_code FROM profiles WHERE id=u),
    'isAdmin', public.has_role(u,'admin'),
    'wallets', jsonb_build_object('MZN', public.partner_wallet(u,'MZN'), 'BRL', public.partner_wallet(u,'BRL')),
    'level1', coalesce((SELECT jsonb_agg(jsonb_build_object('id',p.id,'name',p.name,'joinedAt',r.created_at,'country',p.country,
        'plan', CASE WHEN sa.plan IN ('basic','advanced','premium') AND (sa.plan_expires_at IS NULL OR sa.plan_expires_at > now()) THEN sa.plan ELSE 'free' END,
        'commissions', coalesce((SELECT jsonb_agg(jsonb_build_object('amount',c.amount,'currency',c.currency,'plan',c.plan,'availableAt',CASE WHEN c.status='pending' THEN NULL ELSE c.available_at END,'status',c.status) ORDER BY c.created_at) FROM partner_commissions c WHERE c.partner_id=u AND c.buyer_id=p.id),'[]'::jsonb))
        ORDER BY r.created_at DESC)
      FROM referrals r JOIN profiles p ON p.id=r.referred_id LEFT JOIN student_access sa ON sa.user_id=p.id WHERE r.referrer_id=u),'[]'::jsonb),
    'level2', coalesce((SELECT jsonb_agg(jsonb_build_object('name',p2.name,'joinedAt',r2.created_at,'via',p1.name) ORDER BY r2.created_at DESC)
      FROM referrals r1 JOIN referrals r2 ON r2.referrer_id=r1.referred_id JOIN profiles p2 ON p2.id=r2.referred_id JOIN profiles p1 ON p1.id=r1.referred_id WHERE r1.referrer_id=u),'[]'::jsonb),
    'withdrawals', coalesce((SELECT jsonb_agg(jsonb_build_object('id',w.id,'currency',w.currency,'amount',w.amount,'method',w.method,'status',w.status,'reason',w.rejection_reason,'createdAt',w.created_at) ORDER BY w.created_at DESC) FROM partner_withdrawals w WHERE w.partner_id=u),'[]'::jsonb),
    'payout', coalesce((SELECT jsonb_object_agg(d.currency, jsonb_build_object('holder',d.holder,'method',d.method,'account',d.account,'keyType',d.key_type)) FROM partner_payout_details d WHERE d.user_id=u),'{}'::jsonb)
  ) INTO res;
  RETURN res;
END $function$;

CREATE OR REPLACE FUNCTION public.my_plan_expiry()
 RETURNS timestamp with time zone
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
 SELECT plan_expires_at FROM public.student_access WHERE user_id=auth.uid() AND plan IN ('basic','advanced','premium') AND plan_expires_at > now()
$function$;

CREATE OR REPLACE FUNCTION public.record_payment_checkout(_plan text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Authentication required' USING ERRCODE='42501'; END IF;
  IF _plan NOT IN ('basic','advanced','premium') THEN RAISE EXCEPTION 'Invalid plan'; END IF;
  INSERT INTO public.notification_events(user_id,kind,data,created_at)
  VALUES(auth.uid(),'payment_checkout',jsonb_build_object('plan',_plan),now())
  ON CONFLICT(user_id,kind) DO UPDATE SET data=EXCLUDED.data,created_at=EXCLUDED.created_at;
END $function$;

CREATE OR REPLACE FUNCTION public.sales_plan_prices()
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$ SELECT jsonb_build_object('mz',jsonb_build_object('basic',data->'mz'->>'basic','advanced',data->'mz'->>'advanced','premium',coalesce(nullif(data->'mz'->>'premium',''),'549')),'br',jsonb_build_object('basic',data->'br'->>'basic','advanced',data->'br'->>'advanced','premium',coalesce(nullif(data->'br'->>'premium',''),'59,90'))) FROM public.payment_settings WHERE id=1 $function$;

CREATE OR REPLACE FUNCTION public.validate_payment_request()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$ DECLARE settings jsonb; offer public.launch_offers; BEGIN
 IF TG_OP='UPDATE' AND current_setting('nanolingo.ai_review',true)='on' THEN
  IF OLD.status<>'pending' OR NEW.status<>'pending' OR (NEW.user_id,NEW.plan,NEW.country,NEW.method,NEW.reference,NEW.proof_path,NEW.amount,NEW.created_at,NEW.reviewed_by,NEW.reviewed_at,NEW.is_manual,NEW.commission_enabled) IS DISTINCT FROM (OLD.user_id,OLD.plan,OLD.country,OLD.method,OLD.reference,OLD.proof_path,OLD.amount,OLD.created_at,OLD.reviewed_by,OLD.reviewed_at,OLD.is_manual,OLD.commission_enabled) THEN RAISE EXCEPTION 'Only the AI verdict can change here'; END IF; RETURN NEW;
 END IF;
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Authentication required' USING ERRCODE='42501'; END IF;
 IF TG_OP='INSERT' THEN
  IF NEW.is_manual THEN
   IF current_setting('nanolingo.manual_payment',true) IS DISTINCT FROM 'on' OR NOT public.has_role(auth.uid(),'admin') OR NEW.status<>'approved' OR NEW.plan NOT IN ('basic','advanced','premium') OR NEW.country NOT IN ('MZ','BR') OR (public.money(NEW.amount)<0 OR (public.money(NEW.amount)=0 AND current_setting('nanolingo.plan_assignment',true) IS DISTINCT FROM 'on')) THEN RAISE EXCEPTION 'Invalid manual payment' USING ERRCODE='42501'; END IF; RETURN NEW;
  END IF;
  IF NOT NEW.commission_enabled OR NEW.user_id<>auth.uid() OR NEW.status<>'pending' OR NEW.reviewed_by IS NOT NULL OR NEW.reviewed_at IS NOT NULL OR NEW.rejection_reason<>'' OR NEW.ai_approved_at IS NOT NULL OR NEW.ai_note<>'' OR NEW.receipt_hash IS NOT NULL THEN RAISE EXCEPTION 'Invalid payment request' USING ERRCODE='42501'; END IF;
  PERFORM 1 FROM public.profiles WHERE id=NEW.user_id FOR UPDATE;
  IF NEW.plan NOT IN ('basic','advanced','premium') OR NEW.country NOT IN ('MZ','BR') OR (NEW.country='BR' AND NEW.method<>'pix') OR (NEW.country='MZ' AND NEW.method NOT IN ('mpesa','emola','bank')) OR (btrim(NEW.reference)='' AND NEW.proof_path='') THEN RAISE EXCEPTION 'Payment details required'; END IF;
  IF length(NEW.reference)>200 OR length(NEW.proof_path)>300 THEN RAISE EXCEPTION 'Payment details too long'; END IF;
  IF NEW.proof_path<>'' AND NOT EXISTS(SELECT 1 FROM storage.objects WHERE bucket_id='payment-proofs' AND name=NEW.proof_path AND split_part(name,'/',1)=auth.uid()::text) THEN RAISE EXCEPTION 'Receipt file not found'; END IF;
  SELECT data INTO settings FROM public.payment_settings WHERE id=1;
  SELECT * INTO offer FROM public.launch_offers WHERE user_id=NEW.user_id AND signup_country='MZ' AND expires_at>now();
  IF NEW.country='MZ' AND offer.user_id IS NOT NULL AND public.my_paid_plan()='free' THEN NEW.amount:=CASE WHEN NEW.plan='basic' THEN offer.basic_price WHEN NEW.plan='premium' THEN offer.premium_price ELSE offer.advanced_price END::text;
  ELSE NEW.amount:=coalesce(settings->CASE WHEN NEW.country='BR' THEN 'br' ELSE 'mz' END->>NEW.plan,''); END IF;
  IF NEW.plan='premium' AND public.money(NEW.amount)=0 THEN NEW.amount:=CASE WHEN NEW.country='BR' THEN '59,90' ELSE '549' END; END IF;
  IF (public.money(NEW.amount)<0 OR (public.money(NEW.amount)=0 AND current_setting('nanolingo.plan_assignment',true) IS DISTINCT FROM 'on')) THEN RAISE EXCEPTION 'Plan price not configured'; END IF; RETURN NEW;
 END IF;
 IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Administrator required' USING ERRCODE='42501'; END IF;
 IF OLD.status<>'pending' OR NEW.status NOT IN ('approved','rejected') THEN RAISE EXCEPTION 'Payment already reviewed'; END IF;
 IF (NEW.user_id,NEW.plan,NEW.country,NEW.method,NEW.reference,NEW.proof_path,NEW.amount,NEW.created_at,NEW.is_manual,NEW.commission_enabled,NEW.ai_approved_at,NEW.ai_note,NEW.receipt_hash) IS DISTINCT FROM (OLD.user_id,OLD.plan,OLD.country,OLD.method,OLD.reference,OLD.proof_path,OLD.amount,OLD.created_at,OLD.is_manual,OLD.commission_enabled,OLD.ai_approved_at,OLD.ai_note,OLD.receipt_hash) THEN RAISE EXCEPTION 'Payment details cannot be changed'; END IF;
 IF NEW.status='rejected' AND (length(btrim(NEW.rejection_reason))<3 OR length(btrim(NEW.rejection_reason))>1000) THEN RAISE EXCEPTION 'Rejection reason required'; END IF;
 NEW.rejection_reason:=CASE WHEN NEW.status='rejected' THEN btrim(NEW.rejection_reason) ELSE '' END; NEW.reviewed_by:=auth.uid(); NEW.reviewed_at:=now(); RETURN NEW;
END $function$;
