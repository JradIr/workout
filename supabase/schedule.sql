-- Weekly schedule + skip-logging completions.
-- Run this in the Supabase SQL editor if your project already has the base tables.

create table if not exists public.routine_days (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  weekday smallint not null check (weekday between 0 and 6),
  kind text not null default 'workout' check (kind in ('workout', 'rest')),
  title text not null,
  template_name text,
  unique (user_id, weekday)
);

create table if not exists public.day_completions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  day date not null,
  title text not null,
  unique (user_id, day)
);

create index if not exists routine_days_user_idx on public.routine_days (user_id);
create index if not exists day_completions_user_day_idx on public.day_completions (user_id, day desc);

alter table public.routine_days enable row level security;
alter table public.day_completions enable row level security;

drop policy if exists "routine_days_select_own" on public.routine_days;
create policy "routine_days_select_own"
  on public.routine_days for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "routine_days_insert_own" on public.routine_days;
create policy "routine_days_insert_own"
  on public.routine_days for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "routine_days_update_own" on public.routine_days;
create policy "routine_days_update_own"
  on public.routine_days for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "routine_days_delete_own" on public.routine_days;
create policy "routine_days_delete_own"
  on public.routine_days for delete
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "day_completions_select_own" on public.day_completions;
create policy "day_completions_select_own"
  on public.day_completions for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "day_completions_insert_own" on public.day_completions;
create policy "day_completions_insert_own"
  on public.day_completions for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "day_completions_update_own" on public.day_completions;
create policy "day_completions_update_own"
  on public.day_completions for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "day_completions_delete_own" on public.day_completions;
create policy "day_completions_delete_own"
  on public.day_completions for delete
  to authenticated
  using ((select auth.uid()) = user_id);

grant select, insert, update, delete on table public.routine_days to authenticated;
grant select, insert, update, delete on table public.day_completions to authenticated;

notify pgrst, 'reload schema';
