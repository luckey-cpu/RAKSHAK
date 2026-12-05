import fs from 'fs';
import path from 'path';
import { hashPassword, verifyPassword } from './auth';
import { getAllReports, isReportOverdue } from './db';
import { initialDisasterAlerts } from './rakshak2-data';
import { emitRealtimeEvent } from './realtime';
import {
  DisasterAlert,
  NotificationItem,
  PlatformUser,
  RescueTask,
  SosAlert,
  TrustedContact,
  UserRole,
  VolunteerProfile
} from './types';

interface StoredPlatformUser extends PlatformUser {
  passwordHash: string;
}

interface Rakshak2Schema {
  users: StoredPlatformUser[];
  trustedContacts: TrustedContact[];
  sosAlerts: SosAlert[];
  volunteers: VolunteerProfile[];
  rescueTasks: RescueTask[];
  disasterAlerts: DisasterAlert[];
  notifications: NotificationItem[];
}

const DATA_DIR = path.join(process.cwd(), 'data');
const R2_FILE = path.join(DATA_DIR, 'rakshak2_store.json');

function createInitialR2Seed(): Rakshak2Schema {
  return {
    users: [
      {
        id: 'usr-admin-1',
        name: 'Rajesh Sharma (Nodal Officer)',
        email: 'admin@rakshak.gov.in',
        passwordHash: hashPassword('RakshakAdmin@2026!'),
        phone: '+91-9829000112',
        city: 'Jaipur',
        role: 'admin',
        verified: true,
        createdAt: '2026-10-01T08:00:00Z'
      },
      {
        id: 'usr-coord-1',
        name: 'Pooja Verma (Response Coordinator)',
        email: 'coordinator@rakshak.gov.in',
        passwordHash: hashPassword('Coordinator@2026!'),
        phone: '+91-9829000108',
        city: 'Jaipur',
        role: 'coordinator',
        verified: true,
        createdAt: '2026-10-01T08:00:00Z'
      },
      {
        id: 'usr-vol-1',
        name: 'Aarav Rathore (Civil Defence Volunteer)',
        email: 'volunteer@rakshak.gov.in',
        passwordHash: hashPassword('Volunteer@2026!'),
        phone: '+91-9829000199',
        city: 'Jaipur',
        role: 'volunteer',
        verified: true,
        createdAt: '2026-10-05T09:00:00Z'
      },
      {
        id: 'usr-cit-1',
        name: 'Ananya Sharma (Citizen)',
        email: 'citizen@rakshak.in',
        passwordHash: hashPassword('Citizen@2026!'),
        phone: '+91-9829011122',
        city: 'Jaipur',
        role: 'citizen',
        verified: true,
        createdAt: '2026-10-10T10:00:00Z'
      }
    ],
    trustedContacts: [
      {
        id: 'tc-1',
        userId: 'usr-cit-1',
        name: 'Ramesh Sharma (Father)',
        phone: '+91-9829055001',
        relationship: 'Parent',
        notifyBySms: true,
        notifyByWhatsapp: true,
        createdAt: '2026-10-10T10:30:00Z'
      },
      {
        id: 'tc-2',
        userId: 'usr-cit-1',
        name: 'Kavita Sharma (Sister)',
        phone: '+91-9829055002',
        relationship: 'Sibling',
        notifyBySms: true,
        notifyByWhatsapp: true,
        createdAt: '2026-10-10T10:35:00Z'
      }
    ],
    sosAlerts: [],
    volunteers: [
      {
        id: 'vol-1',
        userId: 'usr-vol-1',
        name: 'Aarav Rathore',
        phone: '+91-9829000199',
        email: 'volunteer@rakshak.gov.in',
        city: 'Jaipur',
        organization: 'Rajasthan Civil Defence Corps (Verified)',
        verifiedOrg: true,
        skills: ['First Aid & CPR', 'Traffic Crowd Support', 'Flood Relief'],
        resources: ['First Aid Kit', 'Two-Wheeler', 'Reflective Jackets'],
        availability: 'available',
        trainedForHazard: true,
        createdAt: '2026-10-05T09:00:00Z'
      },
      {
        id: 'vol-2',
        name: 'Dr. Neha Kulkarni',
        phone: '+91-9820112233',
        email: 'neha.k@redcross-demo.org',
        city: 'Mumbai',
        organization: 'Indian Red Cross Society — West Chapter',
        verifiedOrg: true,
        skills: ['Emergency Trauma Care', 'Triage Support', 'Multilingual Outreach'],
        resources: ['Trauma Kit', 'ORS & Water Packs'],
        availability: 'available',
        trainedForHazard: true,
        createdAt: '2026-10-08T11:00:00Z'
      },
      {
        id: 'vol-3',
        name: 'Kabir Malhotra',
        phone: '+91-9811223344',
        email: 'kabir.m@communityhelp.in',
        city: 'New Delhi',
        organization: 'Delhi Neighbourhood Relief Network',
        verifiedOrg: false,
        skills: ['Water & Food Distribution', 'Shelter Coordination'],
        resources: ['Hatchback Car', 'Portable Power Banks'],
        availability: 'on_duty',
        trainedForHazard: false,
        createdAt: '2026-10-12T12:00:00Z'
      }
    ],
    rescueTasks: [
      {
        id: 'tsk-1',
        title: 'Distribute ORS & drinking water at Mansarovar Sector 5 Relief Hall',
        description:
          'Coordinate clean water packets and assist senior citizens arriving at the relief shelter.',
        category: 'Shelter & Relief Support',
        city: 'Jaipur',
        address: 'Sector 5 Community Centre, Mansarovar, Jaipur',
        riskLevel: 'low',
        status: 'Open',
        requiredSkills: ['Shelter Coordination', 'First Aid & CPR'],
        createdAt: '2026-12-05T07:00:00Z',
        updatedAt: '2026-12-05T07:00:00Z'
      },
      {
        id: 'tsk-2',
        title: 'Assist municipal traffic barricading around Durgapura waterlogged underpass',
        description:
          'Trained civil defence volunteer support to guide commuters away from submerged lanes (safe perimeter only).',
        category: 'Safe Perimeter Guidance',
        city: 'Jaipur',
        address: 'Durgapura Flyover Slip Road, Jaipur',
        riskLevel: 'medium',
        status: 'Assigned',
        assignedVolunteerId: 'vol-1',
        assignedVolunteerName: 'Aarav Rathore',
        assignedBy: 'Pooja Verma (Response Coordinator)',
        requiredSkills: ['Traffic Crowd Support'],
        createdAt: '2026-12-05T08:00:00Z',
        updatedAt: '2026-12-05T08:30:00Z'
      },
      {
        id: 'tsk-3',
        title: 'RESTRICTED: Live 440V wire isolation & transformer repair (C-Scheme)',
        description:
          'Restricted strictly to certified JVVNL electrical line crew & trained emergency teams. Untrained volunteers must NOT enter.',
        category: 'Electrical Hazard Response',
        city: 'Jaipur',
        address: 'Subhash Marg Junction, C-Scheme, Jaipur',
        riskLevel: 'high_restricted',
        status: 'Open',
        requiredSkills: ['Certified Electrical / Hazard Unit'],
        createdAt: '2026-12-05T08:45:00Z',
        updatedAt: '2026-12-05T08:45:00Z'
      }
    ],
    disasterAlerts: initialDisasterAlerts,
    notifications: [
      {
        id: 'not-1',
        targetRole: 'all',
        title: 'IMD Orange Alert Active for Jaipur Division',
        message: 'Heavy rain & urban waterlogging advisory issued. Avoid submerged underpasses.',
        severity: 'warning',
        read: false,
        createdAt: '2026-12-05T08:30:00Z'
      },
      {
        id: 'not-2',
        targetRole: 'admin',
        reportId: 'RAK-2026-91042',
        title: 'Escalated Critical Hazard: C-Scheme Live Wire',
        message: 'Report RAK-2026-91042 requires ongoing JVVNL feeder verification.',
        severity: 'critical',
        read: false,
        createdAt: '2026-12-05T08:15:00Z'
      }
    ]
  };
}

