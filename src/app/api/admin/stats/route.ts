import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromRequest, hasRequiredRole } from '@/lib/auth';
import { getAdminStats, getAuditLogs } from '@/lib/db';

export async function GET(request: NextRequest) {
  const session = getSessionFromRequest(request);
  if (!hasRequiredRole(session, ['admin', 'coordinator'])) {
    return NextResponse.json(
      { success: false, error: 'Unauthorized: valid staff session required.' },
      { status: 401 }
    );
  }

  try {
    const [stats, auditLogs] = await Promise.all([getAdminStats(), getAuditLogs()]);

    return NextResponse.json({
      success: true,
      stats,
      auditLogs
    });
  } catch (error) {
    console.error('API Admin Stats error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to retrieve admin stats' },
      { status: 500 }
    );
  }
}
