import { connection } from 'next/server';
import { dbKind, get } from '@/lib/db';

/**
 * GET /api/health — is the database reachable?
 * Never returns secrets: only the driver, the database host and a cleaned error message.
 */
export async function GET() {
  await connection();
  const driver = dbKind();
  let host: string | null = null;
  // non-secret fingerprint so a stale/mistyped env value can be spotted (never the password itself)
  let credentials: { user: string; passwordLength: number; deployedAt: string | null } | null = null;
  try {
    const raw = process.env.DATABASE_URL || process.env.TURSO_DATABASE_URL;
    if (raw) {
      const u = new URL(raw.trim());
      host = `${u.hostname}${u.port ? ':' + u.port : ''}`;
      credentials = {
        user: decodeURIComponent(u.username),
        passwordLength: decodeURIComponent(u.password).length,
        deployedAt: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? null,
      };
    }
  } catch {
    host = 'INVALID URL (special characters in the password must be URL-encoded)';
  }

  const started = Date.now();
  try {
    await get('SELECT 1 AS ok');
    return Response.json({ ok: true, driver, host, credentials, ms: Date.now() - started });
  } catch (e) {
    const err = e as Error & { code?: string };
    const message = String(err.message ?? err)
      .replace(/[a-z]+:\/\/[^\s'"]+/gi, '<url>') // never echo a connection string
      .slice(0, 300);
    return Response.json({ ok: false, driver, host, credentials, code: err.code ?? null, error: message, hint: hintFor(message, host) }, { status: 503 });
  }
}

function hintFor(message: string, host: string | null): string {
  if (!host) return 'DATABASE_URL is not set on this deployment. Add it in Vercel → Settings → Environment Variables, then redeploy.';
  if (/^db\.[a-z0-9]+\.supabase\.co/.test(host)) return 'This is the IPv6-only direct host. Use the Supabase Transaction pooler string (…pooler.supabase.com:6543).';
  if (/Tenant or user not found/i.test(message)) return 'Pooler user must be postgres.<project-ref> and the region host must match your project.';
  if (/password authentication failed/i.test(message)) return 'Wrong database password in DATABASE_URL.';
  if (/ENOTFOUND|getaddrinfo/i.test(message)) return 'Host name cannot be resolved — check the host in DATABASE_URL.';
  return 'See the error above.';
}
