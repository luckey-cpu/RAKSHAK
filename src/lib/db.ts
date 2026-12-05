import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { getSupabaseAdmin } from './supabase/admin';
import { emitRealtimeEvent } from './realtime';
import {
  IncidentReport,
  CommunityIssue,
  AuditLogEntry,
  AdminUser,
  ReportUrgency,
  ReportStatus,
  OfficialGovStatus,
  FamilyAssistData,
  ReportHistoryItem,
  CitizenFeedback
} from './types';

interface DatabaseSchema {
  reports: IncidentReport[];
  communityIssues: CommunityIssue[];
  auditLogs: AuditLogEntry[];
  adminUsers: AdminUser[];
}

export interface AdminStatsSummary {
  total: number;
  submitted: number;
  underReview: number;
  verified: number;
  assigned: number;
  inProgress: number;
  resolved: number;
  closed: number;
  critical: number;
  accidents: number;
  overdue: number;
  escalated: number;
  categoryCounts: Record<string, number>;
}

export interface ReportFilterOptions {
  type?: string;
  status?: string;
  category?: string;
  limit?: number;
  cursor?: string;
}

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'rakshak_store.json');

export function calculateSlaDueAt(urgency: ReportUrgency, baseDate = new Date()): string {
  const hoursByUrgency: Record<ReportUrgency, number> = {
    critical: 4,
    high: 24,
    medium: 48,
    low: 72
  };
  return new Date(baseDate.getTime() + hoursByUrgency[urgency] * 3600 * 1000).toISOString();
}

export function isReportOverdue(report: Pick<IncidentReport, 'slaDueAt' | 'status'>): boolean {
  if (!report.slaDueAt) return false;
  if (['Resolved', 'Closed', 'Rejected'].includes(report.status)) return false;
  return new Date(report.slaDueAt).getTime() < Date.now();
}

// Calculate rule-based priority score (0 - 100) for Smart Priority Queue USP
export function calculatePriorityScore(
  category: string,
  urgency: ReportUrgency,
  hasInjuriesOrVulnerable: boolean
): number {
  let score = 20;

  if (urgency === 'critical') score += 45;
  else if (urgency === 'high') score += 30;
  else if (urgency === 'medium') score += 15;
  else score += 5;

  const catLower = category.toLowerCase();
  if (
    catLower.includes('accident') ||
    catLower.includes('electric') ||
    catLower.includes('manhole') ||
    catLower.includes('gas') ||
    catLower.includes('fire')
  ) {
    score += 25;
  } else if (catLower.includes('pothole') || catLower.includes('water') || catLower.includes('drain')) {
    score += 15;
  } else if (catLower.includes('light') || catLower.includes('garbage')) {
    score += 10;
  }

  if (hasInjuriesOrVulnerable) {
    score += 10;
  }

  return Math.min(100, Math.max(10, score));
}

export function generateReferenceId(): string {
  const randomNum = crypto.randomInt(10000, 100000);
  return `RAK-2026-${randomNum}`;
}

export function redactReportPII(report: IncidentReport): IncidentReport {
  return {
    ...report,
    reporterPhone: undefined,
    reporterEmail: undefined,
    reportedFor: report.reportedFor
      ? {
          ...report.reportedFor,
          contactNumber: undefined
        }
      : undefined
  };
}

// ============================================================================
// SUPABASE ROW MAPPERS & QUERY CONSTANTS
// ============================================================================

interface SupabaseHistoryRow {
  status: ReportStatus;
  note: string;
  updated_by: string;
  created_at: string;
}

interface SupabaseReportRow {
  id: number;
  reference_id: string;
  type: 'civic' | 'accident';
  category: string;
  title: string;
  description: string;
  address: string;
  landmark: string | null;
  city: string;
  state: string;
  pincode: string | null;
  lat: number | null;
  lng: number | null;
  urgency: ReportUrgency;
  priority_score: number;
  status: ReportStatus;
  official_gov_status: OfficialGovStatus;
  photos: string[] | null;
  reporter_name: string | null;
  reporter_phone: string | null;
  reporter_email: string | null;
  reported_for: FamilyAssistData | null;
  assigned_department: string | null;
  assigned_officer: string | null;
  assigned_team?: string | null;
  resolution_note: string | null;
  resolution_photos: string[] | null;
  resolved_at: string | null;
  sla_due_at?: string | null;
  escalated?: boolean | null;
  escalated_to?: string | null;
  escalated_at?: string | null;
  escalation_reason?: string | null;
  citizen_feedback?: CitizenFeedback | null;
  source_channel?: 'web' | 'voice' | 'offline' | 'sos' | null;
  upvotes: number;
  created_at: string;
  updated_at: string;
  report_history?: SupabaseHistoryRow[];
}

interface SupabaseCommunityRow {
  external_id: string;
  title: string;
  category: string;
  address: string;
  city: string;
  lat: number;
  lng: number;
  report_count: number;
  status: ReportStatus;
  urgency: ReportUrgency;
  primary_photo: string | null;
  upvoted_count: number;
  community_issue_reports?: Array<{
    incident_reports: { reference_id: string } | Array<{ reference_id: string }> | null;
  }>;
}

