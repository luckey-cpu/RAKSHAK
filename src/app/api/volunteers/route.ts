import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromRequest } from '@/lib/auth';
import { getVolunteers, registerVolunteer, updateVolunteerAvailability } from '@/lib/rakshak2-store';
import { checkRateLimit, getClientIdentifier, sanitizePhone, sanitizeText } from '@/lib/security';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const city = searchParams.get('city') || undefined;
    const volunteers = getVolunteers(city);
    return NextResponse.json({ success: true, data: volunteers });
  } catch (error) {
    console.error('API Volunteers GET error:', error);
    return NextResponse.json({ success: false, error: 'Failed to load volunteers' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const session = getSessionFromRequest(request);
  const clientIp = getClientIdentifier(request);
  const limit = checkRateLimit(`volunteers:${clientIp}`, 10, 60_000);
  if (!limit.allowed) {
    return NextResponse.json({ success: false, error: 'Rate limit exceeded' }, { status: 429 });
  }

  try {
    const body = await request.json();
    const name = sanitizeText(body.name, 100);
    const phone = sanitizePhone(body.phone);
    const email = sanitizeText(body.email, 140);
    const city = sanitizeText(body.city, 80) || 'Jaipur';
    const organization = sanitizeText(body.organization, 140) || 'Independent Citizen Volunteer';

    if (!name || !phone || !email) {
      return NextResponse.json(
        { success: false, error: 'Name, phone, and email are required to register as a volunteer.' },
        { status: 400 }
      );
    }

    const skills = Array.isArray(body.skills)
      ? body.skills.map((s: unknown) => sanitizeText(s, 60)).filter(Boolean)
      : [];
    const resources = Array.isArray(body.resources)
      ? body.resources.map((r: unknown) => sanitizeText(r, 60)).filter(Boolean)
      : [];

    const profile = registerVolunteer({
      userId: session?.id,
      name,
      phone,
      email,
      city,
      organization,
      skills: skills.length > 0 ? skills : ['Community Support'],
      resources,
      trainedForHazard: Boolean(body.trainedForHazard)
    });

    return NextResponse.json({ success: true, data: profile }, { status: 201 });
  } catch (error) {
    console.error('API Volunteers POST error:', error);
    return NextResponse.json({ success: false, error: 'Failed to register volunteer' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  const session = getSessionFromRequest(request);
  if (!session) {
    return NextResponse.json({ success: false, error: 'Authentication required.' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const volunteerId = sanitizeText(body.volunteerId, 60);
    const availability = body.availability;
    if (!volunteerId || !['available', 'on_duty', 'unavailable'].includes(availability)) {
      return NextResponse.json({ success: false, error: 'Invalid volunteerId or availability' }, { status: 400 });
    }

    const updated = updateVolunteerAvailability(volunteerId, availability);
    if (!updated) {
      return NextResponse.json({ success: false, error: 'Volunteer not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    console.error('API Volunteers PATCH error:', error);
    return NextResponse.json({ success: false, error: 'Failed to update availability' }, { status: 500 });
  }
}