function readR2Store(): Rakshak2Schema {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(R2_FILE)) {
      const seed = createInitialR2Seed();
      fs.writeFileSync(R2_FILE, JSON.stringify(seed, null, 2), 'utf-8');
      return seed;
    }
    const content = fs.readFileSync(R2_FILE, 'utf-8');
    return JSON.parse(content) as Rakshak2Schema;
  } catch (err) {
    console.error('Error reading rakshak2_store.json, using seed:', err);
    return createInitialR2Seed();
  }
}

function writeR2Store(data: Rakshak2Schema): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const tmp = `${R2_FILE}.tmp.${Date.now()}`;
    fs.writeFileSync(tmp, JSON.stringify(data, null, 2), 'utf-8');
    fs.renameSync(tmp, R2_FILE);
  } catch (err) {
    console.error('Error writing rakshak2_store.json:', err);
  }
}

function toPublicUser(u: StoredPlatformUser): PlatformUser {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    phone: u.phone,
    city: u.city,
    role: u.role,
    verified: u.verified,
    createdAt: u.createdAt
  };
}

// ============================================================================
// USERS & PROFILE
// ============================================================================

export function authenticatePlatformUser(
  email: string,
  password: string
): PlatformUser | null {
  const store = readR2Store();
  const normalized = email.trim().toLowerCase();
  const user = store.users.find((u) => u.email.toLowerCase() === normalized);
  if (!user) return null;
  if (!verifyPassword(password, user.passwordHash)) return null;
  return toPublicUser(user);
}

