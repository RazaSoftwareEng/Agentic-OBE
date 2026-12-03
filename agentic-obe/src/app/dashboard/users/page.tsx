import Link from 'next/link';
import { UserPlus, Upload, KeyRound, Trash2, ShieldCheck, BookOpen, GraduationCap, Users, Info } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label, PageHeader, Select, Stat, Textarea, th, td } from '@/components/ui/field';
import { ActionForm, SubmitButton } from '@/components/ui/action-form';
import { requireUser } from '@/lib/auth';
import { all } from '@/lib/db';
import { SUPABASE_AUTH_MARK } from '@/lib/supabase-auth';
import { changeRoleAction, createUserAction, deleteUserAction, importUsersAction, resetPasswordAction } from '@/app/actions/users';
import { cn } from '@/lib/utils';

const ROLE_LABEL: Record<string, string> = { admin: 'Admin', hod: 'HOD', teacher: 'Teacher', student: 'Student' };
const ROLE_PLURAL: Record<string, string> = { admin: 'Administrators', hod: 'Heads of Department', teacher: 'Teachers', student: 'Students' };
const ROLE_BADGE: Record<string, 'info' | 'default' | 'success' | 'warning'> = { admin: 'info', hod: 'default', teacher: 'success', student: 'warning' };

export default async function UsersPage({ searchParams }: { searchParams: Promise<{ role?: string }> }) {
  const me = await requireUser(['admin', 'hod']);
  const { role: filter } = await searchParams;
  const users = await all<{ id: number; full_name: string; email: string; role: string; department: string | null; password_hash: string; courses: number; enrolled: number }>(
    `SELECT u.id, u.full_name, u.email, u.role, u.department, u.password_hash,
            (SELECT COUNT(*) FROM courses c WHERE c.teacher_id = u.id) AS courses,
            (SELECT COUNT(*) FROM students s WHERE lower(s.email) = lower(u.email)) AS enrolled
       FROM users u ORDER BY CASE u.role WHEN 'admin' THEN 0 WHEN 'hod' THEN 1 WHEN 'teacher' THEN 2 ELSE 3 END, u.full_name`
  );
  const count = (r: string) => users.filter((u) => u.role === r).length;
  const shown = filter && ROLE_LABEL[filter] ? users.filter((u) => u.role === filter) : users;
  const canManage = (role: string) => me.role === 'admin' || ['teacher', 'student'].includes(role);
  // click a card to list that role below; click the active card again to clear
  const cardHref = (r: string) => (filter === r ? '/dashboard/users#all-users' : `/dashboard/users?role=${r}#all-users`);
  const roleOptions = me.role === 'admin' ? ['teacher', 'student', 'hod', 'admin'] : ['teacher', 'student'];

  return (
    <div className="space-y-8">
      <PageHeader icon={Users} tone="purple" title="Users & Access" description="Create accounts for teachers, HODs and students, set roles and reset passwords." />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <Stat label="Administrators" value={count('admin')} icon={ShieldCheck} tone="purple" href={cardHref('admin')} active={filter === 'admin'} />
        <Stat label="Heads of Dept." value={count('hod')} icon={ShieldCheck} tone="blue" href={cardHref('hod')} active={filter === 'hod'} />
        <Stat label="Teachers" value={count('teacher')} icon={BookOpen} tone="green" href={cardHref('teacher')} active={filter === 'teacher'} />
        <Stat label="Students" value={count('student')} icon={GraduationCap} tone="orange" href={cardHref('student')} active={filter === 'student'} />
      </div>

      <div className="flex gap-3 rounded-2xl border border-sky-200 bg-sky-50/70 p-4 text-sm text-sky-900">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-sky-600" />
        <div className="space-y-1">
          <p><strong>Teachers:</strong> create their account here, then pick them as <em>Instructor</em> when creating a course.</p>
          <p>
            <strong>Students:</strong> enrol them in a course on <Link className="font-semibold underline" href="/dashboard/students">Students &amp; Marks</Link> (roll no. + email).
            To let a student sign in and see their own results, also create a <em>Student</em> account here with the <strong>same email</strong>.
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><UserPlus className="h-5 w-5 text-indigo-600" /> Add a user</CardTitle>
            <CardDescription>Leave the password empty to generate a temporary one.</CardDescription>
          </CardHeader>
          <CardContent>
            <ActionForm action={createUserAction} resetOnSuccess className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <Input id="u_name" name="full_name" label="Full name" placeholder="Dr. Sara Ahmed" required />
                <Input id="u_email" name="email" type="email" label="Email" placeholder="sara@university.edu.pk" required />
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <Label htmlFor="u_role">Role</Label>
                  <Select id="u_role" name="role" defaultValue="teacher">
                    {roleOptions.map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
                  </Select>
                </div>
                <Input id="u_dept" name="department" label="Department" placeholder="Computer Science" />
                <Input id="u_pw" name="password" type="text" label="Password (optional)" placeholder="auto-generate" autoComplete="off" minLength={8} />
              </div>
              <SubmitButton pendingText="Creating…"><UserPlus className="h-4 w-4" /> Create account</SubmitButton>
            </ActionForm>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Upload className="h-5 w-5 text-emerald-600" /> Bulk import</CardTitle>
            <CardDescription>One user per line: <code className="text-xs">full name, email, role, department</code>. Role: teacher, student{me.role === 'admin' ? ', hod or admin' : ''}.</CardDescription>
          </CardHeader>
          <CardContent>
            <ActionForm action={importUsersAction} resetOnSuccess className="space-y-3">
              <input type="file" name="file" accept=".csv,.txt" className="text-sm" />
              <Textarea name="csv" rows={4} placeholder={'full_name,email,role,department\nDr. Sara Ahmed,sara@uni.edu.pk,teacher,CS\nAli Raza,ali@uni.edu.pk,student,CS'} />
              <SubmitButton variant="outline" pendingText="Importing…"><Upload className="h-4 w-4" /> Import users</SubmitButton>
            </ActionForm>
          </CardContent>
        </Card>
      </div>

      <Card id="all-users" className="scroll-mt-24">
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <CardTitle>{filter && ROLE_LABEL[filter] ? `${ROLE_PLURAL[filter]}` : 'All users'} <span className="font-normal text-slate-400">({shown.length})</span></CardTitle>
            <div className="flex flex-wrap gap-1.5">
              {[['', 'All'], ['admin', 'Admins'], ['hod', 'HODs'], ['teacher', 'Teachers'], ['student', 'Students']].map(([r, label]) => (
                <Link
                  key={r}
                  href={r ? `/dashboard/users?role=${r}#all-users` : '/dashboard/users#all-users'}
                  className={cn('rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset', (filter ?? '') === r ? 'bg-indigo-600 text-white ring-indigo-600' : 'bg-white text-slate-600 ring-slate-200 hover:bg-slate-50')}
                >
                  {label}
                </Link>
              ))}
            </div>
          </div>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full">
            <thead className="border-b border-slate-200">
              <tr><th className={th}>User</th><th className={th}>Role</th><th className={th}>Courses</th><th className={th}>Sign-in</th><th className={th}>Actions</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {shown.map((u) => {
                const manageable = canManage(u.role) && u.id !== me.id;
                const viaSupabase = u.password_hash === SUPABASE_AUTH_MARK;
                return (
                  <tr key={`${u.id}-${u.role}`}>
                    <td className={td}>
                      <p className="font-medium text-slate-900">{u.full_name} {u.id === me.id && <span className="text-xs text-slate-400">(you)</span>}</p>
                      <p className="text-xs text-slate-500">{u.email}{u.department ? ` · ${u.department}` : ''}</p>
                    </td>
                    <td className={td}>
                      {manageable ? (
                        <ActionForm action={changeRoleAction} inlineMessage className="flex items-center gap-1.5">
                          <input type="hidden" name="user_id" value={u.id} />
                          <Select name="role" defaultValue={u.role} className="h-8 w-28 py-0 text-xs">
                            {roleOptions.map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
                          </Select>
                          <SubmitButton size="sm" variant="outline">Save</SubmitButton>
                        </ActionForm>
                      ) : (
                        <Badge variant={ROLE_BADGE[u.role]}>{ROLE_LABEL[u.role]}</Badge>
                      )}
                    </td>
                    <td className={td}>
                      {u.role === 'student' ? (
                        <Link href={`/dashboard/enrollments?q=${encodeURIComponent(u.email)}#list`} className="text-xs font-semibold text-indigo-600 hover:underline">
                          {u.enrolled ? `${u.enrolled} enrolled` : 'Not enrolled'} · manage
                        </Link>
                      ) : (
                        u.courses || '—'
                      )}
                    </td>
                    <td className={td}>
                      <span className="text-xs text-slate-500">{viaSupabase ? 'Supabase Auth' : 'Password'}</span>
                    </td>
                    <td className={td}>
                      {manageable ? (
                        <div className="flex flex-wrap items-start gap-1">
                          {!viaSupabase && (
                            <ActionForm action={resetPasswordAction} confirm={`Reset the password for ${u.email}? They will be signed out.`} inlineMessage className="max-w-xs">
                              <input type="hidden" name="user_id" value={u.id} />
                              <SubmitButton size="sm" variant="ghost" pendingText="…"><KeyRound className="h-3.5 w-3.5" /> Reset password</SubmitButton>
                            </ActionForm>
                          )}
                          <ActionForm action={deleteUserAction} confirm={`Remove ${u.email}? Their courses stay but will have no instructor.`} inlineMessage>
                            <input type="hidden" name="user_id" value={u.id} />
                            <SubmitButton size="sm" variant="ghost" pendingText="…" className="text-rose-600 hover:bg-rose-50"><Trash2 className="h-3.5 w-3.5" /> Remove</SubmitButton>
                          </ActionForm>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
              {!shown.length && <tr><td className={td} colSpan={5}>No users in this group yet.</td></tr>}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