interface SupabaseAuditLogRow {
  external_id: string;
  target_reference_id: string | null;
  action: string;
  actor: string;
  details: string;
  created_at: string;
}

const REPORT_SELECT = `
  id, reference_id, type, category, title, description,
  address, landmark, city, state, pincode, lat, lng,
  urgency, priority_score, status, official_gov_status,
  photos, reporter_name, reporter_phone, reporter_email, reported_for,
  assigned_department, assigned_officer, resolution_note, resolution_photos,
  resolved_at, upvotes, created_at, updated_at,
  report_history ( status, note, updated_by, created_at )
`;

const COMMUNITY_SELECT = `
  external_id, title, category, address, city, lat, lng,
  report_count, status, urgency, primary_photo, upvoted_count,
  community_issue_reports (
    incident_reports ( reference_id )
  )
`;

function mapSupabaseReport(row: SupabaseReportRow): IncidentReport {
  const history: ReportHistoryItem[] = (row.report_history || [])
    .slice()
    .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
    .map((h) => ({
      status: h.status,
      timestamp: h.created_at,
      note: h.note,
      updatedBy: h.updated_by
    }));

  return {
    id: row.reference_id,
    type: row.type,
    category: row.category,
    title: row.title,
    description: row.description,
    location: {
      address: row.address,
      landmark: row.landmark ?? undefined,
      city: row.city,
      state: row.state,
      pincode: row.pincode ?? undefined,
      lat: row.lat ?? undefined,
      lng: row.lng ?? undefined
    },
    urgency: row.urgency,
    priorityScore: row.priority_score,
    status: row.status,
    officialGovStatus: row.official_gov_status,
    photos: row.photos ?? [],
    reporterName: row.reporter_name ?? undefined,
    reporterPhone: row.reporter_phone ?? undefined,
    reporterEmail: row.reporter_email ?? undefined,
    reportedFor: row.reported_for ?? undefined,
    assignedDepartment: row.assigned_department ?? undefined,
    assignedOfficer: row.assigned_officer ?? undefined,
    assignedTeam: row.assigned_team ?? undefined,
    resolutionNote: row.resolution_note ?? undefined,
    resolutionPhotos: row.resolution_photos ?? undefined,
    resolvedAt: row.resolved_at ?? undefined,
    slaDueAt: row.sla_due_at ?? calculateSlaDueAt(row.urgency, new Date(row.created_at)),
    escalated: Boolean(row.escalated),
    escalatedTo: row.escalated_to ?? undefined,
    escalatedAt: row.escalated_at ?? undefined,
    escalationReason: row.escalation_reason ?? undefined,
    citizenFeedback: row.citizen_feedback ?? undefined,
    sourceChannel: row.source_channel ?? 'web',
    upvotes: row.upvotes,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    history
  };
}

function mapSupabaseCommunity(row: SupabaseCommunityRow): CommunityIssue {
  const reportsIncluded: string[] = [];
  for (const link of row.community_issue_reports || []) {
    if (!link.incident_reports) continue;
    if (Array.isArray(link.incident_reports)) {
      for (const ir of link.incident_reports) {
        if (ir.reference_id) reportsIncluded.push(ir.reference_id);
      }
    } else if (link.incident_reports.reference_id) {
      reportsIncluded.push(link.incident_reports.reference_id);
    }
  }

  return {
    id: row.external_id,
    title: row.title,
    category: row.category,
    address: row.address,
    city: row.city,
    lat: row.lat,
    lng: row.lng,
    reportCount: row.report_count,
    status: row.status,
    urgency: row.urgency,
    primaryPhoto: row.primary_photo ?? undefined,
    reportsIncluded,
    upvotedCount: row.upvoted_count
  };
}

function parseReportCursor(cursor?: string): { priorityScore: number; createdAt: string; rowId: number } | null {
  if (!cursor) return null;
  const parts = cursor.split('|');
  if (parts.length !== 3) return null;
  const priorityScore = Number(parts[0]);
  const createdAt = parts[1];
  const rowId = Number(parts[2]);
  if (!Number.isFinite(priorityScore) || !Number.isFinite(rowId) || !createdAt) {
    return null;
  }
  return { priorityScore, createdAt, rowId };
}

function encodeReportCursor(row: Pick<SupabaseReportRow, 'priority_score' | 'created_at' | 'id'>): string {
  return `${row.priority_score}|${row.created_at}|${row.id}`;
}

// ============================================================================
// LOCAL JSON FALLBACK (Used only when Supabase env keys are not configured)
// ============================================================================

