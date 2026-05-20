-- Todo Pulse Board Supabase schema
-- Paste this entire file into Supabase SQL Editor and run it once.

create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.purposes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  sort_order integer not null default 0,
  color text,
  is_archived boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint purposes_user_name_unique unique (user_id, name)
);

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  purpose_id uuid not null references public.purposes(id) on delete cascade,
  title text not null,
  description text,
  priority smallint not null default 2,
  sort_order integer not null default 0,
  is_done boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  completed_at timestamptz,
  constraint tasks_priority_check check (priority between 1 and 3)
);

create index if not exists purposes_user_id_idx on public.purposes(user_id);
create index if not exists purposes_user_sort_idx on public.purposes(user_id, sort_order);
create index if not exists tasks_user_id_idx on public.tasks(user_id);
create index if not exists tasks_purpose_id_idx on public.tasks(purpose_id);
create index if not exists tasks_done_idx on public.tasks(is_done);
create index if not exists tasks_completed_at_idx on public.tasks(completed_at);
create index if not exists tasks_user_purpose_priority_idx on public.tasks(user_id, purpose_id, priority, sort_order);
create index if not exists profiles_updated_at_idx on public.profiles(updated_at);

drop trigger if exists set_profiles_updated_at on public.profiles;
create trigger set_profiles_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists set_purposes_updated_at on public.purposes;
create trigger set_purposes_updated_at
before update on public.purposes
for each row execute function public.set_updated_at();

drop trigger if exists set_tasks_updated_at on public.tasks;
create trigger set_tasks_updated_at
before update on public.tasks
for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;
alter table public.purposes enable row level security;
alter table public.tasks enable row level security;

drop policy if exists "read own profile" on public.profiles;
create policy "read own profile"
on public.profiles
for select
using (auth.uid() = id);

drop policy if exists "insert own profile" on public.profiles;
create policy "insert own profile"
on public.profiles
for insert
with check (auth.uid() = id);

drop policy if exists "update own profile" on public.profiles;
create policy "update own profile"
on public.profiles
for update
using (auth.uid() = id)
with check (auth.uid() = id);

drop policy if exists "read own purposes" on public.purposes;
create policy "read own purposes"
on public.purposes
for select
using (auth.uid() = user_id);

drop policy if exists "insert own purposes" on public.purposes;
create policy "insert own purposes"
on public.purposes
for insert
with check (auth.uid() = user_id);

drop policy if exists "update own purposes" on public.purposes;
create policy "update own purposes"
on public.purposes
for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "delete own purposes" on public.purposes;
create policy "delete own purposes"
on public.purposes
for delete
using (auth.uid() = user_id);

drop policy if exists "read own tasks" on public.tasks;
create policy "read own tasks"
on public.tasks
for select
using (auth.uid() = user_id);

drop policy if exists "insert own tasks" on public.tasks;
create policy "insert own tasks"
on public.tasks
for insert
with check (auth.uid() = user_id);

drop policy if exists "update own tasks" on public.tasks;
create policy "update own tasks"
on public.tasks
for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "delete own tasks" on public.tasks;
create policy "delete own tasks"
on public.tasks
for delete
using (auth.uid() = user_id);

