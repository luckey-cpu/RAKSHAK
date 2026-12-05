import { NextRequest, NextResponse } from 'next/server';
import {
  ADMIN_COOKIE_NAME,
  getSessionFromRequest,
  signSession
} from '@/lib/auth';
import {
  authenticatePlatformUser,
  registerPlatformUser
} from '@/lib/rakshak2-store';
import { checkRateLimit, getClientIdentifier, sanitizePhone, sanitizeText } from '@/lib/security';

export async function POST(request: NextRequest) {
  const clientIp = getClientIdentifier(request);
  const limit = checkRateLimit(`auth:${clientIp}`, 25, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { success: false, error: 'Too many authentication attempts. Please wait a minute.' },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const mode = body.mode === 'register' ? 'register' : 'login';
    const email = sanitizeText(body.email, 160).toLowerCase();
    const password = typeof body.password === 'string' ? body.password : '';

    if (!email || !password) {
      return NextResponse.json(
        { success: false, error: 'Email and password are required.' },
        { status: 400 }
      );
    }

    let user;
    if (mode === 'register') {
      const name = sanitizeText(body.name, 120);
      if (!name || password.length < 6) {
        return NextResponse.json(
          { success: false, error: 'Name and a password of at least 6 characters are required.' },
          { status: 400 }
        );
      }
      try {
        user = registerPlatformUser({
          name,
          email,
          password,
          phone: sanitizePhone(body.phone),
          city: sanitizeText(body.city, 80) || 'Jaipur',
          role: body.role === 'volunteer' ? 'volunteer' : 'citizen'
        });
      } catch (regErr) {
        return NextResponse.json(
          { success: false, error: regErr instanceof Error ? regErr.message : 'Registration failed' },
          { status: 409 }
        );
      }
    } else {
      user = authenticatePlatformUser(email, password);
      if (!user) {
        return NextResponse.json(
          { success: false, error: 'Invalid email or password' },
          { status: 401 }
        );
      }
    }

    const signedToken = signSession({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      city: user.city
    });

    const response = NextResponse.json({
      success: true,
      message: mode === 'register' ? 'Account created & signed in' : 'Authentication successful',
      user
    });

    response.cookies.set({
      name: ADMIN_COOKIE_NAME,
      value: signedToken,
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24
    });

    return response;
  } catch (error) {
    console.error('API Auth error:', error);
    return NextResponse.json(
      { success: false, error: 'Authentication failed' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  const session = getSessionFromRequest(request);
  if (session) {
    return NextResponse.json({
      authenticated: true,
      user: {
        id: session.id,
        name: session.name,
        email: session.email,
        role: session.role,
        city: session.city || 'Jaipur'
      }
    });
  }
  return NextResponse.json({ authenticated: false });
}

export async function DELETE() {
  const response = NextResponse.json({ success: true, message: 'Logged out' });
  response.cookies.delete(ADMIN_COOKIE_NAME);
  return response;
}
