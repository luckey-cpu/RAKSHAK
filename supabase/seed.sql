-- RAKSHAK Seed Data (Idempotent)
-- Populates initial admin users, sample incident reports, timeline history,
-- community issue clusters, and audit logs matching the demo dataset.

begin;

insert into public.admin_users (id, name, email, role)
values
  ('usr-admin-1', 'Rajesh Sharma (Nodal Officer)', 'admin@rakshak.gov.in', 'superadmin'),
  ('usr-officer-2', 'Pooja Verma (Civic Dispatcher)', 'pooja.verma@rakshak.gov.in', 'dispatcher')
on conflict (id) do nothing;

insert into public.incident_reports (
  reference_id, type, category, title, description,
  address, landmark, city, state, pincode, lat, lng,
  urgency, priority_score, status, official_gov_status,
  photos, resolution_note, resolution_photos, resolved_at,
  reporter_name, reporter_phone, reported_for,
  assigned_department, assigned_officer, upvotes, created_at, updated_at
)
values
  (
    'RAK-2026-84920',
    'civic',
    'Potholes & Damaged Roads',
    'Deep hazardous pothole near Madhyam Marg intersection',
    'Approximately 2.5 feet wide, 8 inches deep pothole right on the active lane causing severe two-wheeler skids.',
    'Near Madhyam Marg, Sector 3, Mansarovar',
    'Opposite City Park Gate 2',
    'Jaipur',
    'Rajasthan',
    '302020',
    26.8528,
    75.7681,
    'high',
    78,
    'Resolved',
    'Resolved by Civic Body',
    array['/sample-pothole-before.svg'],
    'Ward 42 repair team inspected the road on 14 Oct. Asphalt patch work and leveling completed. Inspected by JDA junior engineer.',
    array['/sample-pothole-after.svg'],
    '2026-10-14T16:30:00Z'::timestamptz,
    'Sunil Mathur',
    '+91-9829012345',
    null,
    'Jaipur Development Authority (JDA) - Road Engineering Wing',
    'Er. R. K. Meena',
    14,
    '2026-10-12T09:15:00Z'::timestamptz,
    '2026-10-14T16:30:00Z'::timestamptz
  ),
  (
    'RAK-2026-91042',
    'civic',
    'Electricity Faults & Dangling Wires',
    'Sparking low-hanging transformer wire over pedestrian sidewalk',
    'A 440V distribution cable snapped during high winds and is dangling 4 feet above the walking path near the community school.',
    'Near Govt Senior Secondary School, C-Scheme',
    'Subhash Marg Junction',
    'Jaipur',
    'Rajasthan',
    '302001',
    26.9084,
    75.8015,
    'critical',
    95,
    'In Progress',
    'Forwarded to Local Civic Authority',
    '{}',
    null,
    '{}',
    null,
    'Anil Gupta',
    '+91-9414098765',
    null,
    'Jaipur Vidyut Vitran Nigam Ltd (JVVNL) Emergency Cell',
    'Lineman Ashok Kumar',
    21,
    '2026-10-15T07:20:00Z'::timestamptz,
    '2026-10-15T08:10:00Z'::timestamptz
  ),
  (
    'RAK-2026-38104',
    'accident',
    'Road Accident (Two-Wheeler / Pedestrian)',
    'Two-wheeler collision at Ring Road slip road',
    'Motorbike slipped on loose gravel near intersection. Rider received arm abrasion. 112 was called by bystander.',
    'Ring Road Bypass near Durgapura Flyover',
    'Pillar No. 44',
    'Jaipur',
    'Rajasthan',
    '302018',
    26.8488,
    75.7925,
    'high',
    82,
    'Under Review',
    'Ready for Dispatch / Verification',
    '{}',
    null,
    '{}',
    null,
    'Vikas Choudhary',
    '+91-9828011223',
    null,
    'Traffic Police North Zone & Emergency Response Unit',
    null,
    4,
    '2026-10-15T08:45:00Z'::timestamptz,
    '2026-10-15T09:00:00Z'::timestamptz
  ),
  (
    'RAK-2026-11940',
    'civic',
    'Open Manholes & Infrastructure Risks',
    'Missing iron manhole cover on unlit street',
    'Stormwater manhole lid broken and missing for 3 days. Extremely dangerous at night for pedestrians and cyclists.',
    'Plot 12, Malviya Nagar Sector 4',
    'Near Calgiri Hospital turn',
    'Jaipur',
    'Rajasthan',
    '302017',
    26.8535,
    75.8231,
    'critical',
    92,
    'Submitted',
    'Stored on RAKSHAK (Citizen Record)',
    '{}',
    null,
    '{}',
    null,
    'Meenakshi Jain',
    '+91-9783055443',
    '{"isReportingForSomeoneElse":true,"beneficiaryName":"Babulal Jain (Elderly Father)","relationship":"Daughter","contactNumber":"+91-9783055443","specialNeeds":"Senior citizen walks daily on this street; cannot see uncovered ditch."}'::jsonb,
    null,
    null,
    18,
    '2026-10-15T09:10:00Z'::timestamptz,
    '2026-10-15T09:10:00Z'::timestamptz
  )
on conflict (reference_id) do nothing;

