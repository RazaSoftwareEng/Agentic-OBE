'use server';

import { redirect } from 'next/navigation';
import { batch, run, type Statement } from '@/lib/db';
import { hasAnyUser } from '@/lib/queries';
import { createSession, hashPassword } from '@/lib/auth';
import { saveSettings } from '@/lib/settings';
import { STANDARD_PLOS } from '@/lib/constants';
import { fail, str, type ActionResult } from './common';

/**
 * First-run setup: creates the first administrator, the institution settings and
 * (optionally) the first degree program with the 12 standard PLOs.
 * Only works while the database has no users.
 */
export async function setupAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const full_name = str(fd, 'full_name');
  const email = str(fd, 'email').toLowerCase();
  const password = String(fd.get('password') ?? '');
  const university = str(fd, 'university_name');
  const department = str(fd, 'department_name');
  const programCode = str(fd, 'program_code').toUpperCase();
  const programName = str(fd, 'program_name');

  if (!full_name) return fail('Enter your full name.');
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return fail('Enter a valid email address.');
  if (password.length < 8) return fail('Use a password of at least 8 characters.');
  if (password !== String(fd.get('password_confirm') ?? '')) return fail('Passwords do not match.');
  if (!university) return fail('Enter your university name.');
  if (programCode && !programName) return fail('Enter the program name, or leave both program fields empty.');

  if (await hasAnyUser()) return fail('Setup is already complete — please sign in.');
  // claim setup atomically so two simultaneous submissions cannot both create an admin
  const claim = await run('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO NOTHING', 'setup_completed', new Date().toISOString());
  if (!claim.changes) return fail('Setup is already complete — please sign in.');

  try {
    const { id } = await run(
      'INSERT INTO users (email, password_hash, full_name, role, department) VALUES (?, ?, ?, ?, ?)',
      email, hashPassword(password), full_name, 'admin', department || null
    );
    await saveSettings({
      university_name: university,
      department_name: department || '',
      accreditation_body: str(fd, 'accreditation_body'),
    });
    if (programCode) {
      const { id: programId } = await run(
        'INSERT INTO programs (name, code, department, accreditation_body) VALUES (?, ?, ?, ?)',
        programName, programCode, department || null, str(fd, 'accreditation_body') || null
      );
      if (fd.get('standard_plos') === 'on') {
        await batch(
          STANDARD_PLOS.map((p): Statement => ['INSERT INTO plos (program_id, number, title, description) VALUES (?, ?, ?, ?)', [programId, p.number, p.title, p.description]])
        );
      }
    }
    await createSession(id);
  } catch (e) {
    await run("DELETE FROM settings WHERE key = 'setup_completed'");
    return fail(`Setup failed: ${(e as Error).message}`);
  }
  redirect('/dashboard');
}
