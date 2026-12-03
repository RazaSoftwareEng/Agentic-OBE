'use server';

import { get, run } from '@/lib/db';
import { requireUser, STAFF_ROLES } from '@/lib/auth';
import { canEditCourse } from '@/lib/queries';
import { fail, guard, num, ok, refreshAll, requireCourseEditor, str, type ActionResult } from './common';

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

/**
 * Enrol one student in one or more courses at once.
 * Staff only; each course must be one the user may edit (admin/HOD: all, teacher: own).
 */
export async function enrollStudentAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  return guard(async () => {
    const me = await requireUser(STAFF_ROLES);
    const courseIds = [...new Set(fd.getAll('course_ids').map(Number).filter((n) => Number.isFinite(n) && n > 0))];
    const roll = str(fd, 'roll_no').toUpperCase();
    const email = str(fd, 'email').toLowerCase();
    let name = str(fd, 'name');

    if (!courseIds.length) return fail('Tick at least one course.');
    if (!roll) return fail('Enter the roll number.');
    if (email && !EMAIL_RE.test(email)) return fail('Enter a valid email address.');
    if (!name && email) name = (await get<{ full_name: string }>('SELECT full_name FROM users WHERE lower(email) = ?', email))?.full_name ?? '';
    if (!name) return fail('Enter the student name (or pick a registered student account).');

    const added: string[] = [];
    const skipped: string[] = [];
    for (const courseId of courseIds) {
      const course = await get<{ code: string }>('SELECT code FROM courses WHERE id = ?', courseId);
      if (!course) continue;
      if (!(await canEditCourse(me, courseId))) {
        skipped.push(`${course.code} (no permission)`);
        continue;
      }
      if (email && (await get('SELECT id FROM students WHERE course_id = ? AND lower(email) = ?', courseId, email))) {
        skipped.push(`${course.code} (already enrolled)`);
        continue;
      }
      if (await get('SELECT id FROM students WHERE course_id = ? AND upper(roll_no) = ?', courseId, roll)) {
        skipped.push(`${course.code} (roll no. ${roll} taken)`);
        continue;
      }
      await run('INSERT INTO students (course_id, roll_no, name, email) VALUES (?, ?, ?, ?)', courseId, roll, name, email || null);
      added.push(course.code);
    }
    refreshAll();
    if (!added.length) return fail(`Not enrolled. ${skipped.join(', ')}`);
    return ok(`${name} enrolled in ${added.join(', ')}.` + (skipped.length ? `\nSkipped: ${skipped.join(', ')}` : ''));
  });
}

/** Edit an enrolment: roll no., name, email, or move it to another course. */
export async function updateEnrollmentAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  return guard(async () => {
    const id = num(fd, 'student_id');
    const cur = await get<{ id: number; course_id: number }>('SELECT id, course_id FROM students WHERE id = ?', id);
    if (!cur) return fail('Enrolment not found.');
    await requireCourseEditor(cur.course_id);

    const roll = str(fd, 'roll_no').toUpperCase();
    const name = str(fd, 'name');
    const email = str(fd, 'email').toLowerCase();
    const target = num(fd, 'course_id', cur.course_id) || cur.course_id;
    if (!roll || !name) return fail('Roll number and name are required.');
    if (email && !EMAIL_RE.test(email)) return fail('Enter a valid email address.');
    if (target !== cur.course_id) await requireCourseEditor(target);

    if (await get('SELECT id FROM students WHERE course_id = ? AND upper(roll_no) = ? AND id <> ?', target, roll, id)) {
      return fail(`Roll number ${roll} is already used in that course.`);
    }
    if (email && (await get('SELECT id FROM students WHERE course_id = ? AND lower(email) = ? AND id <> ?', target, email, id))) {
      return fail(`${email} is already enrolled in that course.`);
    }

    const moved = target !== cur.course_id;
    // marks belong to the old course's questions, so they cannot follow a move
    if (moved) await run('DELETE FROM marks WHERE student_id = ?', id);
    await run('UPDATE students SET roll_no = ?, name = ?, email = ?, course_id = ? WHERE id = ?', roll, name, email || null, target, id);
    refreshAll();
    return ok(moved ? 'Moved to the new course (marks from the old course were cleared).' : 'Enrolment updated.');
  });
}

/** Remove an enrolment (and its marks). */
export async function removeEnrollmentAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  return guard(async () => {
    const id = num(fd, 'student_id');
    const s = await get<{ course_id: number; name: string }>('SELECT course_id, name FROM students WHERE id = ?', id);
    if (!s) return fail('Enrolment not found.');
    await requireCourseEditor(s.course_id);
    await run('DELETE FROM students WHERE id = ?', id);
    refreshAll();
    return ok(`${s.name} removed from the course.`);
  });
}
