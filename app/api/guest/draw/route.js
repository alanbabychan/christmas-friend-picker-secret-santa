import { NextResponse } from 'next/server';
import {
  createGuestDraw,
  deleteOwnedGuestDraw,
  getGuestDrawSummary,
  listOwnedGuestDraws,
  renameOwnedGuestDraw,
  saveNewGuestDraw,
} from '@/lib/guest-data';
import { getGuestSession } from '@/lib/auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const WINDOW_MS = 60 * 60 * 1000;
const MAX_DRAWS_PER_WINDOW = 10;
const creationAttempts = new Map();

export async function GET(request) {
  const session = getGuestSession(request);
  if (!session) {
    return NextResponse.json({ error: 'Sign in to view your saved draws.' }, { status: 401 });
  }

  try {
    return NextResponse.json({
      user: { username: session.username },
      draws: await listOwnedGuestDraws(session.userId),
    }, {
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (error) {
    console.error('Guest draw list error:', error);
    return NextResponse.json({ error: 'Unable to load your saved draws.' }, { status: 500 });
  }
}

export async function DELETE(request) {
  const session = getGuestSession(request);
  if (!session) {
    return NextResponse.json({ error: 'Sign in to delete a saved draw.' }, { status: 401 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Request must contain valid JSON.' }, { status: 400 });
  }

  if (!body || typeof body.drawId !== 'string' || !/^[a-f0-9]{32}$/i.test(body.drawId)) {
    return NextResponse.json({ error: 'A valid draw ID is required.' }, { status: 400 });
  }

  try {
    const deleted = await deleteOwnedGuestDraw(body.drawId, session.userId);
    if (!deleted) {
      return NextResponse.json({ error: 'Saved draw not found.' }, { status: 404 });
    }

    return NextResponse.json({ success: true }, {
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (error) {
    console.error('Guest draw deletion error:', error);
    return NextResponse.json({ error: 'Unable to delete the saved draw.' }, { status: 500 });
  }
}

export async function PATCH(request) {
  const session = getGuestSession(request);
  if (!session) {
    return NextResponse.json({ error: 'Sign in to rename a saved draw.' }, { status: 401 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Request must contain valid JSON.' }, { status: 400 });
  }

  if (
    !body ||
    typeof body.drawId !== 'string' ||
    !/^[a-f0-9]{32}$/i.test(body.drawId) ||
    typeof body.name !== 'string'
  ) {
    return NextResponse.json({ error: 'A valid draw ID and name are required.' }, { status: 400 });
  }

  const name = body.name.trim();
  if (!name || name.length > 60) {
    return NextResponse.json({ error: 'Draw names must be between 1 and 60 characters.' }, { status: 400 });
  }

  try {
    const renamed = await renameOwnedGuestDraw(body.drawId, session.userId, name);
    if (!renamed) {
      return NextResponse.json({ error: 'Saved draw not found.' }, { status: 404 });
    }

    return NextResponse.json({ draw: { id: body.drawId, name } }, {
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (error) {
    console.error('Guest draw rename error:', error);
    return NextResponse.json({ error: 'Unable to rename the saved draw.' }, { status: 500 });
  }
}

function isRateLimited(request) {
  if (process.env.NODE_ENV !== 'production') {
    return false;
  }

  const forwardedIp = request.headers.get('x-forwarded-for')?.split(',')[0].trim();
  const clientIp = forwardedIp || request.headers.get('x-real-ip') || 'unknown';
  const now = Date.now();
  const recentAttempts = (creationAttempts.get(clientIp) || []).filter(
    (timestamp) => now - timestamp < WINDOW_MS,
  );
  if (recentAttempts.length >= MAX_DRAWS_PER_WINDOW) {
    creationAttempts.set(clientIp, recentAttempts);
    return true;
  }

  recentAttempts.push(now);
  creationAttempts.set(clientIp, recentAttempts);
  return false;
}

export async function POST(request) {
  const session = getGuestSession(request);
  if (!session) {
    return NextResponse.json({ error: 'Sign in to create a saved guest draw.' }, { status: 401 });
  }

  if (isRateLimited(request)) {
    return NextResponse.json(
      { error: 'Guest draw limit reached. Please try again later.' },
      { status: 429 },
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Request must contain valid JSON.' }, { status: 400 });
  }

  if (!body || typeof body.names !== 'string') {
    return NextResponse.json({ error: 'Enter participant names, one per line.' }, { status: 400 });
  }

  const names = body.names.split(/\r?\n/).map((name) => name.trim()).filter(Boolean);
  if (names.length < 2) {
    return NextResponse.json({ error: 'A guest draw needs at least two participants.' }, { status: 400 });
  }
  if (names.length > 100) {
    return NextResponse.json({ error: 'A guest draw can have at most 100 participants.' }, { status: 400 });
  }
  if (names.some((name) => name.length > 80)) {
    return NextResponse.json({ error: 'Participant names must be 80 characters or fewer.' }, { status: 400 });
  }
  if (new Set(names.map((name) => name.toLocaleLowerCase())).size !== names.length) {
    return NextResponse.json({ error: 'Each participant name must be unique.' }, { status: 400 });
  }

  try {
    const { draw } = createGuestDraw(names, new URL(request.url).origin, session.userId);
    await saveNewGuestDraw(draw);

    return NextResponse.json({
      message: 'Guest draw created. Its participant links are saved in your account.',
      draw: getGuestDrawSummary(draw),
    });
  } catch (error) {
    console.error('Guest draw creation error:', error);
    return NextResponse.json({ error: 'Unable to save the guest draw.' }, { status: 500 });
  }
}
