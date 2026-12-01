import crypto from 'node:crypto';
import { queryDatabase } from './database.js';

const PASSWORD_HASH_BYTES = 64;

export function normalizeGuestUsername(username) {
  return username.trim().toLowerCase();
}

export function isValidGuestUsername(username) {
  return typeof username === 'string' && /^[a-zA-Z0-9._-]{3,32}$/.test(username);
}

export function isValidGuestPassword(password) {
  return typeof password === 'string' && password.length >= 8 && password.length <= 128;
}

export function hashGuestPassword(password, salt) {
  return crypto.scryptSync(password, salt, PASSWORD_HASH_BYTES).toString('hex');
}

export function verifyGuestPassword(password, user) {
  if (
    typeof password !== 'string' ||
    typeof user?.passwordSalt !== 'string' ||
    !/^[a-f0-9]{32}$/i.test(user.passwordSalt) ||
    typeof user.passwordHash !== 'string' ||
    !new RegExp(`^[a-f0-9]{${PASSWORD_HASH_BYTES * 2}}$`, 'i').test(user.passwordHash)
  ) {
    return false;
  }

  const actualHash = Buffer.from(hashGuestPassword(password, user.passwordSalt), 'hex');
  const expectedHash = Buffer.from(user.passwordHash, 'hex');
  return crypto.timingSafeEqual(actualHash, expectedHash);
}

export async function createGuestUser(username, password) {
  const usernameKey = normalizeGuestUsername(username);
  const passwordSalt = crypto.randomBytes(16).toString('hex');
  const user = {
    id: crypto.randomBytes(16).toString('hex'),
    username: username.trim(),
    usernameKey,
    passwordSalt,
    passwordHash: hashGuestPassword(password, passwordSalt),
    createdAt: new Date().toISOString(),
  };

  try {
    await queryDatabase(
      `INSERT INTO guest_users (id, username, username_key, password_salt, password_hash, created_at)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        user.id,
        user.username,
        user.usernameKey,
        user.passwordSalt,
        user.passwordHash,
        user.createdAt,
      ],
    );
  } catch (error) {
    if (error.code === '23505' && error.constraint === 'guest_users_username_key_key') {
      return null;
    }
    throw error;
  }

  return { id: user.id, username: user.username };
}

export async function authenticateGuestUser(username, password) {
  const usernameKey = normalizeGuestUsername(username);
  const { rows } = await queryDatabase(
    `SELECT id, username, password_salt AS "passwordSalt", password_hash AS "passwordHash"
     FROM guest_users
     WHERE username_key = $1`,
    [usernameKey],
  );
  const user = rows[0];

  if (!user || !verifyGuestPassword(password, user)) {
    return null;
  }

  return { id: user.id, username: user.username };
}
