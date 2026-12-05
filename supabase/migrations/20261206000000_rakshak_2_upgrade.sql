-- RAKSHAK 2.0 Additive Migration
-- Extends incident lifecycle (Verified, Closed), SLA escalation, citizen feedback,
-- multi-role users, trusted contacts, SOS alerts, volunteers, rescue tasks,
-- disaster alerts, and citizen/coordinator notifications.

begin;

-- ============================================================================
-- 1. EXTEND INCIDENT REPORTS & REPORT HISTORY FOR 7-STAGE LIFECYCLE + SLA
-- ============================================================================

alter table public.incident_reports
  drop constraint if exists incident_reports_status_check;

alter table public.incident_reports
  add constraint incident_reports_status_check check (
    status in (
      'Submitted', 'Under Review', 'Verified', 'Assigned',
      'In Progress', 'Resolved', 'Closed', 'Rejected'
    )
  );

alter table public.report_history
  drop constraint if exists report_history_status_check;

alter table public.report_history
  add constraint report_history_status_check check (
    status in (
      'Submitted', 'Under Review', 'Verified', 'Assigned',
      'In Progress', 'Resolved', 'Closed', 'Rejected'
    )
  );

alter table public.community_issues
  drop constraint if exists community_issues_status_check;

alter table public.community_issues
  add constraint community_issues_status_check check (
    status in (
      'Submitted', 'Under Review', 'Verified', 'Assigned',
      'In Progress', 'Resolved', 'Closed', 'Rejected'
    )
  );

alter table public.incident_reports
  add column if not exists assigned_team text,
  add column if not exists sla_due_at timestamptz,
  add column if not exists escalated boolean not null default false,
  add column if not exists escalated_to text,
  add column if not exists escalated_at timestamptz,
  add column if not exists escalation_reason text,
  add column if not exists citizen_feedback jsonb,
  add column if not exists source_channel text not null default 'web' check (
    source_channel in ('web', 'voice', 'offline', 'sos')
  );

-- Partial index for overdue SLA monitoring (only non-closed/non-resolved reports)
create index if not exists incident_reports_sla_overdue_idx
  on public.incident_reports (sla_due_at asc)
  where sla_due_at is not null and status not in ('Resolved', 'Closed', 'Rejected');

-- ============================================================================
-- 2. MULTI-ROLE PLATFORM USERS, TRUSTED CONTACTS & FAMILY SOS
-- ============================================================================

create table if not exists public.platform_users (
  id text primary key,
  auth_user_id uuid unique references auth.users(id) on delete set null,
  name text not null,
  email text not null unique,
  password_hash text,
  phone text,
  city text not null default 'Jaipur',
  role text not null check (role in ('citizen', 'volunteer', 'coordinator', 'admin')),
  verified boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists platform_users_role_idx
  on public.platform_users (role);

create table if not exists public.trusted_contacts (
  id text primary key,
  user_id text not null references public.platform_users(id) on delete cascade,
  name text not null,
  phone text not null,
  relationship text not null,
  email text,
  notify_by_sms boolean not null default true,
  notify_by_whatsapp boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists trusted_contacts_user_id_idx
  on public.trusted_contacts (user_id, created_at desc);

create table if not exists public.sos_alerts (
  id text primary key,
  user_id text not null references public.platform_users(id) on delete cascade,
  user_name text not null,
  message text not null,
  share_location boolean not null default false,
  lat double precision,
  lng double precision,
  city text,
  status text not null default 'Prepared' check (status in ('Prepared', 'Dispatched', 'Acknowledged')),
  contacts_notified text[] not null default '{}',
  created_at timestamptz not null default now()
);

create index if not exists sos_alerts_user_created_idx
  on public.sos_alerts (user_id, created_at desc);

-- ============================================================================
-- 3. VOLUNTEERS, RESCUE TASKS, DISASTER ALERTS & NOTIFICATIONS
-- ============================================================================

create table if not exists public.volunteers (
  id text primary key,
  user_id text references public.platform_users(id) on delete set null,
  name text not null,
  phone text not null,
  email text not null,
  city text not null,
  organization text not null,
  verified_org boolean not null default false,
  skills text[] not null default '{}',
  resources text[] not null default '{}',
  availability text not null default 'available' check (
    availability in ('available', 'on_duty', 'unavailable')
  ),
  trained_for_hazard boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists volunteers_city_avail_idx
  on public.volunteers (lower(city), availability);

create table if not exists public.rescue_tasks (
  id text primary key,
  title text not null,
  description text not null,
  category text not null,
  city text not null,
  address text not null,
  risk_level text not null default 'low' check (
    risk_level in ('low', 'medium', 'high_restricted')
  ),
  status text not null default 'Open' check (
    status in ('Open', 'Assigned', 'In Progress', 'Completed')
  ),
  assigned_volunteer_id text references public.volunteers(id) on delete set null,
  assigned_volunteer_name text,
  assigned_by text,
  required_skills text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists rescue_tasks_status_city_idx
  on public.rescue_tasks (status, lower(city), created_at desc);

create index if not exists rescue_tasks_volunteer_idx
  on public.rescue_tasks (assigned_volunteer_id)
  where assigned_volunteer_id is not null;

create table if not exists public.disaster_alerts (
  id text primary key,
  type text not null check (type in ('flood', 'heavy_rain', 'heatwave', 'severe_weather', 'cyclone')),
  severity text not null check (severity in ('advisory', 'watch', 'warning', 'emergency')),
  title text not null,
  description text not null,
  affected_areas text[] not null default '{}',
  city text not null,
  state text not null,
  source_name text not null,
  issued_at timestamptz not null default now(),
  expires_at timestamptz not null,
  guidance text[] not null default '{}',
  shelters jsonb not null default '[]'::jsonb,
  active boolean not null default true,
  is_sample_reference boolean not null default true
);

create index if not exists disaster_alerts_active_idx
  on public.disaster_alerts (issued_at desc)
  where active = true;

create table if not exists public.notifications (
  id text primary key,
  target_role text not null check (target_role in ('citizen', 'volunteer', 'coordinator', 'admin', 'all')),
  target_user_id text,
  report_id text,
  title text not null,
  message text not null,
  severity text not null default 'info' check (severity in ('info', 'warning', 'critical')),
  read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists notifications_role_created_idx
  on public.notifications (target_role, created_at desc);

-- ============================================================================
-- 4. RLS ON NEW TABLES
-- ============================================================================

alter table public.platform_users enable row level security;
alter table public.trusted_contacts enable row level security;
alter table public.sos_alerts enable row level security;
alter table public.volunteers enable row level security;
alter table public.rescue_tasks enable row level security;
alter table public.disaster_alerts enable row level security;
alter table public.notifications enable row level security;

drop policy if exists "disaster_alerts_public_select" on public.disaster_alerts;
create policy "disaster_alerts_public_select"
  on public.disaster_alerts
  for select
  to anon, authenticated
  using (true);

drop policy if exists "rescue_tasks_public_select" on public.rescue_tasks;
create policy "rescue_tasks_public_select"
  on public.rescue_tasks
  for select
  to anon, authenticated
  using (true);

commit;
