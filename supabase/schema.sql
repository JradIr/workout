-- Forge workout tracker schema
-- Paste this into the Supabase SQL editor and run it once.

create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade,
  display_name text,
  unit text not null default 'kg' check (unit in ('kg', 'lb')),
  created_at timestamptz not null default now()
);

create table if not exists public.workouts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  title text not null,
  notes text,
  performed_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table if not exists public.exercises (
  id uuid primary key default gen_random_uuid(),
  workout_id uuid not null references public.workouts on delete cascade,
  name text not null,
  sort_order integer not null default 0
);

create table if not exists public.sets (
  id uuid primary key default gen_random_uuid(),
  exercise_id uuid not null references public.exercises on delete cascade,
  set_number integer not null,
  reps integer,
  weight numeric,
  rpe numeric,
  completed boolean not null default true
);

create index if not exists workouts_user_performed_idx
  on public.workouts (user_id, performed_at desc);

create index if not exists exercises_workout_idx
  on public.exercises (workout_id, sort_order);

create index if not exists sets_exercise_idx
  on public.sets (exercise_id, set_number);

alter table public.profiles enable row level security;
alter table public.workouts enable row level security;
alter table public.exercises enable row level security;
alter table public.sets enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
  on public.profiles for insert
  with check (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

drop policy if exists "workouts_select_own" on public.workouts;
create policy "workouts_select_own"
  on public.workouts for select
  using (auth.uid() = user_id);

drop policy if exists "workouts_insert_own" on public.workouts;
create policy "workouts_insert_own"
  on public.workouts for insert
  with check (auth.uid() = user_id);

drop policy if exists "workouts_update_own" on public.workouts;
create policy "workouts_update_own"
  on public.workouts for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "workouts_delete_own" on public.workouts;
create policy "workouts_delete_own"
  on public.workouts for delete
  using (auth.uid() = user_id);

drop policy if exists "exercises_select_own" on public.exercises;
create policy "exercises_select_own"
  on public.exercises for select
  using (
    exists (
      select 1 from public.workouts w
      where w.id = exercises.workout_id and w.user_id = auth.uid()
    )
  );

drop policy if exists "exercises_insert_own" on public.exercises;
create policy "exercises_insert_own"
  on public.exercises for insert
  with check (
    exists (
      select 1 from public.workouts w
      where w.id = exercises.workout_id and w.user_id = auth.uid()
    )
  );

drop policy if exists "exercises_update_own" on public.exercises;
create policy "exercises_update_own"
  on public.exercises for update
  using (
    exists (
      select 1 from public.workouts w
      where w.id = exercises.workout_id and w.user_id = auth.uid()
    )
  );

drop policy if exists "exercises_delete_own" on public.exercises;
create policy "exercises_delete_own"
  on public.exercises for delete
  using (
    exists (
      select 1 from public.workouts w
      where w.id = exercises.workout_id and w.user_id = auth.uid()
    )
  );

drop policy if exists "sets_select_own" on public.sets;
create policy "sets_select_own"
  on public.sets for select
  using (
    exists (
      select 1
      from public.exercises e
      join public.workouts w on w.id = e.workout_id
      where e.id = sets.exercise_id and w.user_id = auth.uid()
    )
  );

drop policy if exists "sets_insert_own" on public.sets;
create policy "sets_insert_own"
  on public.sets for insert
  with check (
    exists (
      select 1
      from public.exercises e
      join public.workouts w on w.id = e.workout_id
      where e.id = sets.exercise_id and w.user_id = auth.uid()
    )
  );

drop policy if exists "sets_update_own" on public.sets;
create policy "sets_update_own"
  on public.sets for update
  using (
    exists (
      select 1
      from public.exercises e
      join public.workouts w on w.id = e.workout_id
      where e.id = sets.exercise_id and w.user_id = auth.uid()
    )
  );

drop policy if exists "sets_delete_own" on public.sets;
create policy "sets_delete_own"
  on public.sets for delete
  using (
    exists (
      select 1
      from public.exercises e
      join public.workouts w on w.id = e.workout_id
      where e.id = sets.exercise_id and w.user_id = auth.uid()
    )
  );

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1))
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