const initialSeedData: DatabaseSchema = {
  adminUsers: [
    {
      id: 'usr-admin-1',
      name: 'Rajesh Sharma (Nodal Officer)',
      email: 'admin@rakshak.gov.in',
      role: 'superadmin'
    },
    {
      id: 'usr-officer-2',
      name: 'Pooja Verma (Civic Dispatcher)',
      email: 'pooja.verma@rakshak.gov.in',
      role: 'dispatcher'
    }
  ],
  reports: [
    {
      id: 'RAK-2026-84920',
      type: 'civic',
      category: 'Potholes & Damaged Roads',
      title: 'Deep hazardous pothole near Madhyam Marg intersection',
      description:
        'Approximately 2.5 feet wide, 8 inches deep pothole right on the active lane causing severe two-wheeler skids.',
      location: {
        address: 'Near Madhyam Marg, Sector 3, Mansarovar',
        landmark: 'Opposite City Park Gate 2',
        city: 'Jaipur',
        state: 'Rajasthan',
        pincode: '302020',
        lat: 26.8528,
        lng: 75.7681
      },
      urgency: 'high',
      priorityScore: 78,
      status: 'Resolved',
      officialGovStatus: 'Resolved by Civic Body',
      photos: ['/sample-pothole-before.svg'],
      resolutionNote:
        'Ward 42 repair team inspected the road on 14 Oct. Asphalt patch work and leveling completed. Inspected by JDA junior engineer.',
      resolutionPhotos: ['/sample-pothole-after.svg'],
      resolvedAt: '2026-10-14T16:30:00Z',
      slaDueAt: '2026-10-13T09:15:00Z',
      reporterName: 'Sunil Mathur',
      reporterPhone: '+91-9829012345',
      upvotes: 14,
      assignedDepartment: 'Jaipur Development Authority (JDA) - Road Engineering Wing',
      assignedOfficer: 'Er. R. K. Meena',
      assignedTeam: 'JDA Ward 42 Rapid Asphalt Unit',
      sourceChannel: 'web',
      createdAt: '2026-10-12T09:15:00Z',
      updatedAt: '2026-10-14T16:30:00Z',
      history: [
        {
          status: 'Submitted',
          timestamp: '2026-10-12T09:15:00Z',
          note: 'Complaint registered by citizen with GPS location and photo.',
          updatedBy: 'System'
        },
        {
          status: 'Under Review',
          timestamp: '2026-10-12T11:45:00Z',
          note: 'Verified road location under JDA Mansarovar Division jurisdiction.',
          updatedBy: 'Pooja Verma (Dispatcher)'
        },
        {
          status: 'Assigned',
          timestamp: '2026-10-12T14:20:00Z',
          note: 'Assigned to Er. R. K. Meena (Road Maintenance Ward 42).',
          updatedBy: 'Rajesh Sharma (Admin)'
        },
        {
          status: 'In Progress',
          timestamp: '2026-10-13T10:00:00Z',
          note: 'Materials dispatched; asphalt patch work scheduled for morning shift.',
          updatedBy: 'Er. R. K. Meena'
        },
        {
          status: 'Resolved',
          timestamp: '2026-10-14T16:30:00Z',
          note: 'Pothole filled and rolled. After-photo uploaded to RAKSHAK for public verification.',
          updatedBy: 'Er. R. K. Meena'
        }
      ]
    },
    {
      id: 'RAK-2026-91042',
      type: 'civic',
      category: 'Electricity Faults & Dangling Wires',
      title: 'Sparking low-hanging transformer wire over pedestrian sidewalk',
      description:
        'A 440V distribution cable snapped during high winds and is dangling 4 feet above the walking path near the community school.',
      location: {
        address: 'Near Govt Senior Secondary School, C-Scheme',
        landmark: 'Subhash Marg Junction',
        city: 'Jaipur',
        state: 'Rajasthan',
        pincode: '302001',
        lat: 26.9084,
        lng: 75.8015
      },
      urgency: 'critical',
      priorityScore: 95,
      status: 'In Progress',
      officialGovStatus: 'Forwarded to Local Civic Authority',
      photos: [],
      slaDueAt: '2026-10-15T11:20:00Z',
      escalated: true,
      escalatedTo: 'Executive Engineer (JVVNL 1912 Emergency Feeder)',
      escalatedAt: '2026-10-15T08:05:00Z',
      escalationReason: 'High-voltage hazard near school corridor',
      reporterName: 'Anil Gupta',
      reporterPhone: '+91-9414098765',
      upvotes: 21,
      assignedDepartment: 'Jaipur Vidyut Vitran Nigam Ltd (JVVNL) Emergency Cell',
      assignedOfficer: 'Lineman Ashok Kumar',
      assignedTeam: 'JVVNL C-Scheme Feeder Crew',
      sourceChannel: 'voice',
      createdAt: '2026-10-15T07:20:00Z',
      updatedAt: '2026-10-15T08:10:00Z',
      history: [
        {
          status: 'Submitted',
          timestamp: '2026-10-15T07:20:00Z',
          note: 'Critical electricity hazard flagged. Dispatched immediate SMS alert.',
          updatedBy: 'System'
        },
        {
          status: 'Assigned',
          timestamp: '2026-10-15T07:35:00Z',
          note: 'Escalated to 1912 Emergency feeder substation C-Scheme.',
          updatedBy: 'Rajesh Sharma (Admin)'
        },
        {
          status: 'In Progress',
          timestamp: '2026-10-15T08:10:00Z',
          note: 'Substation isolated feeder line. Repair crew en route with ladder truck.',
          updatedBy: 'Lineman Ashok Kumar'
        }
      ]
    },
    {
      id: 'RAK-2026-38104',
      type: 'accident',
      category: 'Road Accident (Two-Wheeler / Pedestrian)',
      title: 'Two-wheeler collision at Ring Road slip road',
      description:
        'Motorbike slipped on loose gravel near intersection. Rider received arm abrasion. 112 was called by bystander.',
      location: {
        address: 'Ring Road Bypass near Durgapura Flyover',
        landmark: 'Pillar No. 44',
        city: 'Jaipur',
        state: 'Rajasthan',
        pincode: '302018',
        lat: 26.8488,
        lng: 75.7925
      },
      urgency: 'high',
      priorityScore: 82,
      status: 'Verified',
      officialGovStatus: 'Ready for Dispatch / Verification',
      photos: [],
      slaDueAt: '2026-10-16T08:45:00Z',
      reporterName: 'Vikas Choudhary',
      reporterPhone: '+91-9828011223',
      upvotes: 4,
      assignedDepartment: 'Traffic Police North Zone & Emergency Response Unit',
      assignedTeam: 'Traffic PCR-14',
      sourceChannel: 'web',
      createdAt: '2026-10-15T08:45:00Z',
      updatedAt: '2026-10-15T09:00:00Z',
      history: [
        {
          status: 'Submitted',
          timestamp: '2026-10-15T08:45:00Z',
          note: 'Accident reported with bystander testimony. Emergency 112 guidance shown to user.',
          updatedBy: 'System'
        },
        {
          status: 'Verified',
          timestamp: '2026-10-15T09:00:00Z',
          note: 'Verified with bystander phone check; traffic control notified for gravel clearance.',
          updatedBy: 'Pooja Verma (Dispatcher)'
        }
      ]
    },
    {
      id: 'RAK-2026-11940',
      type: 'civic',
      category: 'Open Manholes & Infrastructure Risks',
      title: 'Missing iron manhole cover on unlit street',
      description:
        'Stormwater manhole lid broken and missing for 3 days. Extremely dangerous at night for pedestrians and cyclists.',
      location: {
        address: 'Plot 12, Malviya Nagar Sector 4',
        landmark: 'Near Calgiri Hospital turn',
        city: 'Jaipur',
        state: 'Rajasthan',
        pincode: '302017',
        lat: 26.8535,
        lng: 75.8231
      },
      urgency: 'critical',
      priorityScore: 92,
      status: 'Submitted',
      officialGovStatus: 'Stored on RAKSHAK (Citizen Record)',
      photos: [],
      slaDueAt: '2026-10-15T13:10:00Z',
      reporterName: 'Meenakshi Jain',
      reporterPhone: '+91-9783055443',
      reportedFor: {
        isReportingForSomeoneElse: true,
        beneficiaryName: 'Babulal Jain (Elderly Father)',
        relationship: 'Daughter',
        contactNumber: '+91-9783055443',
        specialNeeds: 'Senior citizen walks daily on this street; cannot see uncovered ditch.'
      },
      upvotes: 18,
      sourceChannel: 'web',
      createdAt: '2026-10-15T09:10:00Z',
      updatedAt: '2026-10-15T09:10:00Z',
      history: [
        {
          status: 'Submitted',
          timestamp: '2026-10-15T09:10:00Z',
          note: 'Complaint filed on behalf of elderly resident with Family Assist.',
          updatedBy: 'System'
        }
      ]
    }
  ],
  communityIssues: [
    {
      id: 'com-jpr-1',
      title: 'Deep crater pothole causing accidents',
      category: 'Potholes & Damaged Roads',
      address: 'Madhyam Marg, Mansarovar',
      city: 'Jaipur',
      lat: 26.8528,
      lng: 75.7681,
      reportCount: 6,
      status: 'Resolved',
      urgency: 'high',
      reportsIncluded: ['RAK-2026-84920'],
      upvotedCount: 34
    },
    {
      id: 'com-jpr-2',
      title: 'Sparking exposed high-voltage cable',
      category: 'Electricity Faults & Dangling Wires',
      address: 'Subhash Marg, C-Scheme',
      city: 'Jaipur',
      lat: 26.9084,
      lng: 75.8015,
      reportCount: 4,
      status: 'In Progress',
      urgency: 'critical',
      reportsIncluded: ['RAK-2026-91042'],
      upvotedCount: 47
    },
    {
      id: 'com-jpr-3',
      title: 'Dangerous uncovered manhole on school route',
      category: 'Open Manholes & Infrastructure Risks',
      address: 'Calgiri Marg, Malviya Nagar',
      city: 'Jaipur',
      lat: 26.8535,
      lng: 75.8231,
      reportCount: 3,
      status: 'Submitted',
      urgency: 'critical',
      reportsIncluded: ['RAK-2026-11940'],
      upvotedCount: 29
    },
    {
      id: 'com-del-1',
      title: 'Broken streetlight row causing dark stretch',
      category: 'Broken Streetlights',
      address: 'Outer Circle, Connaught Place',
      city: 'New Delhi',
      lat: 28.6315,
      lng: 77.2167,
      reportCount: 5,
      status: 'Assigned',
      urgency: 'medium',
      reportsIncluded: [],
      upvotedCount: 19
    },
    {
      id: 'com-mum-1',
      title: 'Major water pipeline leakage flooding road',
      category: 'Water Leakage & Supply Issues',
      address: 'Near Linking Road, Bandra West',
      city: 'Mumbai',
      lat: 19.06,
      lng: 72.8362,
      reportCount: 8,
      status: 'In Progress',
      urgency: 'high',
      reportsIncluded: [],
      upvotedCount: 52
    }
  ],
  auditLogs: [
    {
      id: 'aud-1',
      timestamp: '2026-10-12T14:20:00Z',
      action: 'ASSIGN_REPORT',
      actor: 'Rajesh Sharma (Admin)',
      targetReportId: 'RAK-2026-84920',
      details: 'Assigned pothole report to JDA Road Maintenance Ward 42'
    },
    {
      id: 'aud-2',
      timestamp: '2026-10-14T16:30:00Z',
      action: 'RESOLVE_REPORT',
      actor: 'Er. R. K. Meena',
      targetReportId: 'RAK-2026-84920',
      details: 'Attached proof of resolution photo and marked status Resolved.'
    },
    {
      id: 'aud-3',
      timestamp: '2026-10-15T07:35:00Z',
      action: 'ESCALATE_CRITICAL',
      actor: 'Rajesh Sharma (Admin)',
      targetReportId: 'RAK-2026-91042',
      details: 'Critical electrical cable issue dispatched to 1912 Substation team.'
    }
  ]
};