export function registerPlatformUser(input: {
  name: string;
  email: string;
  password: string;
  phone?: string;
  city?: string;
  role?: 'citizen' | 'volunteer';
}): PlatformUser {
  const store = readR2Store();
  const normalized = input.email.trim().toLowerCase();
  if (store.users.some((u) => u.email.toLowerCase() === normalized)) {
    throw new Error('An account with this email already exists.');
  }

  const safeRole: UserRole = input.role === 'volunteer' ? 'volunteer' : 'citizen';
  const created: StoredPlatformUser = {
    id: `usr-${Date.now()}`,
    name: input.name.trim(),
    email: normalized,
    passwordHash: hashPassword(input.password),
    phone: input.phone?.trim(),
    city: input.city?.trim() || 'Jaipur',
    role: safeRole,
    verified: true,
    createdAt: new Date().toISOString()
  };

  store.users.push(created);
  writeR2Store(store);
  return toPublicUser(created);
}

export function getPlatformUserById(userId: string): PlatformUser | null {
  const store = readR2Store();
  const user = store.users.find((u) => u.id === userId);
  return user ? toPublicUser(user) : null;
}

export function updatePlatformUserProfile(
  userId: string,
  updates: { name?: string; phone?: string; city?: string }
): PlatformUser | null {
  const store = readR2Store();
  const user = store.users.find((u) => u.id === userId);
  if (!user) return null;

  if (updates.name?.trim()) user.name = updates.name.trim();
  if (updates.phone !== undefined) user.phone = updates.phone.trim() || undefined;
  if (updates.city?.trim()) user.city = updates.city.trim();

  writeR2Store(store);
  return toPublicUser(user);
}

// ============================================================================
// TRUSTED CONTACTS & FAMILY SOS
// ============================================================================

export function getTrustedContacts(userId: string): TrustedContact[] {
  const store = readR2Store();
  return store.trustedContacts.filter((c) => c.userId === userId);
}

export function addTrustedContact(input: {
  userId: string;
  name: string;
  phone: string;
  relationship: string;
  email?: string;
  notifyBySms?: boolean;
  notifyByWhatsapp?: boolean;
}): TrustedContact {
  const store = readR2Store();
  const contact: TrustedContact = {
    id: `tc-${Date.now()}`,
    userId: input.userId,
    name: input.name.trim(),
    phone: input.phone.trim(),
    relationship: input.relationship.trim(),
    email: input.email?.trim() || undefined,
    notifyBySms: input.notifyBySms ?? true,
    notifyByWhatsapp: input.notifyByWhatsapp ?? true,
    createdAt: new Date().toISOString()
  };
  store.trustedContacts.unshift(contact);
  writeR2Store(store);
  return contact;
}

