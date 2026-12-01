import { readFileSync } from 'node:fs';
import path from 'node:path';
import pg from 'pg';

const { Pool } = pg;
const poolKey = Symbol.for('christmas-friend-picker.pg-pool');

export function getDatabaseSslConfig() {
  const ca = readFileSync(
    path.join(process.cwd(), 'certs', 'prod-ca-2021.crt'),
    'utf8',
  );
  return { ca, rejectUnauthorized: true };
}

function getPool() {
  const connectionString = process.env.DATABASE_URL?.trim();
  if (!connectionString) {
    throw new Error('DATABASE_URL must be configured to use the database.');
  }

  if (!globalThis[poolKey]) {
    globalThis[poolKey] = new Pool({
      connectionString,
      ssl: getDatabaseSslConfig(),
      max: 2,
      connectionTimeoutMillis: 10000,
      idleTimeoutMillis: 10000,
    });
  }

  return globalThis[poolKey];
}

export function queryDatabase(text, values) {
  return getPool().query(text, values);
}

export async function withDatabaseTransaction(callback) {
  const client = await getPool().connect();
  try {
    await client.query('BEGIN');
    const result = await callback(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    try {
      await client.query('ROLLBACK');
    } catch (rollbackError) {
      console.error('Database transaction rollback failed:', rollbackError);
    }
    throw error;
  } finally {
    client.release();
  }
}