export function readLocalDb(): DatabaseSchema {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(DB_FILE)) {
      fs.writeFileSync(DB_FILE, JSON.stringify(initialSeedData, null, 2), 'utf-8');
      return initialSeedData;
    }
    const content = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(content) as DatabaseSchema;
  } catch (err) {
    console.error('Error reading database file, using fallback in-memory seed:', err);
    return initialSeedData;
  }
}

export function writeLocalDb(data: DatabaseSchema): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const tempFile = `${DB_FILE}.tmp.${Date.now()}`;
    fs.writeFileSync(tempFile, JSON.stringify(data, null, 2), 'utf-8');
    fs.renameSync(tempFile, DB_FILE);
  } catch (err) {
    console.error('Error writing to database:', err);
  }
}

// ============================================================================
// PUBLIC ASYNC DATA ACCESS LAYER (Supabase Postgres + Local Fallback)
// ============================================================================

export async function getReportsPage(filter?: ReportFilterOptions): Promise<{
  reports: IncidentReport[];
  nextCursor: string | null;
}> {
  const limit = Math.min(200, Math.max(1, filter?.limit ?? 100));
  const supabase = getSupabaseAdmin();

  if (supabase) {
    let query = supabase
      .from('incident_reports')
      .select(REPORT_SELECT)
      .order('priority_score', { ascending: false })
      .order('created_at', { ascending: false })
      .order('id', { ascending: false })
      .order('created_at', { ascending: true, referencedTable: 'report_history' })
      .limit(limit + 1);

    if (filter?.type) {
      query = query.eq('type', filter.type);
    }
    if (filter?.status) {
      query = query.ilike('status', filter.status.trim());
    }
    if (filter?.category) {
      query = query.ilike('category', `%${filter.category.trim()}%`);
    }

    const parsedCursor = parseReportCursor(filter?.cursor);
    if (parsedCursor) {
      const { priorityScore, createdAt, rowId } = parsedCursor;
      query = query.or(
        `priority_score.lt.${priorityScore},and(priority_score.eq.${priorityScore},created_at.lt.${createdAt}),and(priority_score.eq.${priorityScore},created_at.eq.${createdAt},id.lt.${rowId})`
      );
    }

    const { data, error } = await query;
    if (error) {
      throw new Error(`Supabase getReportsPage failed: ${error.message}`);
    }

    const rows = (data || []) as unknown as SupabaseReportRow[];
    const hasMore = rows.length > limit;
    const pageRows = hasMore ? rows.slice(0, limit) : rows;
    const nextCursor = hasMore ? encodeReportCursor(pageRows[pageRows.length - 1]) : null;

    return {
      reports: pageRows.map(mapSupabaseReport),
      nextCursor
    };
  }

  const db = readLocalDb();
  let result = db.reports.slice();
  if (filter?.type) {
    result = result.filter((r) => r.type === filter.type);
  }
  if (filter?.status) {
    result = result.filter((r) => r.status.toLowerCase() === filter.status?.toLowerCase());
  }
  if (filter?.category) {
    result = result.filter((r) => r.category.toLowerCase().includes(filter.category!.toLowerCase()));
  }

  result.sort(
    (a, b) =>
      b.priorityScore - a.priorityScore ||
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  return {
    reports: result.slice(0, limit),
    nextCursor: null
  };
}

export async function getAllReports(filter?: ReportFilterOptions): Promise<IncidentReport[]> {
  const { reports } = await getReportsPage(filter);
  return reports;
}

export async function getReportById(id: string): Promise<IncidentReport | null> {
  const normalizedId = id.trim().toUpperCase();
  if (!normalizedId) return null;

  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { data, error } = await supabase
      .from('incident_reports')
      .select(REPORT_SELECT)
      .eq('reference_id', normalizedId)
      .order('created_at', { ascending: true, referencedTable: 'report_history' })
      .maybeSingle();

    if (error) {
      throw new Error(`Supabase getReportById failed: ${error.message}`);
    }

    return data ? mapSupabaseReport(data as unknown as SupabaseReportRow) : null;
  }

  const db = readLocalDb();
  const report = db.reports.find((r) => r.id.toUpperCase() === normalizedId);
  return report || null;
}

