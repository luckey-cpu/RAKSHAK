import { NextRequest, NextResponse } from 'next/server';
import { escalateReport, redactReportPII } from '@/lib/db';
import { checkRateLimit, getClientIdentifier, sanitizeText } from '@/lib/security';

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function POST(request: NextRequest, { params }: RouteParams) {
  const clientIp = getClientIdentifier(request);
  const limit = checkRateLimit(`escalate:${clientIp}`, 10, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { success: false, error: 'Too many escalation requests. Please wait a minute.' },
      { status: 429 }
    );
  }

  try {
    const { id } = await params;
    const body = await request.json();
    const reason =
      sanitizeText(body.reason, 400) ||
      'Citizen requested supervisor escalation due to urgency or overdue SLA.';
    const actor = sanitizeText(body.actor, 100) || 'Citizen Escalation';

    const updated = await escalateReport(id, reason, actor);
    if (!updated) {
      return NextResponse.json(
        { success: false, error: `Report "${id}" not found.` },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `Report ${updated.id} escalated to supervisor.`,
      data: redactReportPII(updated)
    });
  } catch (error) {
    console.error('API Escalate error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to escalate report' },
      { status: 500 }
    );
  }
}