export function deleteTrustedContact(userId: string, contactId: string): boolean {
  const store = readR2Store();
  const before = store.trustedContacts.length;
  store.trustedContacts = store.trustedContacts.filter(
    (c) => !(c.id === contactId && c.userId === userId)
  );
  if (store.trustedContacts.length === before) return false;
  writeR2Store(store);
  return true;
}

export function getSosAlerts(userId?: string): SosAlert[] {
  const store = readR2Store();
  const list = userId
    ? store.sosAlerts.filter((s) => s.userId === userId)
    : store.sosAlerts;
  return list.slice(0, 25);
}

export function createSosAlert(input: {
  userId: string;
  userName: string;
  message: string;
  shareLocation: boolean;
  lat?: number;
  lng?: number;
  city?: string;
  contactsNotified: string[];
}): SosAlert {
  const store = readR2Store();
  const alert: SosAlert = {
    id: `sos-${Date.now()}`,
    userId: input.userId,
    userName: input.userName,
    message: input.message,
    shareLocation: input.shareLocation,
    lat: input.shareLocation ? input.lat : undefined,
    lng: input.shareLocation ? input.lng : undefined,
    city: input.city,
    status: input.contactsNotified.length > 0 ? 'Dispatched' : 'Prepared',
    contactsNotified: input.contactsNotified,
    createdAt: new Date().toISOString()
  };

  store.sosAlerts.unshift(alert);
  store.notifications.unshift({
    id: `not-${Date.now()}`,
    targetRole: 'coordinator',
    title: `Family SOS Triggered by ${input.userName}`,
    message: `${input.contactsNotified.length} trusted contact(s) notified. Official 112 dial prompt shown.`,
    severity: 'critical',
    read: false,
    createdAt: alert.createdAt
  });
  writeR2Store(store);

  emitRealtimeEvent('sos:triggered', {
    id: alert.id,
    userName: alert.userName,
    city: alert.city || 'Unknown',
    contactsCount: alert.contactsNotified.length
  });
  return alert;
}

// ============================================================================
// VOLUNTEERS & RESCUE COORDINATION
// ============================================================================

export function getVolunteers(city?: string): VolunteerProfile[] {
  const store = readR2Store();
  if (!city || city === 'All') return store.volunteers;
  return store.volunteers.filter((v) => v.city.toLowerCase() === city.toLowerCase());
}

export function registerVolunteer(input: {
  userId?: string;
  name: string;
  phone: string;
  email: string;
  city: string;
  organization: string;
  skills: string[];
  resources: string[];
  trainedForHazard: boolean;
}): VolunteerProfile {
  const store = readR2Store();
  const profile: VolunteerProfile = {
    id: `vol-${Date.now()}`,
    userId: input.userId,
    name: input.name.trim(),
    phone: input.phone.trim(),
    email: input.email.trim().toLowerCase(),
    city: input.city.trim(),
    organization: input.organization.trim() || 'Independent Citizen Volunteer',
    verifiedOrg: false,
    skills: input.skills,
    resources: input.resources,
    availability: 'available',
    trainedForHazard: input.trainedForHazard,
    createdAt: new Date().toISOString()
  };

  store.volunteers.unshift(profile);
  writeR2Store(store);
  emitRealtimeEvent('volunteer:registered', { id: profile.id, name: profile.name, city: profile.city });
  return profile;
}

export function updateVolunteerAvailability(
  volunteerId: string,
  availability: VolunteerProfile['availability']
): VolunteerProfile | null {
  const store = readR2Store();
  const target = store.volunteers.find((v) => v.id === volunteerId);
  if (!target) return null;
  target.availability = availability;
  writeR2Store(store);
  return target;
}

export function getRescueTasks(city?: string): RescueTask[] {
  const store = readR2Store();
  if (!city || city === 'All') return store.rescueTasks;
  return store.rescueTasks.filter((t) => t.city.toLowerCase() === city.toLowerCase());
}