export async function createIncidentReport(
  reportInput: Omit<
    IncidentReport,
    'id' | 'createdAt' | 'updatedAt' | 'history' | 'priorityScore' | 'status' | 'officialGovStatus' | 'upvotes'
  >
): Promise<IncidentReport> {
  const isVulnerable = !!(reportInput.reportedFor?.isReportingForSomeoneElse || reportInput.type === 'accident');
  const priorityScore = calculatePriorityScore(reportInput.category, reportInput.urgency, isVulnerable);
  const slaDueAt = reportInput.slaDueAt || calculateSlaDueAt(reportInput.urgency);

  const supabase = getSupabaseAdmin();
  if (supabase) {
    for (let attempt = 0; attempt < 3; attempt++) {
      const referenceId = generateReferenceId();
      const { data, error } = await supabase.rpc('create_incident_report', {
        p_reference_id: referenceId,
        p_type: reportInput.type,
        p_category: reportInput.category,
        p_title: reportInput.title,
        p_description: reportInput.description,
        p_address: reportInput.location.address,
        p_landmark: reportInput.location.landmark ?? null,
        p_city: reportInput.location.city,
        p_state: reportInput.location.state,
        p_pincode: reportInput.location.pincode ?? null,
        p_lat: reportInput.location.lat ?? null,
        p_lng: reportInput.location.lng ?? null,
        p_urgency: reportInput.urgency,
        p_priority_score: priorityScore,
        p_photos: reportInput.photos ?? [],
        p_reporter_name: reportInput.reporterName ?? 'Citizen Reporter',
        p_reporter_phone: reportInput.reporterPhone ?? null,
        p_reporter_email: reportInput.reporterEmail ?? null,
        p_reported_for: reportInput.reportedFor ?? null
      });

      if (error) {
        if (error.code === '23505' && attempt < 2) {
          continue;
        }
        throw new Error(`Supabase createIncidentReport failed: ${error.message}`);
      }

      const created = data as unknown as SupabaseReportRow;
      await supabase
        .from('incident_reports')
        .update({
          sla_due_at: slaDueAt,
          source_channel: reportInput.sourceChannel || 'web'
        })
        .eq('reference_id', created.reference_id);

      const hydrated = await getReportById(created.reference_id);
      const finalReport = hydrated || mapSupabaseReport({ ...created, report_history: [] });
      emitRealtimeEvent('report:created', {
        id: finalReport.id,
        title: finalReport.title,
        category: finalReport.category,
        urgency: finalReport.urgency,
        city: finalReport.location.city
      });
      return finalReport;
    }
    throw new Error('Failed to generate unique reference ID');
  }

  const db = readLocalDb();
  const id = generateReferenceId();
  const now = new Date().toISOString();

  const newReport: IncidentReport = {
    ...reportInput,
    id,
    priorityScore,
    status: 'Submitted',
    officialGovStatus: 'Stored on RAKSHAK (Citizen Record)',
    slaDueAt,
    escalated: false,
    sourceChannel: reportInput.sourceChannel || 'web',
    upvotes: 1,
    createdAt: now,
    updatedAt: now,
    history: [
      {
        status: 'Submitted',
        timestamp: now,
        note: 'Report created successfully on RAKSHAK secure repository.',
        updatedBy: reportInput.reporterName || 'Citizen'
      }
    ]
  };

  db.reports.unshift(newReport);

  db.auditLogs.unshift({
    id: `aud-${Date.now()}`,
    timestamp: now,
    action: 'CREATE_REPORT',
    actor: reportInput.reporterName || 'Citizen',
    targetReportId: id,
    details: `Filed ${newReport.type} report (${newReport.sourceChannel}): ${newReport.category} at ${newReport.location.address}`
  });

  const matchingIssue = db.communityIssues.find(
    (ci) =>
      ci.city.toLowerCase() === newReport.location.city.toLowerCase() &&
      ci.category.toLowerCase() === newReport.category.toLowerCase()
  );

  if (matchingIssue) {
    matchingIssue.reportCount += 1;
    matchingIssue.upvotedCount += 1;
    if (!matchingIssue.reportsIncluded.includes(id)) {
      matchingIssue.reportsIncluded.push(id);
    }
  } else if (newReport.location.lat && newReport.location.lng) {
    db.communityIssues.push({
      id: `com-${Date.now()}`,
      title: newReport.title,
      category: newReport.category,
      address: newReport.location.address,
      city: newReport.location.city,
      lat: newReport.location.lat,
      lng: newReport.location.lng,
      reportCount: 1,
      status: 'Submitted',
      urgency: newReport.urgency,
      reportsIncluded: [id],
      upvotedCount: 1
    });
  }

  writeLocalDb(db);
  emitRealtimeEvent('report:created', {
    id: newReport.id,
    title: newReport.title,
    category: newReport.category,
    urgency: newReport.urgency,
    city: newReport.location.city
  });
  return newReport;
}

