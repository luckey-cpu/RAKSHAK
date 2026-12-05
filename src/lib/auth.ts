import crypto from 'crypto';
import type { NextRequest } from 'next/server';
import type { UserRole } from './types';

export const ADMIN_COOKIE_NAME = 'rakshak_admin_session';

export interface SessionPayload {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  city?: string;
  exp: number;
}

function getAuthSecret(): string {
  return process.env.ADMIN_SECRET || 'rakshak_super_secret_admin_token_2026';
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.pbkdf2Sync(password, salt, 10000, 32, 'sha256').toString('hex');
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, expected] = storedHash.split(':');
  if (!salt || !expected) return false;
  const derived = crypto.pbkdf2Sync(password, salt, 10000, 32, 'sha256').toString('hex');
  const a = Buffer.from(derived, 'hex');
  const b = Buffer.from(expected, 'hex');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export function signSession(user: Omit<SessionPayload, 'exp'>): string {
  const payload: SessionPayload = {
    ...user,
    exp: Date.now() + 24 * 60 * 60 * 1000
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto
    .createHmac('sha256', getAuthSecret())
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

// Backwards-compatible alias
export function signAdminSession(user: {
  id?: string;
  name: string;
  email: string;
  role: UserRole | 'superadmin' | 'officer' | 'dispatcher';
}): string {
  const normalizedRole: UserRole =
    user.role === 'superadmin' || user.role === 'officer' || user.role === 'dispatcher'
      ? 'admin'
      : user.role;
  return signSession({
    id: user.id || 'usr-admin-1',
    name: user.name,
    email: user.email,
    role: normalizedRole
  });
}

export function verifySessionToken(token: string | undefined): SessionPayload | null {
  if (!token || !token.includes('.')) return null;

  const [encoded, providedSig] = token.split('.');
  if (!encoded || !providedSig) return null;

  const expectedSig = crypto
    .createHmac('sha256', getAuthSecret())
    .update(encoded)
    .digest('base64url');

  const providedBuf = Buffer.from(providedSig);
  const expectedBuf = Buffer.from(expectedSig);
  if (
    providedBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(providedBuf, expectedBuf)
  ) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf-8')
    ) as SessionPayload;
    if (!parsed.exp || parsed.exp < Date.now()) {
      return null;
    }
    if (!parsed.role) {
      parsed.role = 'admin';
    }
    if (!parsed.id) {
      parsed.id = 'usr-admin-1';
    }
    return parsed;
  } catch {
    return null;
  }
}

export function getSessionFromRequest(request: NextRequest): SessionPayload | null {
  const cookie = request.cookies.get(ADMIN_COOKIE_NAME);
  return verifySessionToken(cookie?.value);
}

export function getAdminSessionFromRequest(request: NextRequest): SessionPayload | null {
  const session = getSessionFromRequest(request);
  if (!session || session.role !== 'admin') return null;
  return session;
}

export function hasRequiredRole(
  session: SessionPayload | null,
  allowedRoles: UserRole[]
): session is SessionPayload {
  return Boolean(session && allowedRoles.includes(session.role));
}
