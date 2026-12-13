GRANT UPDATE ON public.lilas_settings TO authenticated;
CREATE POLICY "Admin updates Lilas prices" ON public.lilas_settings FOR UPDATE TO authenticated
USING ((select public.has_role((select auth.uid()), 'admin')))
WITH CHECK ((select public.has_role((select auth.uid()), 'admin')) AND updated_by = (select auth.uid()));