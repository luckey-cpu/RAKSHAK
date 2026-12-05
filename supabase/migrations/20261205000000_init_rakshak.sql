-- RAKSHAK: Optimized Postgres Schema, Indexes, RLS, Storage & Atomic RPCs
-- Follows Supabase Postgres Best Practices:
--   - Sequential bigint identity primary keys for heap locality & compact FK joins
--   - Timezone-aware timestamps (timestamptz) and unconstrained text with CHECK constraints
--   - Composite, partial, covering (INCLUDE), expression, and GIN indexes aligned to query patterns
--   - Normalized community_issue_reports join table instead of array scans
--   - Row Level Security enabled on all public tables; no public PII exposure
--   - Single-transaction RPCs restricted to service_role to avoid N+1 round trips & race conditions

begin;

-- ============================================================================
-- 1. TABLES & CONSTRAINTS
-- ============================================================================

create table if not exists public.admin_users (
  id text primary key,
  auth_user_id uuid unique references auth.users(id) on delete set null,
  name text not null,
  email text not null unique,
  role text not null check (role in ('superadmin', 'officer', 'dispatcher')),
  created_at timestamptz not null default now()
);

create table if not exists public.incident_reports (
  id bigint generated always as identity primary key,
  reference_id text not null unique,
  type text not null check (type in ('civic', 'accident')),
  category text not null,
  title text not null,
  description text not null,
  address text not null,
  landmark text,
  city text not null default 'Jaipur',
  state text not null default 'Rajasthan',
  pincode text,
  lat double precision,
  lng double precision,
  urgency text not null check (urgency in ('low', 'medium', 'high', 'critical')),
  priority_score smallint not null check (priority_score between 0 and 100),
  status text not null default 'Submitted' check (
    status in ('Submitted', 'Under Review', 'Assigned', 'In Progress', 'Resolved', 'Rejected')
  ),
  official_gov_status text not null default 'Stored on RAKSHAK (Citizen Record)' check (
    official_gov_status in (
      'Stored on RAKSHAK (Citizen Record)',
      'Ready for Dispatch / Verification',
      'Forwarded to Local Civic Authority',
      'Action Initiated by Local Ward',
      'Resolved by Civic Body'
    )
  ),
  photos text[] not null default '{}',
  reporter_name text,
  reporter_phone text,
  reporter_email text,
  reported_for jsonb,
  assigned_department text,
  assigned_officer text,
  resolution_note text,
  resolution_photos text[] not null default '{}',
  resolved_at timestamptz,
  upvotes integer not null default 1 check (upvotes >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.report_history (
  id bigint generated always as identity primary key,
  report_id bigint not null references public.incident_reports(id) on delete cascade,
  status text not null check (
    status in ('Submitted', 'Under Review', 'Assigned', 'In Progress', 'Resolved', 'Rejected')
  ),
  note text not null,
  updated_by text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.community_issues (
  id bigint generated always as identity primary key,
  external_id text not null unique,
  title text not null,
  category text not null,
  address text not null,
  city text not null,
  lat double precision not null,
  lng double precision not null,
  report_count integer not null default 1 check (report_count >= 0),
  status text not null default 'Submitted' check (
    status in ('Submitted', 'Under Review', 'Assigned', 'In Progress', 'Resolved', 'Rejected')
  ),
  urgency text not null check (urgency in ('low', 'medium', 'high', 'critical')),
  primary_photo text,
  upvoted_count integer not null default 1 check (upvoted_count >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.community_issue_reports (
  issue_id bigint not null references public.community_issues(id) on delete cascade,
  report_id bigint not null references public.incident_reports(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (issue_id, report_id)
);

create table if not exists public.audit_logs (
  id bigint generated always as identity primary key,
  external_id text not null unique,
  report_id bigint references public.incident_reports(id) on delete set null,
  target_reference_id text,
  action text not null,
  actor text not null,
  details text not null,
  created_at timestamptz not null default now()
);

-- ============================================================================
-- 2. INDEXES (Composite, Partial, Covering, FK, Expression & JSONB GIN)
-- ============================================================================

-- Case-insensitive O(1) lookup by citizen reference ID (e.g. /track?id=rak-2026-84920)
create unique index if not exists incident_reports_ref_lower_uidx
  on public.incident_reports (lower(reference_id));

-- Default Smart Priority Queue ordering + keyset/cursor pagination
create index if not exists incident_reports_priority_created_id_idx
  on public.incident_reports (priority_score desc, created_at desc, id desc);

-- Filtered Smart Priority Queue by type ('civic' | 'accident')
create index if not exists incident_reports_type_priority_created_idx
  on public.incident_reports (type, priority_score desc, created_at desc, id desc);

-- Filtered Smart Priority Queue by status
create index if not exists incident_reports_status_priority_created_idx
  on public.incident_reports (status, priority_score desc, created_at desc, id desc);

-- Partial index for active/open queue items (shrinks index size as resolved reports grow)
create index if not exists incident_reports_active_queue_idx
  on public.incident_reports (priority_score desc, created_at desc, id desc)
  where status not in ('Resolved', 'Rejected');

-- Partial index for critical urgency triage
create index if not exists incident_reports_critical_idx
  on public.incident_reports (created_at desc, id desc)
  where urgency = 'critical';

-- Covering index enabling index-only scans for admin dashboard aggregate statistics
create index if not exists incident_reports_stats_covering_idx
  on public.incident_reports (status)
  include (urgency, type, category);

-- Partial GIN index for Family Assist JSONB queries (only rows using Family Assist)
create index if not exists incident_reports_reported_for_gin_idx
  on public.incident_reports using gin (reported_for jsonb_path_ops)
  where reported_for is not null;

-- FK index + chronological ordering for report timeline
create index if not exists report_history_report_created_idx
  on public.report_history (report_id, created_at asc, id asc);

-- Cluster matching lookup by city & category
create index if not exists community_issues_city_category_idx
  on public.community_issues (lower(city), lower(category));

-- Community map ranking by upvotes and report count
create index if not exists community_issues_upvotes_idx
  on public.community_issues (upvoted_count desc, report_count desc, id asc);

-- Reverse FK index for updating linked community issues when a report status changes
create index if not exists community_issue_reports_report_id_idx
  on public.community_issue_reports (report_id);

-- Latest audit logs stream + partial FK index
create index if not exists audit_logs_created_idx
  on public.audit_logs (created_at desc, id desc);

create index if not exists audit_logs_report_id_idx
  on public.audit_logs (report_id)
  where report_id is not null;

-- Partial FK index for admin auth user lookup in RLS policies
create index if not exists admin_users_auth_user_id_idx
  on public.admin_users (auth_user_id)
  where auth_user_id is not null;

-- ============================================================================
-- 3. ROW LEVEL SECURITY (RLS) & LEAST-PRIVILEGE POLICIES
-- ============================================================================

alter table public.admin_users enable row level security;
alter table public.incident_reports enable row level security;
alter table public.report_history enable row level security;
alter table public.community_issues enable row level security;
alter table public.community_issue_reports enable row level security;
alter table public.audit_logs enable row level security;

-- Authenticated staff can read their own admin profile row (uses cached initplan + index)
drop policy if exists "admin_users_self_select" on public.admin_users;
create policy "admin_users_self_select"
  on public.admin_users
  for select
  to authenticated
  using (auth_user_id = (select auth.uid()));

-- Authenticated staff can inspect and manage all incident reports, history, and audit logs
drop policy if exists "incident_reports_admin_select" on public.incident_reports;
create policy "incident_reports_admin_select"
  on public.incident_reports
  for select
  to authenticated
  using (
    exists (
      select 1 from public.admin_users au
      where au.auth_user_id = (select auth.uid())
    )
  );

drop policy if exists "incident_reports_admin_update" on public.incident_reports;
create policy "incident_reports_admin_update"
  on public.incident_reports
  for update
  to authenticated
  using (
    exists (
      select 1 from public.admin_users au
      where au.auth_user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.admin_users au
      where au.auth_user_id = (select auth.uid())
    )
  );

drop policy if exists "report_history_admin_select" on public.report_history;
create policy "report_history_admin_select"
  on public.report_history
  for select
  to authenticated
  using (
    exists (
      select 1 from public.admin_users au
      where au.auth_user_id = (select auth.uid())
    )
  );

drop policy if exists "audit_logs_admin_select" on public.audit_logs;
create policy "audit_logs_admin_select"
  on public.audit_logs
  for select
  to authenticated
  using (
    exists (
      select 1 from public.admin_users au
      where au.auth_user_id = (select auth.uid())
    )
  );

-- Community issue clusters are public civic hotspots (no reporter PII stored here)
drop policy if exists "community_issues_public_select" on public.community_issues;
create policy "community_issues_public_select"
  on public.community_issues
  for select
  to anon, authenticated
  using (true);

drop policy if exists "community_issue_reports_public_select" on public.community_issue_reports;
create policy "community_issue_reports_public_select"
  on public.community_issue_reports
  for select
  to anon, authenticated
  using (true);

-- ============================================================================
-- 4. ATOMIC DATABASE FUNCTIONS (Single-Transaction Mutations & Stats)
-- ============================================================================

create or replace function public.create_incident_report(
  p_reference_id text,
  p_type text,
  p_category text,
  p_title text,
  p_description text,
  p_address text,
  p_landmark text,
  p_city text,
  p_state text,
  p_pincode text,
  p_lat double precision,
  p_lng double precision,
  p_urgency text,
  p_priority_score smallint,
  p_photos text[],
  p_reporter_name text,
  p_reporter_phone text,
  p_reporter_email text,
  p_reported_for jsonb
)
returns public.incident_reports
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_report public.incident_reports;
  v_issue_id bigint;
  v_now timestamptz := now();
  v_actor text := coalesce(nullif(btrim(p_reporter_name), ''), 'Citizen Reporter');
begin
  insert into public.incident_reports (
    reference_id, type, category, title, description,
    address, landmark, city, state, pincode, lat, lng,
    urgency, priority_score, status, official_gov_status,
    photos, reporter_name, reporter_phone, reporter_email, reported_for,
    upvotes, created_at, updated_at
  )
  values (
    upper(btrim(p_reference_id)),
    p_type,
    btrim(p_category),
    btrim(p_title),
    btrim(p_description),
    btrim(p_address),
    nullif(btrim(p_landmark), ''),
    coalesce(nullif(btrim(p_city), ''), 'Jaipur'),
    coalesce(nullif(btrim(p_state), ''), 'Rajasthan'),
    nullif(btrim(p_pincode), ''),
    p_lat,
    p_lng,
    p_urgency,
    p_priority_score,
    'Submitted',
    'Stored on RAKSHAK (Citizen Record)',
    coalesce(p_photos, '{}'),
    v_actor,
    nullif(btrim(p_reporter_phone), ''),
    nullif(btrim(p_reporter_email), ''),
    p_reported_for,
    1,
    v_now,
    v_now
  )
  returning * into v_report;

  insert into public.report_history (report_id, status, note, updated_by, created_at)
  values (
    v_report.id,
    'Submitted',
    'Report created successfully on RAKSHAK secure repository.',
    v_actor,
    v_now
  );

  insert into public.audit_logs (
    external_id, report_id, target_reference_id, action, actor, details, created_at
  )
  values (
    'aud-' || extract(epoch from v_now)::bigint || '-' || v_report.id,
    v_report.id,
    v_report.reference_id,
    'CREATE_REPORT',
    v_actor,
    format('Filed %s report: %s at %s', v_report.type, v_report.category, v_report.address),
    v_now
  );

  -- Match existing community cluster on indexed lower(city), lower(category)
  select ci.id into v_issue_id
  from public.community_issues ci
  where lower(ci.city) = lower(v_report.city)
    and lower(ci.category) = lower(v_report.category)
  order by ci.id asc
  limit 1
  for update;

  if v_issue_id is not null then
    update public.community_issues
    set report_count = report_count + 1,
        upvoted_count = upvoted_count + 1,
        updated_at = v_now
    where id = v_issue_id;

    insert into public.community_issue_reports (issue_id, report_id, created_at)
    values (v_issue_id, v_report.id, v_now)
    on conflict do nothing;
  elsif v_report.lat is not null and v_report.lng is not null then
    insert into public.community_issues (
      external_id, title, category, address, city, lat, lng,
      report_count, status, urgency, primary_photo, upvoted_count, created_at, updated_at
    )
    values (
      'com-' || extract(epoch from v_now)::bigint || '-' || v_report.id,
      v_report.title,
      v_report.category,
      v_report.address,
      v_report.city,
      v_report.lat,
      v_report.lng,
      1,
      'Submitted',
      v_report.urgency,
      v_report.photos[1],
      1,
      v_now,
      v_now
    )
    returning id into v_issue_id;

    insert into public.community_issue_reports (issue_id, report_id, created_at)
    values (v_issue_id, v_report.id, v_now)
    on conflict do nothing;
  end if;

  return v_report;
end;
$$;

create or replace function public.update_report_status(
  p_reference_id text,
  p_status text default null,
  p_official_gov_status text default null,
  p_assigned_department text default null,
  p_assigned_officer text default null,
  p_resolution_note text default null,
  p_resolution_photos text[] default null,
  p_actor text default 'Authorized Admin'
)
returns public.incident_reports
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_report public.incident_reports;
  v_now timestamptz := now();
  v_actor text := coalesce(nullif(btrim(p_actor), ''), 'Authorized Admin');
begin
  update public.incident_reports ir
  set status = coalesce(p_status, ir.status),
      official_gov_status = coalesce(p_official_gov_status, ir.official_gov_status),
      assigned_department = coalesce(nullif(btrim(p_assigned_department), ''), ir.assigned_department),
      assigned_officer = coalesce(nullif(btrim(p_assigned_officer), ''), ir.assigned_officer),
      resolution_note = coalesce(nullif(btrim(p_resolution_note), ''), ir.resolution_note),
      resolution_photos = coalesce(p_resolution_photos, ir.resolution_photos),
      resolved_at = case
        when coalesce(p_status, ir.status) = 'Resolved' and ir.resolved_at is null then v_now
        else ir.resolved_at
      end,
      updated_at = v_now
  where lower(ir.reference_id) = lower(btrim(p_reference_id))
  returning * into v_report;

  if not found then
    return null;
  end if;

  insert into public.report_history (report_id, status, note, updated_by, created_at)
  values (
    v_report.id,
    v_report.status,
    coalesce(nullif(btrim(p_resolution_note), ''), format('Status updated to %s by %s', v_report.status, v_actor)),
    v_actor,
    v_now
  );

  insert into public.audit_logs (
    external_id, report_id, target_reference_id, action, actor, details, created_at
  )
  values (
    'aud-' || extract(epoch from v_now)::bigint || '-' || v_report.id || '-' || floor(random() * 1000)::int,
    v_report.id,
    v_report.reference_id,
    'STATUS_UPDATE',
    v_actor,
    trim(format('Updated report %s to %s. %s', v_report.reference_id, v_report.status, coalesce(p_resolution_note, ''))),
    v_now
  );

  if p_status is not null then
    update public.community_issues ci
    set status = p_status,
        updated_at = v_now
    where exists (
      select 1 from public.community_issue_reports cir
      where cir.issue_id = ci.id
        and cir.report_id = v_report.id
    );
  end if;

  return v_report;
end;
$$;

create or replace function public.upvote_community_issue(p_external_id text)
returns public.community_issues
language sql
security invoker
set search_path = ''
as $$
  update public.community_issues
  set upvoted_count = upvoted_count + 1,
      updated_at = now()
  where external_id = p_external_id
  returning *;
$$;

create or replace function public.get_admin_stats()
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  with counts as (
    select
      count(*)::int as total,
      count(*) filter (where status = 'Submitted')::int as submitted,
      count(*) filter (where status = 'Under Review')::int as "underReview",
      count(*) filter (where status = 'Assigned')::int as assigned,
      count(*) filter (where status = 'In Progress')::int as "inProgress",
      count(*) filter (where status = 'Resolved')::int as resolved,
      count(*) filter (where urgency = 'critical')::int as critical,
      count(*) filter (where type = 'accident')::int as accidents
    from public.incident_reports
  ),
  cat_counts as (
    select coalesce(jsonb_object_agg(category, cnt), '{}'::jsonb) as "categoryCounts"
    from (
      select category, count(*)::int as cnt
      from public.incident_reports
      group by category
    ) s
  )
  select to_jsonb(counts) || to_jsonb(cat_counts)
  from counts, cat_counts;
$$;

-- Lock down RPC execution to service_role only (prevents unauthenticated PostgREST calls)
revoke all on function public.create_incident_report(
  text, text, text, text, text, text, text, text, text, text,
  double precision, double precision, text, smallint, text[],
  text, text, text, jsonb
) from public, anon, authenticated;
grant execute on function public.create_incident_report(
  text, text, text, text, text, text, text, text, text, text,
  double precision, double precision, text, smallint, text[],
  text, text, text, jsonb
) to service_role;

revoke all on function public.update_report_status(
  text, text, text, text, text, text, text[], text
) from public, anon, authenticated;
grant execute on function public.update_report_status(
  text, text, text, text, text, text, text[], text
) to service_role;

revoke all on function public.upvote_community_issue(text) from public, anon, authenticated;
grant execute on function public.upvote_community_issue(text) to service_role;

revoke all on function public.get_admin_stats() from public, anon, authenticated;
grant execute on function public.get_admin_stats() to service_role;

-- ============================================================================
-- 5. SUPABASE STORAGE BUCKET FOR EVIDENCE UPLOADS
-- ============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'rakshak-uploads',
  'rakshak-uploads',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "rakshak_uploads_public_read" on storage.objects;
create policy "rakshak_uploads_public_read"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'rakshak-uploads');

commit;
