-- UCP Leadership Portal — run in the Supabase SQL Editor before deploying.
create extension if not exists pgcrypto;

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  created_at timestamptz not null default now()
);
alter table public.admin_users enable row level security;
drop policy if exists "Admins can read their own authorization row" on public.admin_users;
create policy "Admins can read their own authorization row" on public.admin_users
  for select to authenticated using (user_id = auth.uid());
grant select on public.admin_users to authenticated;

create or replace function public.is_ucp_admin() returns boolean
language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.admin_users where user_id = auth.uid()) $$;

create table if not exists public.aspirant_applications (
  id uuid primary key default gen_random_uuid(),
  reference_code text not null unique,
  full_name text not null,
  ballot_name text,
  reg_number text not null,
  school text not null,
  department text not null,
  programme_level text not null,
  year text not null,
  phone text not null,
  email text not null,
  seat text not null,
  pitch text not null,
  prior_leadership text,
  status text not null default 'Submitted',
  priority text not null default 'Medium',
  internal_notes text,
  reviewed_by text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.member_registrations (
  id uuid primary key default gen_random_uuid(),
  reference_code text not null unique default ('UCP-MEM-' || upper(substr(gen_random_uuid()::text, 1, 8))),
  full_name text not null,
  school text not null,
  department text not null,
  programme_level text not null,
  year text not null,
  phone text not null,
  volunteer_track text not null,
  notes text,
  status text not null default 'New',
  priority text not null default 'Medium',
  internal_notes text,
  reviewed_by text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.comrades_issues (
  id uuid primary key default gen_random_uuid(),
  reference_code text not null unique default ('UCP-ISS-' || upper(substr(gen_random_uuid()::text, 1, 8))),
  full_name text,
  is_anonymous boolean not null default true,
  school text not null,
  department text not null,
  programme_level text not null,
  topic text not null,
  message text not null,
  phone text,
  status text not null default 'New',
  priority text not null default 'Medium',
  internal_notes text,
  reviewed_by text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.admin_activity_logs (
  id uuid primary key default gen_random_uuid(),
  actor_email text not null,
  action text not null,
  target_reference text not null,
  summary text not null,
  created_at timestamptz not null default now()
);

alter table public.aspirant_applications enable row level security;
alter table public.member_registrations enable row level security;
alter table public.comrades_issues enable row level security;
alter table public.admin_activity_logs enable row level security;

grant insert on public.aspirant_applications, public.member_registrations, public.comrades_issues to anon, authenticated;
grant select, update, delete on public.aspirant_applications, public.member_registrations, public.comrades_issues to authenticated;
grant select, insert on public.admin_activity_logs to authenticated;

drop policy if exists "Public can submit aspirant applications" on public.aspirant_applications;
create policy "Public can submit aspirant applications" on public.aspirant_applications
  for insert to anon, authenticated with check (status = 'Submitted' and internal_notes is null and reviewed_by is null);
drop policy if exists "Only UCP admins manage aspirants" on public.aspirant_applications;
create policy "Only UCP admins manage aspirants" on public.aspirant_applications
  for all to authenticated using (public.is_ucp_admin()) with check (public.is_ucp_admin());
drop policy if exists "Public can register members and volunteers" on public.member_registrations;
create policy "Public can register members and volunteers" on public.member_registrations
  for insert to anon, authenticated with check (status = 'New' and internal_notes is null and reviewed_by is null);
drop policy if exists "Only UCP admins manage member registrations" on public.member_registrations;
create policy "Only UCP admins manage member registrations" on public.member_registrations
  for all to authenticated using (public.is_ucp_admin()) with check (public.is_ucp_admin());
drop policy if exists "Public can submit campus issues" on public.comrades_issues;
create policy "Public can submit campus issues" on public.comrades_issues
  for insert to anon, authenticated with check (status = 'New' and priority = 'Medium' and internal_notes is null and reviewed_by is null);
drop policy if exists "Only UCP admins manage campus issues" on public.comrades_issues;
create policy "Only UCP admins manage campus issues" on public.comrades_issues
  for all to authenticated using (public.is_ucp_admin()) with check (public.is_ucp_admin());
drop policy if exists "Only UCP admins read audit trail" on public.admin_activity_logs;
create policy "Only UCP admins read audit trail" on public.admin_activity_logs
  for select to authenticated using (public.is_ucp_admin());
drop policy if exists "Only UCP admins write audit trail" on public.admin_activity_logs;
create policy "Only UCP admins write audit trail" on public.admin_activity_logs
  for insert to authenticated with check (public.is_ucp_admin());