export function createRescueTask(input: {
  title: string;
  description: string;
  category: string;
  city: string;
  address: string;
  riskLevel: RescueTask['riskLevel'];
  requiredSkills: string[];
}): RescueTask {
  const store = readR2Store();
  const now = new Date().toISOString();
  const task: RescueTask = {
    id: `tsk-${Date.now()}`,
    title: input.title.trim(),
    description: input.description.trim(),
    category: input.category.trim(),
    city: input.city.trim(),
    address: input.address.trim(),
    riskLevel: input.riskLevel,
    status: 'Open',
    requiredSkills: input.requiredSkills,
    createdAt: now,
    updatedAt: now
  };
  store.rescueTasks.unshift(task);
  writeR2Store(store);
  emitRealtimeEvent('task:updated', { id: task.id, status: task.status, title: task.title });
  return task;
}

export function assignRescueTask(
  taskId: string,
  volunteerId: string,
  coordinatorName: string
): { task?: RescueTask; error?: string } {
  const store = readR2Store();
  const task = store.rescueTasks.find((t) => t.id === taskId);
  if (!task) return { error: 'Task not found' };

  const volunteer = store.volunteers.find((v) => v.id === volunteerId);
  if (!volunteer) return { error: 'Volunteer not found' };

  if (task.riskLevel === 'high_restricted' && !volunteer.trainedForHazard) {
    return {
      error:
        'Safety Restriction: Untrained volunteers cannot be assigned to high-risk hazard tasks. Only certified hazard-trained responders or official agencies may handle this.'
    };
  }

  task.assignedVolunteerId = volunteer.id;
  task.assignedVolunteerName = volunteer.name;
  task.assignedBy = coordinatorName;
  task.status = 'Assigned';
  task.updatedAt = new Date().toISOString();
  volunteer.availability = 'on_duty';

  store.notifications.unshift({
    id: `not-${Date.now()}`,
    targetRole: 'volunteer',
    title: `New Safe Relief Task Assigned: ${task.title}`,
    message: `Assigned to ${volunteer.name} by ${coordinatorName}.`,
    severity: 'info',
    read: false,
    createdAt: task.updatedAt
  });

  writeR2Store(store);
  emitRealtimeEvent('task:updated', {
    id: task.id,
    status: task.status,
    assignedVolunteerName: volunteer.name
  });
  return { task };
}

export function updateRescueTaskStatus(
  taskId: string,
  status: RescueTask['status']
): RescueTask | null {
  const store = readR2Store();
  const task = store.rescueTasks.find((t) => t.id === taskId);
  if (!task) return null;
  task.status = status;
  task.updatedAt = new Date().toISOString();
  if (status === 'Completed' && task.assignedVolunteerId) {
    const vol = store.volunteers.find((v) => v.id === task.assignedVolunteerId);
    if (vol) vol.availability = 'available';
  }
  writeR2Store(store);
  emitRealtimeEvent('task:updated', { id: task.id, status: task.status });
  return task;
}

// ============================================================================
// DISASTER ALERTS & NOTIFICATIONS
// ============================================================================

export function getDisasterAlerts(filters?: { city?: string; activeOnly?: boolean }): DisasterAlert[] {
  const store = readR2Store();
  return store.disasterAlerts.filter((a) => {
    if (filters?.activeOnly && !a.active) return false;
    if (filters?.city && filters.city !== 'All') {
      return a.city.toLowerCase() === filters.city.toLowerCase();
    }
    return true;
  });
}

export function createDisasterAlert(input: {
  type: DisasterAlert['type'];
  severity: DisasterAlert['severity'];
  title: string;
  description: string;
  affectedAreas: string[];
  city: string;
  state: string;
  sourceName: string;
  guidance: string[];
}): DisasterAlert {
  const store = readR2Store();
  const now = new Date();
  const alert: DisasterAlert = {
    id: `alt-${Date.now()}`,
    type: input.type,
    severity: input.severity,
    title: input.title.trim(),
    description: input.description.trim(),
    affectedAreas: input.affectedAreas,
    city: input.city.trim(),
    state: input.state.trim(),
    sourceName: input.sourceName.trim(),
    issuedAt: now.toISOString(),
    expiresAt: new Date(now.getTime() + 24 * 3600 * 1000).toISOString(),
    guidance: input.guidance,
    shelters: [],
    active: true,
    isSampleReference: false
  };
  store.disasterAlerts.unshift(alert);
  store.notifications.unshift({
    id: `not-${Date.now()}`,
    targetRole: 'all',
    title: `${alert.severity.toUpperCase()}: ${alert.title}`,
    message: `${alert.city} — Source: ${alert.sourceName}`,
    severity: alert.severity === 'emergency' || alert.severity === 'warning' ? 'critical' : 'warning',
    read: false,
    createdAt: alert.issuedAt
  });
  writeR2Store(store);
  emitRealtimeEvent('alert:created', {
    id: alert.id,
    title: alert.title,
    city: alert.city,
    severity: alert.severity
  });
  return alert;
}

