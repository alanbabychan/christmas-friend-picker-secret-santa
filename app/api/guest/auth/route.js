import { NextResponse } from 'next/server';
import {
  authenticateGuestUser,
  createGuestUser,
  isValidGuestPassword,
  isValidGuestUsername,
} from '@/lib/guest-users';
import {
  createSessionToken,
  guestSessionCookie,
  clearedGuestSessionCookie,
  getGuestSession,
} from '@/lib/auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS_PER_WINDOW = 20;
const authAttempts = new Map();

export async function GET(request) {
  const session = getGuestSession(request);
  if (!session) {
    return NextResponse.json({ error: 'Sign in to access your account.' }, {
      status: 401,
      headers: { 'Cache-Control': 'no-store' },
    });
  }

  return NextResponse.json({ user: { username: session.username } }, {
    headers: { 'Cache-Control': 'no-store' },
  });
}

function isRateLimited(request) {
  if (process.env.NODE_ENV !== 'production') {
    return false;
  }

  const forwardedIp = request.headers.get('x-forwarded-for')?.split(',')[0].trim();
  const clientIp = forwardedIp || request.headers.get('x-real-ip') || 'unknown';
  const now = Date.now();
  const recentAttempts = (authAttempts.get(clientIp) || []).filter(
    (timestamp) => now - timestamp < WINDOW_MS,
  );
  if (recentAttempts.length >= MAX_ATTEMPTS_PER_WINDOW) {
    authAttempts.set(clientIp, recentAttempts);
    return true;
  }

  recentAttempts.push(now);
  authAttempts.set(clientIp, recentAttempts);
  return false;
}

export async function POST(request) {
  if (isRateLimited(request)) {
    return NextResponse.json(
      { error: 'Too many account attempts. Please try again later.' },
      { status: 429 },
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Request must contain valid JSON.' }, { status: 400 });
  }

  if (
    !body ||
    !['register', 'login'].includes(body.action) ||
    typeof body.username !== 'string' ||
    typeof body.password !== 'string'
  ) {
    return NextResponse.json({ error: 'Valid account details are required.' }, { status: 400 });
  }

  if (body.action === 'register') {
    if (!isValidGuestUsername(body.username)) {
      return NextResponse.json(
        { error: 'Enter your username.' },
        { status: 400 },
      );
    }
    if (!isValidGuestPassword(body.password)) {
      return NextResponse.json({ error: 'Password must be between 8 and 128 characters.' }, { status: 400 });
    }
  } else if (!isValidGuestUsername(body.username) || !isValidGuestPassword(body.password)) {
    return NextResponse.json({ error: 'Invalid username or password.' }, { status: 401 });
  }

  try {
    const user = body.action === 'register'
      ? await createGuestUser(body.username, body.password)
      : await authenticateGuestUser(body.username, body.password);

    if (!user) {
      return NextResponse.json(
        {
          error: body.action === 'register'
            ? 'That username is already in use.'
            : 'Invalid username or password.',
        },
        { status: body.action === 'register' ? 409 : 401 },
      );
    }

    const token = createSessionToken({
      type: 'guest',
      userId: user.id,
      username: user.username,
    });
    const response = NextResponse.json({ user: { username: user.username } });
    response.headers.set('Set-Cookie', guestSessionCookie(token));
    response.headers.set('Cache-Control', 'no-store');
    return response;
  } catch (error) {
    console.error('Guest account authentication error:', error);
    return NextResponse.json({ error: 'Unable to save or verify your account.' }, { status: 500 });
  }
}

export async function DELETE() {
  const response = NextResponse.json({ success: true });
  response.headers.set('Set-Cookie', clearedGuestSessionCookie());
  response.headers.set('Cache-Control', 'no-store');
  return response;
}
