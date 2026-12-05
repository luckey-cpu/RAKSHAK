import { NextRequest, NextResponse } from 'next/server';
import {
  ADMIN_COOKIE_NAME,
  getAdminSessionFromRequest,
  signAdminSession
} from '@/lib/auth';

const ADMIN_CREDENTIALS = {
  email: 'admin@rakshak.gov.in',
  password: 'RakshakAdmin@2026!',
  name: 'Rajesh Sharma (Nodal Officer)',
  role: 'superadmin' as const
};

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();

    if (
      email?.trim().toLowerCase() === ADMIN_CREDENTIALS.email.toLowerCase() &&
      password === ADMIN_CREDENTIALS.password
    ) {
      const user = {
        name: ADMIN_CREDENTIALS.name,
        email: ADMIN_CREDENTIALS.email,
        role: ADMIN_CREDENTIALS.role
      };
      const signedToken = signAdminSession(user);

      const response = NextResponse.json({
        success: true,
        message: 'Authentication successful',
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
    }

    return NextResponse.json(
      { success: false, error: 'Invalid email or password' },
      { status: 401 }
    );
  } catch (error) {
    console.error('API Auth error:', error);
    return NextResponse.json(
      { success: false, error: 'Authentication failed' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  const session = getAdminSessionFromRequest(request);
  if (session) {
    return NextResponse.json({
      authenticated: true,
      user: {
        name: session.name,
        email: session.email,
        role: session.role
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
