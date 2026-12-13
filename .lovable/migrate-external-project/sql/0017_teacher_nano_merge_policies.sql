drop policy "Owners manage their own teacher nano threads" on public.teacher_nano_threads;
drop policy "Admins read teacher nano threads" on public.teacher_nano_threads;
drop policy "Owners manage their own teacher nano messages" on public.teacher_nano_messages;
drop policy "Admins read teacher nano messages" on public.teacher_nano_messages;
drop policy "Owners manage their own teacher nano memory" on public.teacher_nano_memory;
drop policy "Admins read teacher nano memory" on public.teacher_nano_memory;

create policy "teacher nano threads select" on public.teacher_nano_threads for select to authenticated
using ((select auth.uid()) = user_id or (select public.has_role((select auth.uid()), 'admin')));
create policy "teacher nano threads insert" on public.teacher_nano_threads for insert to authenticated
with check ((select auth.uid()) = user_id);
create policy "teacher nano threads update" on public.teacher_nano_threads for update to authenticated
using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "teacher nano threads delete" on public.teacher_nano_threads for delete to authenticated
using ((select auth.uid()) = user_id);

create policy "teacher nano messages select" on public.teacher_nano_messages for select to authenticated
using ((select auth.uid()) = user_id or (select public.has_role((select auth.uid()), 'admin')));
create policy "teacher nano messages insert" on public.teacher_nano_messages for insert to authenticated
with check ((select auth.uid()) = user_id);
create policy "teacher nano messages update" on public.teacher_nano_messages for update to authenticated
using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "teacher nano messages delete" on public.teacher_nano_messages for delete to authenticated
using ((select auth.uid()) = user_id);

create policy "teacher nano memory select" on public.teacher_nano_memory for select to authenticated
using ((select auth.uid()) = user_id or (select public.has_role((select auth.uid()), 'admin')));
create policy "teacher nano memory insert" on public.teacher_nano_memory for insert to authenticated
with check ((select auth.uid()) = user_id);
create policy "teacher nano memory update" on public.teacher_nano_memory for update to authenticated
using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "teacher nano memory delete" on public.teacher_nano_memory for delete to authenticated
using ((select auth.uid()) = user_id);