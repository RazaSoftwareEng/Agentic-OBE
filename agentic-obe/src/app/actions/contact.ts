'use server';

import { get, run } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { fail, guard, num, ok, refreshAll, str, type ActionResult } from './common';

const LIMITS = { name: 100, email: 200, organization: 150, subject: 150, message: 4000 };

/** UTC timestamp in the same 'YYYY-MM-DD HH:MM:SS' format the DB default uses. */
function utcMinus(minutes: number) {
  return new Date(Date.now() - minutes * 60_000).toISOString().replace('T', ' ').slice(0, 19);
}

/** Public contact form (no sign-in). Honeypot + per-email rate limit against spam. */
export async function submitContactAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  return guard(async () => {
    // bots fill every field; humans never see this one
    if (str(fd, 'website')) return ok('Thanks! Your message has been sent.');

    const name = str(fd, 'name');
    const email = str(fd, 'email').toLowerCase();
    const organization = str(fd, 'organization');
    const subject = str(fd, 'subject');
    const message = str(fd, 'message');

    if (name.length < 2) return fail('Please enter your name.');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return fail('Please enter a valid email address.');
    if (!subject) return fail('Please choose a subject.');
    if (message.length < 10) return fail('Please write a message of at least 10 characters.');
    for (const [k, max] of Object.entries(LIMITS)) {
      if (str(fd, k).length > max) return fail(`${k[0].toUpperCase() + k.slice(1)} is too long (max ${max} characters).`);
    }

    const recent = await get<{ n: number }>('SELECT COUNT(*) n FROM contact_messages WHERE email = ? AND created_at > ?', email, utcMinus(10));
    if ((recent?.n ?? 0) >= 3) return fail('You have sent several messages just now. Please wait a few minutes and try again.');

    await run(
      'INSERT INTO contact_messages (name, email, organization, subject, message) VALUES (?, ?, ?, ?, ?)',
      name, email, organization || null, subject, message
    );
    return ok('Thanks! Your message has been sent. We will reply by email.');
  });
}

export async function markMessageReadAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  return guard(async () => {
    await requireUser(['admin', 'hod']);
    await run('UPDATE contact_messages SET is_read = 1 - is_read WHERE id = ?', num(fd, 'id'));
    refreshAll();
    return ok();
  });
}

export async function deleteMessageAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  return guard(async () => {
    await requireUser(['admin', 'hod']);
    await run('DELETE FROM contact_messages WHERE id = ?', num(fd, 'id'));
    refreshAll();
    return ok('Message deleted.');
  });
}