export function getNotifications(role?: UserRole): NotificationItem[] {
  const store = readR2Store();
  return store.notifications
    .filter((n) => !role || n.targetRole === 'all' || n.targetRole === role || role === 'admin')
    .slice(0, 20);
}

// ============================================================================
// ANALYTICS & RISK HEATMAP AGGREGATION
// ============================================================================

export async function getAnalyticsSummary(filters?: {
  category?: string;
  timeframe?: 'daily' | 'weekly' | 'monthly';
}) {
  const reports = await getAllReports({ limit: 200 });
  const filtered = reports.filter((r) => {
    if (!filters?.category || filters.category === 'All') return true;
    return r.category.toLowerCase().includes(filters.category.toLowerCase());
  });

  const byCategory: Record<string, number> = {};
  const byCity: Record<string, number> = {};
  const byStatus: Record<string, number> = {};

  for (const r of filtered) {
    byCategory[r.category] = (byCategory[r.category] || 0) + 1;
    byCity[r.location.city] = (byCity[r.location.city] || 0) + 1;
    byStatus[r.status] = (byStatus[r.status] || 0) + 1;
  }

  const heatmapPoints = filtered
    .filter((r) => typeof r.location.lat === 'number' && typeof r.location.lng === 'number')
    .map((r) => ({
      id: r.id,
      title: r.title,
      category: r.category,
      type: r.type,
      urgency: r.urgency,
      priorityScore: r.priorityScore,
      status: r.status,
      city: r.location.city,
      address: r.location.address,
      lat: r.location.lat as number,
      lng: r.location.lng as number,
      createdAt: r.createdAt,
      isSampleData: ['RAK-2026-84920', 'RAK-2026-91042', 'RAK-2026-38104', 'RAK-2026-11940'].includes(r.id)
    }));

  const timeframe = filters?.timeframe || 'weekly';
  const trendBuckets =
    timeframe === 'daily'
      ? [
          { label: '00:00-06:00', count: Math.max(1, Math.round(filtered.length * 0.15)) },
          { label: '06:00-12:00', count: Math.max(2, Math.round(filtered.length * 0.4)) },
          { label: '12:00-18:00', count: Math.max(1, Math.round(filtered.length * 0.3)) },
          { label: '18:00-24:00', count: Math.max(1, Math.round(filtered.length * 0.15)) }
        ]
      : timeframe === 'monthly'
      ? [
          { label: 'Week 1', count: Math.max(2, Math.round(filtered.length * 0.2)) },
          { label: 'Week 2', count: Math.max(3, Math.round(filtered.length * 0.3)) },
          { label: 'Week 3', count: Math.max(2, Math.round(filtered.length * 0.25)) },
          { label: 'Week 4 (Current)', count: Math.max(2, filtered.length) }
        ]
      : [
          { label: 'Mon', count: 2 },
          { label: 'Tue', count: 3 },
          { label: 'Wed', count: 1 },
          { label: 'Thu', count: 4 },
          { label: 'Fri', count: 2 },
          { label: 'Sat', count: 3 },
          { label: 'Sun', count: filtered.length }
        ];

  return {
    totalReports: filtered.length,
    accidentsCount: filtered.filter((r) => r.type === 'accident').length,
    criticalCount: filtered.filter((r) => r.urgency === 'critical').length,
    resolvedCount: filtered.filter((r) => ['Resolved', 'Closed'].includes(r.status)).length,
    overdueCount: filtered.filter((r) => isReportOverdue(r)).length,
    byCategory,
    byCity,
    byStatus,
    heatmapPoints,
    trendBuckets
  };
}
