import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromRequest, hasRequiredRole } from '@/lib/auth';
import { getReportById, updateReportStatus, redactReportPII } from '@/lib/db';
import { sanitizeText } from '@/lib/security';
import { ReportStatus, OfficialGovStatus } from '@/lib/types';

interface RouteParams {
  params: Promise<{ id: string }>;
}

const VALID_STATUSES: ReportStatus[] = [
  'Submitted',
  'Under Review',
  'Verified',
  'Assigned',
  'In Progress',
  'Resolved',
  'Closed',
  'Rejected'
];

export async function GET(request: NextRequest, { params }: RouteParams) {
  const session = getSessionFromRequest(request);
  const isStaff = hasRequiredRole(session, ['admin', 'coordinator']);

  try {
    const { id } = await params;
    const report = await getReportById(id);

    if (!report) {
      return NextResponse.json(
        { success: false, error: `Report with ID "${id}" was not found.` },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: isStaff ? report : redactReportPII(report)
    });
  } catch (error) {
    console.error('API Report GET error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error while fetching report' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  const session = getSessionFromRequest(request);
  if (!hasRequiredRole(session, ['admin', 'coordinator'])) {
    return NextResponse.json(
      { success: false, error: 'Unauthorized: authorized administrator or coordinator session required.' },
      { status: 401 }
    );
  }

  try {
    const { id } = await params;
    const body = await request.json();

    const actor = session.name || sanitizeText(body.actor, 100) || 'Authorized Admin';
    const updates: {
      status?: ReportStatus;
      officialGovStatus?: OfficialGovStatus;
      assignedDepartment?: string;
      assignedOfficer?: string;
      assignedTeam?: string;
      resolutionNote?: string;
      resolutionPhotos?: string[];
    } = {};

    if (body.status) {
      if (!VALID_STATUSES.includes(body.status)) {
        return NextResponse.json(
          { success: false, error: `Invalid status "${body.status}".` },
          { status: 400 }
        );
      }
      updates.status = body.status;
    }
    if (body.officialGovStatus) updates.officialGovStatus = body.officialGovStatus;
    if (body.assignedDepartment) updates.assignedDepartment = sanitizeText(body.assignedDepartment, 160);
    if (body.assignedOfficer) updates.assignedOfficer = sanitizeText(body.assignedOfficer, 120);
    if (body.assignedTeam) updates.assignedTeam = sanitizeText(body.assignedTeam, 120);
    if (body.resolutionNote) updates.resolutionNote = sanitizeText(body.resolutionNote, 1200);
    if (Array.isArray(body.resolutionPhotos)) updates.resolutionPhotos = body.resolutionPhotos.slice(0, 6);

    const updated = await updateReportStatus(id, updates, actor);

    if (!updated) {
      return NextResponse.json(
        { success: false, error: `Report with ID "${id}" not found.` },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `Report ${id} updated successfully`,
      data: updated
    });
  } catch (error) {
    console.error('API Report PATCH error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update report' },
      { status: 500 }
    );
  }
}
