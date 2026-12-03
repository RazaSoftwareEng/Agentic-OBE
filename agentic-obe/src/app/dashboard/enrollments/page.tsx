import Link from 'next/link';
import { BookOpen, GraduationCap, Pencil, Search, Trash2, UserCheck, UserPlus, UserX, ClipboardList } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { EmptyState, Label, PageHeader, Select, Stat, th, td } from '@/components/ui/field';
import { ActionForm, SubmitButton } from '@/components/ui/action-form';
import { requireUser, STAFF_ROLES } from '@/lib/auth';
import { all } from '@/lib/db';
import { listCourses } from '@/lib/queries';
import { enrollStudentAction, removeEnrollmentAction, updateEnrollmentAction } from '@/app/actions/enrollments';

export const metadata = { title: 'Enrollments' };

type Row = { id: number; course_id: number; roll_no: string; name: string; email: string | null; has_account: number; marks: number };

export default async function EnrollmentsPage({ searchParams }: { searchParams: Promise<{ course?: string; q?: string }> }) {
  const me = await requireUser(STAFF_ROLES);
  const sp = await searchParams;
  const courses = await listCourses(me); // admin/HOD: all courses, teacher: own
  const courseIds = courses.map((c) => c.id);
  const courseById = new Map(courses.map((c) => [c.id, c]));
  const filterCourse = Number(sp.course) || 0;
  const q = (sp.q ?? '').trim().toLowerCase();

  const rows = courseIds.length
    ? await all<Row>(
        `SELECT s.id, s.course_id, s.roll_no, s.name, s.email,
                CASE WHEN EXISTS (SELECT 1 FROM users u WHERE lower(u.email) = lower(s.email) AND u.role = 'student') THEN 1 ELSE 0 END AS has_account,
                (SELECT COUNT(*) FROM marks m WHERE m.student_id = s.id) AS marks
           FROM students s
          WHERE s.course_id IN (${courseIds.map(() => '?').join(',')})
          ORDER BY s.course_id DESC, s.roll_no`,
        ...courseIds
      )
    : [];
  const accounts = await all<{ full_name: string; email: string; department: string | null }>(
    "SELECT full_name, email, department FROM users WHERE role = 'student' ORDER BY full_name"
  );
  const enrolledEmails = new Set(rows.map((r) => r.email?.toLowerCase()).filter(Boolean));
  const notEnrolled = accounts.filter((a) => !enrolledEmails.has(a.email.toLowerCase()));

  const shown = rows.filter(
    (r) =>
      (!filterCourse || r.course_id === filterCourse) &&
      (!q || r.roll_no.toLowerCase().includes(q) || r.name.toLowerCase().includes(q) || (r.email ?? '').toLowerCase().includes(q))
  );
  const courseLabel = (id: number) => {
    const c = courseById.get(id);
    return c ? `${c.code} — ${c.title}` : `#${id}`;
  };

  return (
    <div className="space-y-8">
      <PageHeader
        icon={ClipboardList}
        tone="teal"
        title="Enrollments"
        description={me.role === 'teacher' ? 'Add, edit, move or remove students in your courses.' : 'Allow students into courses: add, edit, move or remove enrolments across all courses.'}
      />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <Stat label="Enrolments" value={rows.length} icon={UserCheck} tone="teal" href="/dashboard/enrollments#list" />
        <Stat label="Courses" value={courses.length} icon={BookOpen} tone="blue" />
        <Stat label="Student accounts" value={accounts.length} icon={GraduationCap} tone="purple" href="/dashboard/users?role=student#all-users" />
        <Stat label="Accounts not in any course" value={notEnrolled.length} icon={UserX} tone="orange" sub={notEnrolled.length ? 'Enrol them below' : 'Everyone is enrolled'} />
      </div>

      {!courses.length ? (
        <EmptyState icon={BookOpen} title="No courses yet">Create a course first, then enrol students here.</EmptyState>
      ) : (
        <>
          {/* ------------------------------ Add ------------------------------ */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><UserPlus className="h-5 w-5 text-teal-600" /> Enrol a student</CardTitle>
              <CardDescription>Pick a registered student (name fills in automatically) or type a new one, then tick one or more courses.</CardDescription>
            </CardHeader>
            <CardContent>
              <ActionForm action={enrollStudentAction} resetOnSuccess className="space-y-4">
                <div className="grid gap-3 md:grid-cols-3">
                  <Input id="en_email" name="email" type="email" label="Student email" list="en-accounts" placeholder="Start typing a name or email…" autoComplete="off" />
                  <datalist id="en-accounts">
                    {accounts.map((a) => <option key={a.email} value={a.email}>{a.full_name}{a.department ? ` · ${a.department}` : ''}</option>)}
                  </datalist>
                  <Input id="en_name" name="name" label="Full name" placeholder="Auto-filled for registered students" />
                  <Input id="en_roll" name="roll_no" label="Roll number" placeholder="25-CS-101" required />
                </div>
                <fieldset>
                  <legend className="mb-1.5 text-sm font-medium text-slate-700">Allow into courses</legend>
                  <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {courses.map((c) => (
                      <label key={c.id} className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm transition-colors hover:border-teal-300 has-[:checked]:border-teal-500 has-[:checked]:bg-teal-50/60">
                        <input type="checkbox" name="course_ids" value={c.id} defaultChecked={c.id === filterCourse} className="mt-0.5 h-4 w-4 accent-teal-600" />
                        <span className="min-w-0">
                          <span className="block font-semibold text-slate-900">{c.code}</span>
                          <span className="block truncate text-xs text-slate-500">{c.title} · {c.semester_label}</span>
                        </span>
                      </label>
                    ))}
                  </div>
                </fieldset>
                <SubmitButton pendingText="Enrolling…"><UserPlus className="h-4 w-4" /> Enrol</SubmitButton>
              </ActionForm>
            </CardContent>
          </Card>

          {notEnrolled.length > 0 && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-sm text-amber-900">
              <p className="font-semibold">Registered students not in any course yet:</p>
              <p className="mt-1 text-amber-800">{notEnrolled.slice(0, 12).map((a) => `${a.full_name} (${a.email})`).join(', ')}{notEnrolled.length > 12 ? ` and ${notEnrolled.length - 12} more` : ''}</p>
            </div>
          )}

          {/* ------------------------------ List ------------------------------ */}
          <Card id="list" className="scroll-mt-24">
            <CardHeader>
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <CardTitle>All enrolments <span className="font-normal text-slate-400">({shown.length})</span></CardTitle>
                  <CardDescription>Edit to change roll no., name, email or move to another course.</CardDescription>
                </div>
                <form className="flex flex-wrap items-end gap-2" action="/dashboard/enrollments">
                  <div className="space-y-1">
                    <Label htmlFor="f_course">Course</Label>
                    <Select id="f_course" name="course" defaultValue={filterCourse || ''} className="h-9 w-56 text-xs">
                      <option value="">All courses</option>
                      {courses.map((c) => <option key={c.id} value={c.id}>{c.code} — {c.title}</option>)}
                    </Select>
                  </div>
                  <Input id="f_q" name="q" defaultValue={sp.q ?? ''} placeholder="Search roll, name, email" icon={Search} className="h-9 w-56 text-xs" />
                  <button type="submit" className="h-9 rounded-xl bg-slate-900 px-3 text-xs font-semibold text-white hover:bg-slate-800">Filter</button>
                  {(filterCourse || q) ? <Link href="/dashboard/enrollments#list" className="h-9 rounded-xl px-3 text-xs font-semibold leading-9 text-slate-600 hover:bg-slate-100">Clear</Link> : null}
                </form>
              </div>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b border-slate-200">
                  <tr><th className={th}>Course</th><th className={th}>Roll no.</th><th className={th}>Student</th><th className={th}>Account</th><th className={th}>Marks</th><th className={th}>Actions</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {shown.map((r) => (
                    <tr key={r.id} className="align-top">
                      <td className={td}><span className="font-semibold text-slate-900">{courseById.get(r.course_id)?.code}</span><span className="block text-xs text-slate-500">{courseById.get(r.course_id)?.title}</span></td>
                      <td className={`${td} font-mono text-xs`}>{r.roll_no}</td>
                      <td className={td}><p className="font-medium text-slate-900">{r.name}</p><p className="text-xs text-slate-500">{r.email ?? 'no email'}</p></td>
                      <td className={td}>{r.has_account ? <Badge variant="success" dot>Can sign in</Badge> : <Badge variant="default">No account</Badge>}</td>
                      <td className={td}>{r.marks ? `${r.marks} entered` : '—'}</td>
                      <td className={td}>
                        <div className="flex flex-wrap items-start gap-1">
                          <details className="group">
                            <summary className="inline-flex h-8 cursor-pointer list-none items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold text-indigo-600 hover:bg-indigo-50"><Pencil className="h-3.5 w-3.5" /> Edit</summary>
                            <ActionForm action={updateEnrollmentAction} inlineMessage className="mt-2 w-72 space-y-2 rounded-xl border border-slate-200 bg-white p-3 shadow-lg">
                              <input type="hidden" name="student_id" value={r.id} />
                              <Input id={`roll_${r.id}`} name="roll_no" label="Roll no." defaultValue={r.roll_no} required className="h-9" />
                              <Input id={`name_${r.id}`} name="name" label="Name" defaultValue={r.name} required className="h-9" />
                              <Input id={`email_${r.id}`} name="email" type="email" label="Email" defaultValue={r.email ?? ''} list="en-accounts" className="h-9" />
                              <div className="space-y-1">
                                <Label htmlFor={`course_${r.id}`}>Course</Label>
                                <Select id={`course_${r.id}`} name="course_id" defaultValue={r.course_id} className="h-9 text-xs">
                                  {courses.map((c) => <option key={c.id} value={c.id}>{courseLabel(c.id)}</option>)}
                                </Select>
                                {r.marks > 0 && <p className="text-[11px] text-amber-700">Moving to another course clears this student&apos;s {r.marks} marks.</p>}
                              </div>
                              <SubmitButton size="sm" pendingText="Saving…">Save changes</SubmitButton>
                            </ActionForm>
                          </details>
                          <ActionForm action={removeEnrollmentAction} confirm={`Remove ${r.name} (${r.roll_no}) from ${courseById.get(r.course_id)?.code}? Their marks in this course are deleted.`} inlineMessage>
                            <input type="hidden" name="student_id" value={r.id} />
                            <SubmitButton size="sm" variant="ghost" pendingText="…" className="text-rose-600 hover:bg-rose-50"><Trash2 className="h-3.5 w-3.5" /> Remove</SubmitButton>
                          </ActionForm>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {!shown.length && <tr><td className={td} colSpan={6}>No enrolments match.</td></tr>}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
