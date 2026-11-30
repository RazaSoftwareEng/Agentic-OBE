'use server';

import { cookies } from 'next/headers';
import { get, run } from '@/lib/db';
import { hashPassword, requireUser, SESSION_COOKIE, verifyPassword } from '@/lib/auth';
import { SUPABASE_AUTH_MARK } from '@/lib/supabase-auth';
import { fail, guard, ok, type ActionResult } from './common';

/** Any signed-in user changes their own password (current password required). */
export async function changePasswordAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  return guard(async () => {
    const me = await requireUser();
    const current = String(fd.get('current_password') ?? '');
    const next = String(fd.get('new_password') ?? '');
    const confirm = String(fd.get('confirm_password') ?? '');

    const row = await get<{ password_hash: string }>('SELECT password_hash FROM users WHERE id = ?', me.id);
    if (!row) return fail('Account not found.');
    if (row.password_hash === SUPABASE_AUTH_MARK) {
      return fail('This account signs in through Supabase Authentication — change its password in Supabase → Authentication → Users.');
    }
    if (!current || !verifyPassword(current, row.password_hash)) return fail('Current password is incorrect.');
    if (next.length < 8) return fail('New password must be at least 8 characters.');
    if (next !== confirm) return fail('New password and confirmation do not match.');
    if (next === current) return fail('New password must be different from the current one.');

    await run('UPDATE users SET password_hash = ? WHERE id = ?', hashPassword(next), me.id);
    // sign out every other device, keep this session
    const token = (await cookies()).get(SESSION_COOKIE)?.value ?? '';
    await run('DELETE FROM sessions WHERE user_id = ? AND token <> ?', me.id, token);
    return ok('Password changed. You have been signed out on all other devices.');
  });
}
