import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const GUEST_COOKIE_NAME = 'friend_picker_guest';
const SESSION_SECONDS = 8 * 60 * 60;

function getSigningSecret() {
  if (process.env.AUTH_SECRET) {
    if (process.env.AUTH_SECRET.length < 32) {
      throw new Error('AUTH_SECRET must contain at least 32 characters.');
    }
    return process.env.AUTH_SECRET;
  }
  if (process.env.NODE_ENV === 'production') {
    throw new Error('AUTH_SECRET must be configured in production.');
  }

  const secretFile = path.join(process.cwd(), '.auth-secret');
  try {
    const secret = fs.readFileSync(secretFile, 'utf8').trim();
    if (secret.length < 32) {
      throw new Error('The local session signing secret is invalid.');
    }
    return secret;
  } catch (error) {
    if (error.code !== 'ENOENT') {
      throw error;
    }
  }

  const secret = crypto.randomBytes(32).toString('hex');
  try {
    fs.writeFileSync(secretFile, secret, { encoding: 'utf8', flag: 'wx', mode: 0o600 });
    return secret;
  } catch (error) {
    if (error.code !== 'EEXIST') {
      throw error;
    }
    const existingSecret = fs.readFileSync(secretFile, 'utf8').trim();
    if (existingSecret.length < 32) {
      throw new Error('The local session signing secret is invalid.');
    }
    return existingSecret;
  }
}

function createSignature(value) {
  return crypto.createHmac('sha256', getSigningSecret()).update(value).digest('base64url');
}

export function createSessionToken(session) {
  const payload = Buffer.from(JSON.stringify({
    ...session,
    expiresAt: Date.now() + SESSION_SECONDS * 1000,
  })).toString('base64url');
  return `${payload}.${createSignature(payload)}`;
}

function readGuestSession(request) {
  const cookieHeader = request.headers.get('cookie') || '';
  const cookie = cookieHeader
    .split(';')
    .map((item) => item.trim())
    .find((item) => item.startsWith(`${GUEST_COOKIE_NAME}=`));
  if (!cookie) {
    return null;
  }

  let token;
  try {
    token = decodeURIComponent(cookie.slice(GUEST_COOKIE_NAME.length + 1));
  } catch {
    return null;
  }
  const [payload, signature, extra] = token.split('.');
  if (!payload || !signature || extra) {
    return null;
  }

  const expectedSignature = createSignature(payload);
  const actualHash = crypto.createHash('sha256').update(signature).digest();
  const expectedHash = crypto.createHash('sha256').update(expectedSignature).digest();
  if (!crypto.timingSafeEqual(actualHash, expectedHash)) {
    return null;
  }

  let session;
  try {
    session = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
  } catch {
    return null;
  }

  if (!session || typeof session !== 'object') {
    return null;
  }
  if (typeof session.expiresAt !== 'number' || session.expiresAt <= Date.now()) {
    return null;
  }

  return session;
}

export function getGuestSession(request) {
  const session = readGuestSession(request);
  if (
    !session ||
    session.type !== 'guest' ||
    typeof session.userId !== 'string' ||
    typeof session.username !== 'string'
  ) {
    return null;
  }

  return { userId: session.userId, username: session.username };
}

export function guestSessionCookie(token) {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  return `${GUEST_COOKIE_NAME}=${encodeURIComponent(token)}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${SESSION_SECONDS}${secure}`;
}

export function clearedGuestSessionCookie() {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  return `${GUEST_COOKIE_NAME}=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0${secure}`;
}