export async function updateReportStatus(
  id: string,
  updates: {
    status?: ReportStatus;
    officialGovStatus?: OfficialGovStatus;
    assignedDepartment?: string;
    assignedOfficer?: string;
    assignedTeam?: string;
    resolutionNote?: string;
    resolutionPhotos?: string[];
  },
  actor: string
): Promise<IncidentReport | null> {
  const normalizedId = id.trim().toUpperCase();
  const supabase = getSupabaseAdmin();

  if (supabase) {
    const { data, error } = await supabase.rpc('update_report_status', {
      p_reference_id: normalizedId,
      p_status: updates.status ?? null,
      p_official_gov_status: updates.officialGovStatus ?? null,
      p_assigned_department: updates.assignedDepartment ?? null,
      p_assigned_officer: updates.assignedOfficer ?? null,
      p_resolution_note: updates.resolutionNote ?? null,
      p_resolution_photos: updates.resolutionPhotos ?? null,
      p_actor: actor
    });

    if (error) {
      throw new Error(`Supabase updateReportStatus failed: ${error.message}`);
    }

    if (!data) return null;
    const updatedRow = data as unknown as SupabaseReportRow;
    if (!updatedRow.reference_id) return null;

    if (updates.assignedTeam) {
      await supabase
        .from('incident_reports')
        .update({ assigned_team: updates.assignedTeam })
        .eq('reference_id', updatedRow.reference_id);
    }

    const hydrated = await getReportById(updatedRow.reference_id);
    if (hydrated) {
      emitRealtimeEvent('report:updated', {
        id: hydrated.id,
        status: hydrated.status,
        officialGovStatus: hydrated.officialGovStatus,
        actor
      });
    }
    return hydrated;
  }

  const db = readLocalDb();
  const index = db.reports.findIndex((r) => r.id.toUpperCase() === normalizedId);
  if (index === -1) return null;

  const now = new Date().toISOString();
  const target = db.reports[index];

  if (updates.status) target.status = updates.status;
  if (updates.officialGovStatus) target.officialGovStatus = updates.officialGovStatus;
  if (updates.assignedDepartment) target.assignedDepartment = updates.assignedDepartment;
  if (updates.assignedOfficer) target.assignedOfficer = updates.assignedOfficer;
  if (updates.assignedTeam) target.assignedTeam = updates.assignedTeam;
  if (updates.resolutionNote) target.resolutionNote = updates.resolutionNote;
  if (updates.resolutionPhotos) target.resolutionPhotos = updates.resolutionPhotos;

  if (updates.status === 'Resolved' && !target.resolvedAt) {
    target.resolvedAt = now;
  }

  target.updatedAt = now;
  target.history.push({
    status: target.status,
    timestamp: now,
    note: updates.resolutionNote || `Status updated to ${target.status} by ${actor}`,
    updatedBy: actor
  });

  db.auditLogs.unshift({
    id: `aud-${Date.now()}`,
    timestamp: now,
    action: 'STATUS_UPDATE',
    actor,
    targetReportId: target.id,
    details: `Updated report ${target.id} to ${target.status}. ${updates.resolutionNote || ''}`
  });

  const linkedIssue = db.communityIssues.find((ci) => ci.reportsIncluded.includes(target.id));
  if (linkedIssue && updates.status) {
    linkedIssue.status = updates.status;
  }

  writeLocalDb(db);
  emitRealtimeEvent('report:updated', {
    id: target.id,
    status: target.status,
    officialGovStatus: target.officialGovStatus,
    actor
  });
  return target;
}

