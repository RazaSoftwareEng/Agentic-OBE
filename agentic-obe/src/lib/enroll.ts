import 'server-only';
import crypto from 'node:crypto';
import { get, run } from './db';

const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no 0/O/1/I

export function newCode(): string {
  return Array.from(crypto.randomBytes(6), (b) => CODE_CHARS[b % CODE_CHARS.length]).join('');
}

/** Returns the course's join code, creating one on first use. */
export async function ensureJoinCode(courseId: number): Promise<{ code: string; is_open: number }> {
  const existing = await get<{ code: string; is_open: number }>('SELECT code, is_open FROM course_join_codes WHERE course_id = ?', courseId);
  if (existing) return existing;
  for (let i = 0; i < 5; i++) {
    const code = newCode();
    try {
      await run('INSERT INTO course_join_codes (course_id, code, is_open) VALUES (?, ?, 1)', courseId, code);
      return { code, is_open: 1 };
    } catch {
      // unique clash (code or a parallel insert for the same course): read again / retry
      const now = await get<{ code: string; is_open: number }>('SELECT code, is_open FROM course_join_codes WHERE course_id = ?', courseId);
      if (now) return now;
    }
  }
  throw new Error('Could not create a join code, please try again.');
}