-- Seed report history only when a report has no history rows yet
insert into public.report_history (report_id, status, note, updated_by, created_at)
select ir.id, h.status, h.note, h.updated_by, h.created_at
from (
  values
    ('RAK-2026-84920', 'Submitted', 'Complaint registered by citizen with GPS location and photo.', 'System', '2026-10-12T09:15:00Z'::timestamptz),
    ('RAK-2026-84920', 'Under Review', 'Verified road location under JDA Mansarovar Division jurisdiction.', 'Pooja Verma (Dispatcher)', '2026-10-12T11:45:00Z'::timestamptz),
    ('RAK-2026-84920', 'Assigned', 'Assigned to Er. R. K. Meena (Road Maintenance Ward 42).', 'Rajesh Sharma (Admin)', '2026-10-12T14:20:00Z'::timestamptz),
    ('RAK-2026-84920', 'In Progress', 'Materials dispatched; asphalt patch work scheduled for morning shift.', 'Er. R. K. Meena', '2026-10-13T10:00:00Z'::timestamptz),
    ('RAK-2026-84920', 'Resolved', 'Pothole filled and rolled. After-photo uploaded to RAKSHAK for public verification.', 'Er. R. K. Meena', '2026-10-14T16:30:00Z'::timestamptz),
    ('RAK-2026-91042', 'Submitted', 'Critical electricity hazard flagged. Dispatched immediate SMS alert.', 'System', '2026-10-15T07:20:00Z'::timestamptz),
    ('RAK-2026-91042', 'Assigned', 'Escalated to 1912 Emergency feeder substation C-Scheme.', 'Rajesh Sharma (Admin)', '2026-10-15T07:35:00Z'::timestamptz),
    ('RAK-2026-91042', 'In Progress', 'Substation isolated feeder line. Repair crew en route with ladder truck.', 'Lineman Ashok Kumar', '2026-10-15T08:10:00Z'::timestamptz),
    ('RAK-2026-38104', 'Submitted', 'Accident reported with bystander testimony. Emergency 112 guidance shown to user.', 'System', '2026-10-15T08:45:00Z'::timestamptz),
    ('RAK-2026-38104', 'Under Review', 'Ambulance 108 dispatched from SMS Trauma base; traffic control notified for gravel clearance.', 'Pooja Verma (Dispatcher)', '2026-10-15T09:00:00Z'::timestamptz),
    ('RAK-2026-11940', 'Submitted', 'Complaint filed on behalf of elderly resident with Family Assist.', 'System', '2026-10-15T09:10:00Z'::timestamptz)
) as h(reference_id, status, note, updated_by, created_at)
join public.incident_reports ir on ir.reference_id = h.reference_id
where not exists (
  select 1 from public.report_history rh where rh.report_id = ir.id
);

insert into public.community_issues (
  external_id, title, category, address, city, lat, lng,
  report_count, status, urgency, upvoted_count
)
values
  ('com-jpr-1', 'Deep crater pothole causing accidents', 'Potholes & Damaged Roads', 'Madhyam Marg, Mansarovar', 'Jaipur', 26.8528, 75.7681, 6, 'Resolved', 'high', 34),
  ('com-jpr-2', 'Sparking exposed high-voltage cable', 'Electricity Faults & Dangling Wires', 'Subhash Marg, C-Scheme', 'Jaipur', 26.9084, 75.8015, 4, 'In Progress', 'critical', 47),
  ('com-jpr-3', 'Dangerous uncovered manhole on school route', 'Open Manholes & Infrastructure Risks', 'Calgiri Marg, Malviya Nagar', 'Jaipur', 26.8535, 75.8231, 3, 'Submitted', 'critical', 29),
  ('com-del-1', 'Broken streetlight row causing dark stretch', 'Broken Streetlights', 'Outer Circle, Connaught Place', 'New Delhi', 28.6315, 77.2167, 5, 'Assigned', 'medium', 19),
  ('com-mum-1', 'Major water pipeline leakage flooding road', 'Water Leakage & Supply Issues', 'Near Linking Road, Bandra West', 'Mumbai', 19.0600, 72.8362, 8, 'In Progress', 'high', 52)
on conflict (external_id) do nothing;

insert into public.community_issue_reports (issue_id, report_id)
select ci.id, ir.id
from (
  values
    ('com-jpr-1', 'RAK-2026-84920'),
    ('com-jpr-2', 'RAK-2026-91042'),
    ('com-jpr-3', 'RAK-2026-11940')
) as links(issue_ext_id, report_ref_id)
join public.community_issues ci on ci.external_id = links.issue_ext_id
join public.incident_reports ir on ir.reference_id = links.report_ref_id
on conflict do nothing;

insert into public.audit_logs (external_id, report_id, target_reference_id, action, actor, details, created_at)
select a.external_id, ir.id, a.target_reference_id, a.action, a.actor, a.details, a.created_at
from (
  values
    ('aud-1', 'RAK-2026-84920', 'ASSIGN_REPORT', 'Rajesh Sharma (Admin)', 'Assigned pothole report to JDA Road Maintenance Ward 42', '2026-10-12T14:20:00Z'::timestamptz),
    ('aud-2', 'RAK-2026-84920', 'RESOLVE_REPORT', 'Er. R. K. Meena', 'Attached proof of resolution photo and marked status Resolved.', '2026-10-14T16:30:00Z'::timestamptz),
    ('aud-3', 'RAK-2026-91042', 'ESCALATE_CRITICAL', 'Rajesh Sharma (Admin)', 'Critical electrical cable issue dispatched to 1912 Substation team.', '2026-10-15T07:35:00Z'::timestamptz)
) as a(external_id, target_reference_id, action, actor, details, created_at)
left join public.incident_reports ir on ir.reference_id = a.target_reference_id
on conflict (external_id) do nothing;

commit;
