import 'server-only';
import { dbKind, get } from './db';

/** Marker stored in users.password_hash for accounts whose password lives in Supabase Auth. */
export const SUPABASE_AUTH_MARK = 'supabase-auth';

export interface SupabaseAuthUser {
  id: string;
  email: string;
  full_name: string;
}

/**
 * Verify email + password against Supabase Authentication (auth.users).
 * Works when DATABASE_URL points at the Supabase Postgres: the password is checked
 * inside the database with pgcrypto's crypt() against Supabase's bcrypt hash, so the
 * app never stores or sees the hash. Only confirmed, non-banned, non-deleted users pass.
 * Returns null on any mismatch, or when not running on Supabase.
 */
export async function verifySupabaseAuthUser(email: string, password: string): Promise<SupabaseAuthUser | null> {
  if (dbKind() !== 'postgres' || !email || !password) return null;
  const query = (cryptFn: string) =>
    get<SupabaseAuthUser>(
      `SELECT id::text AS id, email,
              COALESCE(raw_user_meta_data->>'full_name', raw_user_meta_data->>'name', '') AS full_name
         FROM auth.users
        WHERE lower(email) = lower(?)
          AND deleted_at IS NULL
          AND email_confirmed_at IS NOT NULL
          AND (banned_until IS NULL OR banned_until < now())
          AND encrypted_password IS NOT NULL
          AND encrypted_password = ${cryptFn}(?, encrypted_password)
        LIMIT 1`,
      email,
      password
    );
  try {
    // Supabase installs pgcrypto in the "extensions" schema
    return (await query('extensions.crypt')) ?? null;
  } catch {
    try {
      return (await query('crypt')) ?? null;
    } catch {
      return null; // not a Supabase database (no auth schema / pgcrypto)
    }
  }
}

/** Is this email registered in Supabase Auth at all (any status)? Used for clearer login errors. */
export async function supabaseAuthStatus(email: string): Promise<'none' | 'unconfirmed' | 'ok'> {
  if (dbKind() !== 'postgres') return 'none';
  try {
    const row = await get<{ confirmed: boolean }>(
      'SELECT email_confirmed_at IS NOT NULL AS confirmed FROM auth.users WHERE lower(email) = lower(?) AND deleted_at IS NULL LIMIT 1',
      email
    );
    if (!row) return 'none';
    return row.confirmed ? 'ok' : 'unconfirmed';
  } catch {
    return 'none';
  }
}