export async function escalateReport(
  id: string,
  reason: string,
  actor = 'Citizen Escalation'
): Promise<IncidentReport | null> {
  const normalizedId = id.trim().toUpperCase();
  const now = new Date().toISOString();
  const supervisor = 'Nodal Supervisor & Municipal Escalation Cell';
  const supabase = getSupabaseAdmin();

  if (supabase) {
    const existing = await getReportById(normalizedId);
    if (!existing) return null;

    const nextScore = Math.min(100, existing.priorityScore + 15);
    const { data: rowData, error } = await supabase
      .from('incident_reports')
      .update({
        escalated: true,
        escalated_to: supervisor,
        escalated_at: now,
        escalation_reason: reason,
        priority_score: nextScore,
        updated_at: now
      })
      .eq('reference_id', normalizedId)
      .select('id')
      .maybeSingle();

    if (error || !rowData) return null;

    await supabase.from('report_history').insert({
      report_id: rowData.id,
      status: existing.status,
      note: `Escalated to ${supervisor}. Reason: ${reason}`,
      updated_by: actor,
      created_at: now
    });

    await supabase.from('audit_logs').insert({
      external_id: `aud-${Date.now()}`,
      report_id: rowData.id,
      target_reference_id: normalizedId,
      action: 'ESCALATE_REPORT',
      actor,
      details: `Escalated ${normalizedId} to ${supervisor}: ${reason}`,
      created_at: now
    });

    const updated = await getReportById(normalizedId);
    if (updated) {
      emitRealtimeEvent('report:escalated', { id: updated.id, escalatedTo: supervisor });
    }
    return updated;
  }

  const db = readLocalDb();
  const target = db.reports.find((r) => r.id.toUpperCase() === normalizedId);
  if (!target) return null;

  target.escalated = true;
  target.escalatedTo = supervisor;
  target.escalatedAt = now;
  target.escalationReason = reason;
  target.priorityScore = Math.min(100, target.priorityScore + 15);
  target.updatedAt = now;
  target.history.push({
    status: target.status,
    timestamp: now,
    note: `Escalated to ${supervisor}. Reason: ${reason}`,
    updatedBy: actor
  });

  db.auditLogs.unshift({
    id: `aud-${Date.now()}`,
    timestamp: now,
    action: 'ESCALATE_REPORT',
    actor,
    targetReportId: target.id,
    details: `Escalated ${target.id} to ${supervisor}: ${reason}`
  });

  writeLocalDb(db);
  emitRealtimeEvent('report:escalated', { id: target.id, escalatedTo: supervisor });
  return target;
}

