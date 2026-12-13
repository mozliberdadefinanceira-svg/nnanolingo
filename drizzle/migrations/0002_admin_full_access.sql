INSERT INTO public.user_roles (user_id, role)
SELECT id, 'admin'::public.app_role FROM auth.users WHERE lower(email) = 'mozliberdadefinanceira@gmail.com'
ON CONFLICT DO NOTHING;

CREATE OR REPLACE FUNCTION public.my_paid_plan()
 RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
 SELECT CASE
 WHEN public.has_role(auth.uid(), 'admin'::public.app_role) THEN 'advanced'
 WHEN EXISTS(SELECT 1 FROM public.student_access WHERE user_id=auth.uid() AND plan='advanced' AND (plan_expires_at IS NULL OR plan_expires_at > now())) OR EXISTS(SELECT 1 FROM public.payment_requests WHERE user_id=auth.uid() AND status='pending' AND ai_approved_at IS NOT NULL AND plan='advanced') THEN 'advanced'
 WHEN EXISTS(SELECT 1 FROM public.student_access WHERE user_id=auth.uid() AND plan='basic' AND (plan_expires_at IS NULL OR plan_expires_at > now())) OR EXISTS(SELECT 1 FROM public.payment_requests WHERE user_id=auth.uid() AND status='pending' AND ai_approved_at IS NOT NULL AND plan='basic') THEN 'basic'
 ELSE 'free' END
$function$;

CREATE OR REPLACE FUNCTION public.my_plan()
 RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
 SELECT CASE
 WHEN public.has_role(auth.uid(), 'admin'::public.app_role) THEN 'advanced'
 WHEN EXISTS(SELECT 1 FROM public.student_access WHERE user_id=auth.uid() AND temporary_expires_at>now()) THEN 'advanced'
 WHEN EXISTS(SELECT 1 FROM public.student_access WHERE user_id=auth.uid() AND plan='advanced' AND (plan_expires_at IS NULL OR plan_expires_at > now())) OR EXISTS(SELECT 1 FROM public.payment_requests WHERE user_id=auth.uid() AND status='pending' AND ai_approved_at IS NOT NULL AND plan='advanced') THEN 'advanced'
 WHEN EXISTS(SELECT 1 FROM public.student_access WHERE user_id=auth.uid() AND plan='basic' AND (plan_expires_at IS NULL OR plan_expires_at > now())) OR EXISTS(SELECT 1 FROM public.payment_requests WHERE user_id=auth.uid() AND status='pending' AND ai_approved_at IS NOT NULL AND plan='basic') THEN 'basic'
 ELSE 'free' END
$function$;