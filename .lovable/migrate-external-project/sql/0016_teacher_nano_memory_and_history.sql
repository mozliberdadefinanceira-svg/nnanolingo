create table public.teacher_nano_threads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  kind text not null check (kind in ('learn', 'chat')),
  mode text not null default 'economy' check (mode in ('premium', 'economy')),
  title text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index teacher_nano_threads_user_idx on public.teacher_nano_threads (user_id, updated_at desc);

create table public.teacher_nano_messages (
  id uuid primary key default gen_random_uuid(),
  thread_id uuid not null references public.teacher_nano_threads (id) on delete cascade,
  user_id uuid not null,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  created_at timestamptz not null default now()
);

create index teacher_nano_messages_thread_idx on public.teacher_nano_messages (thread_id, created_at);
create index teacher_nano_messages_user_idx on public.teacher_nano_messages (user_id, created_at desc);

create table public.teacher_nano_memory (
  user_id uuid primary key,
  name text,
  dream text,
  interests jsonb not null default '[]'::jsonb,
  repeated_errors jsonb not null default '[]'::jsonb,
  last_summary text,
  english_level text,
  updated_at timestamptz not null default now()
);

grant select, insert, update, delete on public.teacher_nano_threads to authenticated;
grant all on public.teacher_nano_threads to service_role;

grant select, insert, update, delete on public.teacher_nano_messages to authenticated;
grant all on public.teacher_nano_messages to service_role;

grant select, insert, update on public.teacher_nano_memory to authenticated;
grant all on public.teacher_nano_memory to service_role;

alter table public.teacher_nano_threads enable row level security;
alter table public.teacher_nano_messages enable row level security;
alter table public.teacher_nano_memory enable row level security;

create policy "Owners manage their own teacher nano threads"
on public.teacher_nano_threads for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Owners manage their own teacher nano messages"
on public.teacher_nano_messages for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Owners manage their own teacher nano memory"
on public.teacher_nano_memory for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Admins read teacher nano threads"
on public.teacher_nano_threads for select to authenticated
using ((select public.has_role((select auth.uid()), 'admin')));

create policy "Admins read teacher nano messages"
on public.teacher_nano_messages for select to authenticated
using ((select public.has_role((select auth.uid()), 'admin')));

create policy "Admins read teacher nano memory"
on public.teacher_nano_memory for select to authenticated
using ((select public.has_role((select auth.uid()), 'admin')));