export async function submitCitizenFeedback(
  id: string,
  rating: number,
  comment: string
): Promise<IncidentReport | null> {
  const normalizedId = id.trim().toUpperCase();
  const now = new Date().toISOString();
  const feedback: CitizenFeedback = {
    rating: Math.min(5, Math.max(1, Math.round(rating))),
    comment: comment.trim(),
    submittedAt: now
  };

  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { data, error } = await supabase
      .from('incident_reports')
      .update({ citizen_feedback: feedback, updated_at: now })
      .eq('reference_id', normalizedId)
      .select('reference_id')
      .maybeSingle();
    if (error || !data) return null;
    return await getReportById(normalizedId);
  }

  const db = readLocalDb();
  const target = db.reports.find((r) => r.id.toUpperCase() === normalizedId);
  if (!target) return null;

  target.citizenFeedback = feedback;
  target.updatedAt = now;
  writeLocalDb(db);
  return target;
}

export async function getCommunityIssues(): Promise<CommunityIssue[]> {
  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { data, error } = await supabase
      .from('community_issues')
      .select(COMMUNITY_SELECT)
      .order('upvoted_count', { ascending: false })
      .order('report_count', { ascending: false })
      .order('id', { ascending: true });

    if (error) {
      throw new Error(`Supabase getCommunityIssues failed: ${error.message}`);
    }

    return ((data || []) as unknown as SupabaseCommunityRow[]).map(mapSupabaseCommunity);
  }

  const db = readLocalDb();
  return db.communityIssues;
}

export async function upvoteCommunityIssue(issueId: string): Promise<CommunityIssue | null> {
  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { data, error } = await supabase.rpc('upvote_community_issue', {
      p_external_id: issueId
    });

    if (error) {
      throw new Error(`Supabase upvoteCommunityIssue failed: ${error.message}`);
    }

    const row = data as unknown as SupabaseCommunityRow | null;
    if (!row || !row.external_id) return null;

    const { data: hydrated, error: fetchError } = await supabase
      .from('community_issues')
      .select(COMMUNITY_SELECT)
      .eq('external_id', row.external_id)
      .maybeSingle();

    const mapped =
      fetchError || !hydrated
        ? mapSupabaseCommunity(row)
        : mapSupabaseCommunity(hydrated as unknown as SupabaseCommunityRow);
    emitRealtimeEvent('community:upvoted', { id: mapped.id, upvotedCount: mapped.upvotedCount });
    return mapped;
  }

  const db = readLocalDb();
  const issue = db.communityIssues.find((i) => i.id === issueId);
  if (!issue) return null;

  issue.upvotedCount += 1;
  writeLocalDb(db);
  emitRealtimeEvent('community:upvoted', { id: issue.id, upvotedCount: issue.upvotedCount });
  return issue;
}

export async function getAuditLogs(): Promise<AuditLogEntry[]> {
  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { data, error } = await supabase
      .from('audit_logs')
      .select('external_id, target_reference_id, action, actor, details, created_at')
      .order('created_at', { ascending: false })
      .order('id', { ascending: false })
      .limit(50);

    if (error) {
      throw new Error(`Supabase getAuditLogs failed: ${error.message}`);
    }

    return ((data || []) as unknown as SupabaseAuditLogRow[]).map((row) => ({
      id: row.external_id,
      timestamp: row.created_at,
      action: row.action,
      actor: row.actor,
      targetReportId: row.target_reference_id ?? undefined,
      details: row.details
    }));
  }

  const db = readLocalDb();
  return db.auditLogs.slice(0, 50);
}

export async function getAdminStats(): Promise<AdminStatsSummary> {
  const allReports = await getAllReports({ limit: 200 });
  const categoryCounts: Record<string, number> = {};
  for (const rep of allReports) {
    categoryCounts[rep.category] = (categoryCounts[rep.category] || 0) + 1;
  }

  return {
    total: allReports.length,
    submitted: allReports.filter((r) => r.status === 'Submitted').length,
    underReview: allReports.filter((r) => r.status === 'Under Review').length,
    verified: allReports.filter((r) => r.status === 'Verified').length,
    assigned: allReports.filter((r) => r.status === 'Assigned').length,
    inProgress: allReports.filter((r) => r.status === 'In Progress').length,
    resolved: allReports.filter((r) => r.status === 'Resolved').length,
    closed: allReports.filter((r) => r.status === 'Closed').length,
    critical: allReports.filter((r) => r.urgency === 'critical').length,
    accidents: allReports.filter((r) => r.type === 'accident').length,
    overdue: allReports.filter((r) => isReportOverdue(r)).length,
    escalated: allReports.filter((r) => r.escalated).length,
    categoryCounts
  };
}
