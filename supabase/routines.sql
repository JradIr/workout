-- Editable routine exercises + bodyweight log.
-- Run this in the Supabase SQL editor if your project already has schedule tables.

create table if not exists public.routine_exercises (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  routine_day_id uuid not null references public.routine_days on delete cascade,
  name text not null,
  sort_order integer not null default 0,
  set_count smallint not null default 3 check (set_count between 1 and 20),
  default_reps integer check (default_reps is null or default_reps between 1 and 100)
);

create table if not exists public.bodyweight_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  day date not null,
  weight numeric not null check (weight > 0),
  unit text not null default 'kg' check (unit in ('kg', 'lb')),
  unique (user_id, day)
);

create index if not exists routine_exercises_day_idx
  on public.routine_exercises (routine_day_id, sort_order);
create index if not exists routine_exercises_user_idx
  on public.routine_exercises (user_id);
create index if not exists bodyweight_entries_user_day_idx
  on public.bodyweight_entries (user_id, day desc);

alter table public.routine_exercises enable row level security;
alter table public.bodyweight_entries enable row level security;

drop policy if exists "routine_exercises_select_own" on public.routine_exercises;
create policy "routine_exercises_select_own"
  on public.routine_exercises for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "routine_exercises_insert_own" on public.routine_exercises;
create policy "routine_exercises_insert_own"
  on public.routine_exercises for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "routine_exercises_update_own" on public.routine_exercises;
create policy "routine_exercises_update_own"
  on public.routine_exercises for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "routine_exercises_delete_own" on public.routine_exercises;
create policy "routine_exercises_delete_own"
  on public.routine_exercises for delete
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "bodyweight_entries_select_own" on public.bodyweight_entries;
create policy "bodyweight_entries_select_own"
  on public.bodyweight_entries for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "bodyweight_entries_insert_own" on public.bodyweight_entries;
create policy "bodyweight_entries_insert_own"
  on public.bodyweight_entries for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "bodyweight_entries_update_own" on public.bodyweight_entries;
create policy "bodyweight_entries_update_own"
  on public.bodyweight_entries for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "bodyweight_entries_delete_own" on public.bodyweight_entries;
create policy "bodyweight_entries_delete_own"
  on public.bodyweight_entries for delete
  to authenticated
  using ((select auth.uid()) = user_id);

grant select, insert, update, delete on table public.routine_exercises to authenticated;
grant select, insert, update, delete on table public.bodyweight_entries to authenticated;

notify pgrst, 'reload schema';
