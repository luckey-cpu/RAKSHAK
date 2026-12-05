import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromRequest } from '@/lib/auth';
import { createSosAlert, getSosAlerts, getTrustedContacts } from '@/lib/rakshak2-store';
import { checkRateLimit, getClientIdentifier, isValidCoordinate, sanitizeText } from '@/lib/security';

const GUEST_USER_ID = 'usr-cit-1';

export async function GET(request: NextRequest) {
  const session = getSessionFromRequest(request);
  const userId = session?.id || GUEST_USER_ID;

  try {
    const alerts = getSosAlerts(session?.role === 'admin' || session?.role === 'coordinator' ? undefined : userId);
    return NextResponse.json({ success: true, data: alerts });
  } catch (error) {
    console.error('API SOS GET error:', error);
    return NextResponse.json({ success: false, error: 'Failed to load SOS history' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const session = getSessionFromRequest(request);
  const clientIp = getClientIdentifier(request);
  const limit = checkRateLimit(`sos:${clientIp}`, 10, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { success: false, error: 'Rate limit exceeded. For immediate life danger, dial 112 directly.' },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const userId = session?.id || GUEST_USER_ID;
    const userName = session?.name || sanitizeText(body.userName, 100) || 'Citizen User';
    const shareLocation = body.shareLocation === true;

    if (body.consentGiven !== true) {
      return NextResponse.json(
        { success: false, error: 'Explicit consent confirmation is required before triggering Family SOS.' },
        { status: 400 }
      );
    }

    const contacts = getTrustedContacts(userId);
    const contactsNotified = contacts.map((c) => `${c.name} (${c.phone})`);
    const coordsValid = shareLocation && isValidCoordinate(body.lat, body.lng);

    const sos = createSosAlert({
      userId,
      userName,
      message:
        sanitizeText(body.message, 400) ||
        'URGENT: I need immediate assistance. Please contact me and dial 112 if unreachable.',
      shareLocation: coordsValid,
      lat: coordsValid ? body.lat : undefined,
      lng: coordsValid ? body.lng : undefined,
      city: sanitizeText(body.city, 80) || session?.city || 'Jaipur',
      contactsNotified
    });

    return NextResponse.json({ success: true, data: sos }, { status: 201 });
  } catch (error) {
    console.error('API SOS POST error:', error);
    return NextResponse.json({ success: false, error: 'Failed to trigger Family SOS' }, { status: 500 });
  }
}
