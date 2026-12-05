export type Language = 'en' | 'hi' | 'hinglish';

export type UserRole = 'citizen' | 'volunteer' | 'coordinator' | 'admin';

export type ReportType = 'civic' | 'accident';

export type ReportUrgency = 'low' | 'medium' | 'high' | 'critical';

export type ReportStatus =
  | 'Submitted'
  | 'Under Review'
  | 'Verified'
  | 'Assigned'
  | 'In Progress'
  | 'Resolved'
  | 'Closed'
  | 'Rejected';

export type OfficialGovStatus =
  | 'Stored on RAKSHAK (Citizen Record)'
  | 'Ready for Dispatch / Verification'
  | 'Forwarded to Local Civic Authority'
  | 'Action Initiated by Local Ward'
  | 'Resolved by Civic Body';

export interface LocationData {
  address: string;
  landmark?: string;
  city: string;
  state: string;
  pincode?: string;
  lat?: number;
  lng?: number;
}

export interface FamilyAssistData {
  isReportingForSomeoneElse: boolean;
  beneficiaryName?: string;
  relationship?: string;
  contactNumber?: string;
  specialNeeds?: string;
}

export interface ReportHistoryItem {
  status: ReportStatus;
  timestamp: string;
  note: string;
  updatedBy: string;
}

export interface CitizenFeedback {
  rating: number;
  comment: string;
  submittedAt: string;
}

export interface IncidentReport {
  id: string; // e.g., RAK-2026-94812
  type: ReportType;
  category: string;
  title: string;
  description: string;
  location: LocationData;
  urgency: ReportUrgency;
  priorityScore: number;
  status: ReportStatus;
  officialGovStatus: OfficialGovStatus;
  photos: string[];
  reporterName?: string;
  reporterPhone?: string;
  reporterEmail?: string;
  reportedFor?: FamilyAssistData;
  assignedDepartment?: string;
  assignedOfficer?: string;
  assignedTeam?: string;
  resolutionNote?: string;
  resolutionPhotos?: string[];
  resolvedAt?: string;
  slaDueAt?: string;
  escalated?: boolean;
  escalatedTo?: string;
  escalatedAt?: string;
  escalationReason?: string;
  citizenFeedback?: CitizenFeedback;
  sourceChannel?: 'web' | 'voice' | 'offline' | 'sos';
  upvotes: number;
  createdAt: string;
  updatedAt: string;
  history: ReportHistoryItem[];
}

export interface EmergencyServiceItem {
  id: string;
  category:
    | 'Police'
    | 'Ambulance & Medical'
    | 'Fire & Rescue'
    | 'Traffic Police'
    | 'Women Safety'
    | 'Child Protection'
    | 'Disaster Management'
    | 'Roadside Assistance'
    | 'Electricity Faults'
    | 'Water & Sanitation'
    | 'Municipal & Civic'
    | 'Animal Rescue'
    | 'Mental Health'
    | 'Public Essential';
  name: string;
  number: string;
  altNumber?: string;
  availability: string;
  area: string;
  source: string;
  verified: boolean;
  priorityCall112: boolean;
  description: string;
  iconName: string;
}

export interface CommunityIssue {
  id: string;
  title: string;
  category: string;
  address: string;
  city: string;
  lat: number;
  lng: number;
  reportCount: number;
  status: ReportStatus;
  urgency: ReportUrgency;
  primaryPhoto?: string;
  reportsIncluded: string[];
  upvotedCount: number;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  action: string;
  actor: string;
  targetReportId?: string;
  details: string;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: 'superadmin' | 'officer' | 'dispatcher';
}

export interface PlatformUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  city: string;
  role: UserRole;
  verified: boolean;
  createdAt: string;
}

export interface TrustedContact {
  id: string;
  userId: string;
  name: string;
  phone: string;
  relationship: string;
  email?: string;
  notifyBySms: boolean;
  notifyByWhatsapp: boolean;
  createdAt: string;
}

export interface SosAlert {
  id: string;
  userId: string;
  userName: string;
  message: string;
  shareLocation: boolean;
  lat?: number;
  lng?: number;
  city?: string;
  status: 'Prepared' | 'Dispatched' | 'Acknowledged';
  contactsNotified: string[];
  createdAt: string;
}

export interface VolunteerProfile {
  id: string;
  userId?: string;
  name: string;
  phone: string;
  email: string;
  city: string;
  organization: string;
  verifiedOrg: boolean;
  skills: string[];
  resources: string[];
  availability: 'available' | 'on_duty' | 'unavailable';
  trainedForHazard: boolean;
  createdAt: string;
}

export interface RescueTask {
  id: string;
  title: string;
  description: string;
  category: string;
  city: string;
  address: string;
  riskLevel: 'low' | 'medium' | 'high_restricted';
  status: 'Open' | 'Assigned' | 'In Progress' | 'Completed';
  assignedVolunteerId?: string;
  assignedVolunteerName?: string;
  assignedBy?: string;
  requiredSkills: string[];
  createdAt: string;
  updatedAt: string;
}

export interface DisasterShelter {
  name: string;
  address: string;
  capacity: string;
  lat: number;
  lng: number;
}

export interface DisasterAlert {
  id: string;
  type: 'flood' | 'heavy_rain' | 'heatwave' | 'severe_weather' | 'cyclone';
  severity: 'advisory' | 'watch' | 'warning' | 'emergency';
  title: string;
  description: string;
  affectedAreas: string[];
  city: string;
  state: string;
  sourceName: string;
  issuedAt: string;
  expiresAt: string;
  guidance: string[];
  shelters: DisasterShelter[];
  active: boolean;
  isSampleReference: boolean;
}

export interface EmergencyFacility {
  id: string;
  name: string;
  facilityType: 'hospital' | 'gov_hospital' | 'ambulance' | 'police' | 'fire' | 'shelter';
  city: string;
  state: string;
  address: string;
  phone: string;
  emergencyPhone?: string;
  lat: number;
  lng: number;
  availability: string;
  verified: boolean;
  source: string;
  features?: string[];
  isSampleReference?: boolean;
}

export interface NotificationItem {
  id: string;
  targetRole: UserRole | 'all';
  targetUserId?: string;
  reportId?: string;
  title: string;
  message: string;
  severity: 'info' | 'warning' | 'critical';
  read: boolean;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant' | 'system';
  text: string;
  suggestedAction?: {
    type: 'call112' | 'navigate' | 'prefill';
    label: string;
    url?: string;
    prefillData?: Partial<IncidentReport>;
  };
  timestamp: string;
}
