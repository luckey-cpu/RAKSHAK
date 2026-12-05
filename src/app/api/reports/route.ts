import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromRequest, hasRequiredRole } from '@/lib/auth';
import { getReportsPage, createIncidentReport, redactReportPII } from '@/lib/db';
import { checkRateLimit, getClientIdentifier, isValidCoordinate, sanitizePhone, sanitizeText } from '@/lib/security';
import { ReportType, ReportUrgency } from '@/lib/types';

export async function GET(request: NextRequest) {
  const session = getSessionFromRequest(request);
  const isStaff = hasRequiredRole(session, ['admin', 'coordinator']);

  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type') || undefined;
    const status = searchParams.get('status') || undefined;
    const category = searchParams.get('category') || undefined;
    const cursor = searchParams.get('cursor') || undefined;
    const limitParam = searchParams.get('limit');
    const limit = limitParam ? Number(limitParam) : undefined;

    const { reports, nextCursor } = await getReportsPage({
      type,
      status,
      category,
      cursor,
      limit: Number.isFinite(limit) ? limit : undefined
    });

    const safeReports = isStaff ? reports : reports.map(redactReportPII);

    return NextResponse.json({
      success: true,
      count: safeReports.length,
      nextCursor,
      data: safeReports
    });
  } catch (error) {
    console.error('API Reports GET error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to retrieve reports' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const clientIp = getClientIdentifier(request);
  const limit = checkRateLimit(`reports-post:${clientIp}`, 20, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { success: false, error: 'Rate limit exceeded. Please wait before submitting another report.' },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();

    const title = sanitizeText(body.title, 200);
    const category = sanitizeText(body.category, 120);
    const description = sanitizeText(body.description, 2500);
    const address = sanitizeText(body.location?.address, 250);

    if (!title || !category || !description || !address) {
      return NextResponse.json(
        {
          success: false,
          error: 'Missing required fields: title, category, description, and location.address are mandatory.'
        },
        { status: 400 }
      );
    }

    const type: ReportType = body.type === 'accident' ? 'accident' : 'civic';
    const urgency: ReportUrgency = ['low', 'medium', 'high', 'critical'].includes(body.urgency)
      ? body.urgency
      : 'medium';

    const sourceChannel = ['web', 'voice', 'offline', 'sos'].includes(body.sourceChannel)
      ? body.sourceChannel
      : 'web';

    const hasValidCoords = isValidCoordinate(body.location?.lat, body.location?.lng);

    const newReport = await createIncidentReport({
      type,
      category,
      title,
      description,
      location: {
        address,
        landmark: sanitizeText(body.location?.landmark, 180) || undefined,
        city: sanitizeText(body.location?.city, 80) || 'Jaipur',
        state: sanitizeText(body.location?.state, 80) || 'Rajasthan',
        pincode: sanitizeText(body.location?.pincode, 12) || undefined,
        lat: hasValidCoords ? body.location.lat : undefined,
        lng: hasValidCoords ? body.location.lng : undefined
      },
      urgency,
      photos: Array.isArray(body.photos) ? body.photos.slice(0, 6) : [],
      reporterName: sanitizeText(body.reporterName, 100) || 'Citizen Reporter',
      reporterPhone: sanitizePhone(body.reporterPhone),
      reporterEmail: sanitizeText(body.reporterEmail, 140) || undefined,
      reportedFor: body.reportedFor,
      sourceChannel
    });

    return NextResponse.json(
      {
        success: true,
        message: 'Report created successfully on RAKSHAK secure repository',
        data: newReport
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('API Reports POST error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create report' },
      { status: 500 }
    );
  }
}
