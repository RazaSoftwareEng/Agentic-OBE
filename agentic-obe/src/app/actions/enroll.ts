'use server';

import { get, run } from '@/lib/db';
import { ensureJoinCode, newCode } from '@/lib/enroll';
import { requireUser } from '@/lib/auth';
import { fail, guard, num, ok, refreshAll, requireCourseEditor, str, type ActionResult } from './common';

/** Student: join a course with the code the teacher shared. */
export async function joinCourseAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  return guard(async () => {
    const me = await requireUser(['student']);
    const code = str(fd, 'code').toUpperCase().replace(/[^A-Z0-9]/g, '');
    const roll = str(fd, 'roll_no').toUpperCase();
    if (code.length < 4) return fail('Enter the course code your teacher shared.');
    if (!roll) return fail('Enter your roll number.');

    const jc = await get<{ course_id: number; is_open: number; code: string; title: string }>(
      'SELECT j.course_id, j.is_open, c.code, c.title FROM course_join_codes j JOIN courses c ON c.id = j.course_id WHERE j.code = ?',
      code
    );
    if (!jc) return fail('No course found with this code. Check it with your teacher.');
    if (!jc.is_open) return fail(`Joining ${jc.code} is closed. Ask your teacher to open enrolment.`);

    if (await get('SELECT id FROM students WHERE course_id = ? AND lower(email) = lower(?)', jc.course_id, me.email)) {
      return fail(`You are already enrolled in ${jc.code} — ${jc.title}.`);
    }
    if (await get('SELECT id FROM students WHERE course_id = ? AND upper(roll_no) = ?', jc.course_id, roll)) {
      return fail(`Roll number ${roll} is already registered in ${jc.code}. If that is you, ask your teacher to add your email to it.`);
    }
    await run('INSERT INTO students (course_id, roll_no, name, email) VALUES (?, ?, ?, ?)', jc.course_id, roll, me.full_name, me.email.toLowerCase());
    refreshAll();
    return ok(`Enrolled in ${jc.code} — ${jc.title}. Your results will appear here as marks are entered.`);
  });
}

/** Teacher: open or close self-enrolment. */
export async function toggleJoinAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  return guard(async () => {
    const courseId = num(fd, 'course_id');
    await requireCourseEditor(courseId);
    const cur = await ensureJoinCode(courseId);
    const open = cur.is_open ? 0 : 1;
    await run('UPDATE course_join_codes SET is_open = ? WHERE course_id = ?', open, courseId);
    refreshAll();
    return ok(open ? 'Students can now join with the code.' : 'Joining closed — the code no longer works.');
  });
}

/** Teacher: replace the code (e.g. it was shared outside the class). */
export async function regenerateJoinCodeAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  return guard(async () => {
    const courseId = num(fd, 'course_id');
    await requireCourseEditor(courseId);
    await ensureJoinCode(courseId);
    for (let i = 0; i < 5; i++) {
      try {
        await run('UPDATE course_join_codes SET code = ? WHERE course_id = ?', newCode(), courseId);
        refreshAll();
        return ok('New code created. The old code no longer works.');
      } catch {
        /* unique clash, retry */
      }
    }
    return fail('Could not create a new code, please try again.');
  });
}
