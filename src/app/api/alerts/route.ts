import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromRequest, hasRequiredRole } from '@/lib/auth';
import { createDisasterAlert, getDisasterAlerts } from '@/lib/rakshak2-store';
import { sanitizeText } from '@/lib/security';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const city = searchParams.get('city') || undefined;
    const activeOnly = searchParams.get('active') === 'true';

    const alerts = getDisasterAlerts({ city, activeOnly });
    return NextResponse.json({ success: true, data: alerts });
  } catch (error) {
    console.error('API Alerts GET error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to load disaster alerts' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const session = getSessionFromRequest(request);
  if (!hasRequiredRole(session, ['admin', 'coordinator'])) {
    return NextResponse.json(
      { success: false, error: 'Unauthorized: coordinator or admin permission required.' },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();
    const title = sanitizeText(body.title, 180);
    const description = sanitizeText(body.description, 1000);
    const city = sanitizeText(body.city, 80);
    const state = sanitizeText(body.state, 80) || 'Rajasthan';
    const sourceName = sanitizeText(body.sourceName, 160);

    if (!title || !description || !city || !sourceName) {
      return NextResponse.json(
        { success: false, error: 'title, description, city, and verified sourceName are required.' },
        { status: 400 }
      );
    }

    const alert = createDisasterAlert({
      type: ['flood', 'heavy_rain', 'heatwave', 'severe_weather', 'cyclone'].includes(body.type)
        ? body.type
        : 'severe_weather',
      severity: ['advisory', 'watch', 'warning', 'emergency'].includes(body.severity)
        ? body.severity
        : 'warning',
      title,
      description,
      affectedAreas: Array.isArray(body.affectedAreas)
        ? body.affectedAreas.map((a: unknown) => sanitizeText(a, 80)).filter(Boolean)
        : [city],
      city,
      state,
      sourceName,
      guidance: Array.isArray(body.guidance)
        ? body.guidance.map((g: unknown) => sanitizeText(g, 200)).filter(Boolean)
        : ['Follow official DDMA / NDMA advisories and dial 112 in immediate danger.']
    });

    return NextResponse.json({ success: true, data: alert }, { status: 201 });
  } catch (error) {
    console.error('API Alerts POST error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to publish alert' },
      { status: 500 }
    );
  }
}
