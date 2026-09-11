-- Profile setup: body stats, goal, equipment.
-- Run this in the Supabase SQL editor if profiles already exist.

alter table public.profiles
  add column if not exists height_cm numeric;

alter table public.profiles
  add column if not exists body_weight numeric;

alter table public.profiles
  add column if not exists goal text;

alter table public.profiles
  add column if not exists experience text;

alter table public.profiles
  add column if not exists equipment text[] not null default '{}';

alter table public.profiles
  add column if not exists profile_completed_at timestamptz;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'profiles_height_cm_check'
      and conrelid = 'public.profiles'::regclass
  ) then
    alter table public.profiles
      add constraint profiles_height_cm_check
      check (height_cm is null or (height_cm >= 80 and height_cm <= 250));
  end if;
end $$;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'profiles_body_weight_check'
      and conrelid = 'public.profiles'::regclass
  ) then
    alter table public.profiles
      add constraint profiles_body_weight_check
      check (body_weight is null or body_weight > 0);
  end if;
end $$;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'profiles_goal_check'
      and conrelid = 'public.profiles'::regclass
  ) then
    alter table public.profiles
      add constraint profiles_goal_check
      check (
        goal is null
        or goal in ('strength', 'hypertrophy', 'fat_loss', 'general')
      );
  end if;
end $$;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'profiles_experience_check'
      and conrelid = 'public.profiles'::regclass
  ) then
    alter table public.profiles
      add constraint profiles_experience_check
      check (
        experience is null
        or experience in ('beginner', 'intermediate', 'advanced')
      );
  end if;
end $$;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'profiles_equipment_check'
      and conrelid = 'public.profiles'::regclass
  ) then
    alter table public.profiles
      add constraint profiles_equipment_check
      check (
        equipment <@ array['barbell', 'dumbbells', 'machines', 'cables', 'bodyweight']::text[]
      );
  end if;
end $$;

-- Keep current accounts in the app. New signups stay incomplete until they finish setup.
update public.profiles
set profile_completed_at = coalesce(profile_completed_at, created_at)
where profile_completed_at is null;
