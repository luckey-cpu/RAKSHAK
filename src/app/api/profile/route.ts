import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromRequest, signSession, ADMIN_COOKIE_NAME } from '@/lib/auth';
import {
  getNotifications,
  getPlatformUserById,
  updatePlatformUserProfile
} from '@/lib/rakshak2-store';
import { sanitizePhone, sanitizeText } from '@/lib/security';

export async function GET(request: NextRequest) {
  const session = getSessionFromRequest(request);
  const notifications = getNotifications(session?.role);

  if (!session) {
    return NextResponse.json({
      authenticated: false,
      user: null,
      notifications
    });
  }

  const profile = getPlatformUserById(session.id) || {
    id: session.id,
    name: session.name,
    email: session.email,
    city: session.city || 'Jaipur',
    role: session.role,
    verified: true,
    createdAt: new Date().toISOString()
  };

  return NextResponse.json({
    authenticated: true,
    user: profile,
    notifications
  });
}

export async function PATCH(request: NextRequest) {
  const session = getSessionFromRequest(request);
  if (!session) {
    return NextResponse.json({ success: false, error: 'Sign in required' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const updated = updatePlatformUserProfile(session.id, {
      name: sanitizeText(body.name, 100),
      phone: sanitizePhone(body.phone),
      city: sanitizeText(body.city, 80)
    });

    if (!updated) {
      return NextResponse.json({ success: false, error: 'User profile not found' }, { status: 404 });
    }

    const signed = signSession({
      id: updated.id,
      name: updated.name,
      email: updated.email,
      role: updated.role,
      city: updated.city
    });

    const response = NextResponse.json({ success: true, user: updated });
    response.cookies.set({
      name: ADMIN_COOKIE_NAME,
      value: signed,
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24
    });
    return response;
  } catch (error) {
    console.error('API Profile PATCH error:', error);
    return NextResponse.json({ success: false, error: 'Failed to update profile' }, { status: 500 });
  }
}
