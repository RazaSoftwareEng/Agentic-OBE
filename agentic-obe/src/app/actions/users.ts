'use server';

import crypto from 'node:crypto';
import { all, get, run } from '@/lib/db';
import { hashPassword, requireUser } from '@/lib/auth';
import { SUPABASE_AUTH_MARK } from '@/lib/supabase-auth';
import type { UserRole } from '@/lib/types';
import { fail, guard, num, ok, refreshAll, str, type ActionResult } from './common';

const ROLES: UserRole[] = ['admin', 'hod', 'teacher', 'student'];
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

/** Readable temporary password, e.g. "Kq7m-Xt3p-Wz9a" (no ambiguous characters). */
function tempPassword(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
  const pick = () => Array.from(crypto.randomBytes(4), (b) => chars[b % chars.length]).join('');
  return `${pick()}-${pick()}-${pick()}`;
}

/** Admin may manage everyone; HOD may manage teachers and students only. */
async function requireManager(targetRole?: string) {
  const me = await requireUser(['admin', 'hod']);
  if (me.role === 'hod' && targetRole && !['teacher', 'student'].includes(targetRole)) {
    throw new Error('A Head of Department can create or manage Teacher and Student accounts only.');
  }
  return me;
}

export async function createUserAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  return guard(async () => {
    const role = str(fd, 'role') as UserRole;
    await requireManager(role);
    const full_name = str(fd, 'full_name');
    const email = str(fd, 'email').toLowerCase();
    const department = str(fd, 'department');
    let password = String(fd.get('password') ?? '').trim();
    if (!full_name) return fail('Enter the full name.');
    if (!EMAIL_RE.test(email)) return fail('Enter a valid email address.');
    if (!ROLES.includes(role)) return fail('Choose a role.');
    if (password && password.length < 8) return fail('Password must be at least 8 characters, or leave it empty to generate one.');
    if (await get('SELECT id FROM users WHERE email = ?', email)) return fail(`An account for ${email} already exists.`);
    const generated = !password;
    if (generated) password = tempPassword();
    await run('INSERT INTO users (email, password_hash, full_name, role, department) VALUES (?, ?, ?, ?, ?)', email, hashPassword(password), full_name, role, department || null);
    refreshAll();
    return ok(
      `${full_name} (${role}) can now sign in with ${email}` +
        (generated ? ` and temporary password:  ${password}\nCopy it now and share it privately — it is not shown again.` : '.')
    );
  });
}

/** CSV / Excel paste: full_name, email, role, department (header optional). Passwords are generated. */
export async function importUsersAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  return guard(async () => {
    const me = await requireManager();
    const file = fd.get('file');
    const text = file && typeof file === 'object' && (file as File).size > 0 ? await (file as File).text() : str(fd, 'csv');
    const rows = text
      .replace(/\r/g, '')
      .split('\n')
      .map((l) => l.split(/[,\t]/).map((c) => c.trim().replace(/^"|"$/g, '')))
      .filter((r) => r.some(Boolean));
    if (rows.length && /name/i.test(rows[0][0] ?? '') && /mail/i.test(rows[0][1] ?? '')) rows.shift();
    if (!rows.length) return fail('Paste at least one line: full name, email, role.');
    if (rows.length > 300) return fail('Import at most 300 users at a time.');

    const created: string[] = [];
    const skipped: string[] = [];
    for (const [full_name, emailRaw, roleRaw, department] of rows) {
      const email = (emailRaw ?? '').toLowerCase();
      const role = ((roleRaw ?? 'student').toLowerCase() || 'student') as UserRole;
      if (!full_name || !EMAIL_RE.test(email) || !ROLES.includes(role)) {
        skipped.push(`${emailRaw || full_name || '?'} (invalid row)`);
        continue;
      }
      if (me.role === 'hod' && !['teacher', 'student'].includes(role)) {
        skipped.push(`${email} (HOD cannot create ${role})`);
        continue;
      }
      if (await get('SELECT id FROM users WHERE email = ?', email)) {
        skipped.push(`${email} (already exists)`);
        continue;
      }
      const pw = tempPassword();
      await run('INSERT INTO users (email, password_hash, full_name, role, department) VALUES (?, ?, ?, ?, ?)', email, hashPassword(pw), full_name, role, department || null);
      created.push(`${email}  ${pw}`);
    }
    refreshAll();
    if (!created.length) return fail(`No accounts created. Skipped: ${skipped.join(', ')}`);
    return ok(
      `Created ${created.length} account(s). Temporary passwords (copy now — not shown again):\n${created.join('\n')}` +
        (skipped.length ? `\n\nSkipped: ${skipped.join(', ')}` : '')
    );
  });
}

export async function resetPasswordAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  return guard(async () => {
    const target = await get<{ id: number; email: string; role: string; password_hash: string }>('SELECT id, email, role, password_hash FROM users WHERE id = ?', num(fd, 'user_id'));
    if (!target) return fail('User not found.');
    await requireManager(target.role);
    if (target.password_hash === SUPABASE_AUTH_MARK) {
      return fail('This account signs in through Supabase Authentication — reset its password in Supabase → Authentication → Users.');
    }
    const pw = tempPassword();
    await run('UPDATE users SET password_hash = ? WHERE id = ?', hashPassword(pw), target.id);
    await run('DELETE FROM sessions WHERE user_id = ?', target.id); // sign out everywhere
    return ok(`New temporary password for ${target.email}:  ${pw}\nShare it privately. The user has been signed out of all devices.`);
  });
}

export async function deleteUserAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  return guard(async () => {
    const target = await get<{ id: number; email: string; role: string }>('SELECT id, email, role FROM users WHERE id = ?', num(fd, 'user_id'));
    if (!target) return fail('User not found.');
    const me = await requireManager(target.role);
    if (target.id === me.id) return fail('You cannot remove your own account.');
    if (target.role === 'admin') {
      const admins = await all<{ id: number }>("SELECT id FROM users WHERE role = 'admin'");
      if (admins.length <= 1) return fail('You cannot remove the last administrator.');
    }
    await run('DELETE FROM users WHERE id = ?', target.id); // their courses stay, with no instructor assigned
    refreshAll();
    return ok(`${target.email} removed.`);
  });
}

export async function changeRoleAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  return guard(async () => {
    const role = str(fd, 'role');
    const target = await get<{ id: number; role: string }>('SELECT id, role FROM users WHERE id = ?', num(fd, 'user_id'));
    if (!target) return fail('User not found.');
    if (!ROLES.includes(role as UserRole)) return fail('Invalid role.');
    const me = await requireManager(target.role);
    await requireManager(role); // HOD cannot promote to admin/hod
    if (target.id === me.id && role !== me.role) return fail('You cannot change your own role.');
    if (target.role === 'admin' && role !== 'admin') {
      const admins = await all<{ id: number }>("SELECT id FROM users WHERE role = 'admin'");
      if (admins.length <= 1) return fail('Keep at least one administrator.');
    }
    await run('UPDATE users SET role = ? WHERE id = ?', role, target.id);
    refreshAll();
    return ok('Role updated.');
  });
}
