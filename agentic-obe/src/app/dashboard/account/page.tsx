import { KeyRound, ShieldCheck, UserCircle2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { PageHeader } from '@/components/ui/field';
import { requireUser } from '@/lib/auth';
import { get } from '@/lib/db';
import { SUPABASE_AUTH_MARK } from '@/lib/supabase-auth';
import { PasswordForm } from './password-form';

export const metadata = { title: 'My Account' };

const ROLE_LABEL: Record<string, string> = { admin: 'Administrator', hod: 'Head of Department', teacher: 'Teacher', student: 'Student' };

export default async function AccountPage() {
  const me = await requireUser();
  const row = await get<{ password_hash: string }>('SELECT password_hash FROM users WHERE id = ?', me.id);
  const viaSupabase = row?.password_hash === SUPABASE_AUTH_MARK;

  return (
    <div className="space-y-8">
      <PageHeader icon={UserCircle2} tone="blue" title="My Account" description="Your profile and sign-in security." />

      <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><UserCircle2 className="h-5 w-5 text-indigo-600" /> Profile</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="space-y-3 text-sm">
              <div><dt className="text-xs text-slate-500">Name</dt><dd className="font-medium text-slate-900">{me.full_name}</dd></div>
              <div><dt className="text-xs text-slate-500">Email</dt><dd className="font-medium text-slate-900">{me.email}</dd></div>
              <div><dt className="text-xs text-slate-500">Role</dt><dd className="mt-0.5"><Badge variant="info">{ROLE_LABEL[me.role] ?? me.role}</Badge></dd></div>
              {me.department && <div><dt className="text-xs text-slate-500">Department</dt><dd className="font-medium text-slate-900">{me.department}</dd></div>}
              <div><dt className="text-xs text-slate-500">Sign-in method</dt><dd className="font-medium text-slate-900">{viaSupabase ? 'Supabase Authentication' : 'Email & password'}</dd></div>
            </dl>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><KeyRound className="h-5 w-5 text-emerald-600" /> Change password</CardTitle>
            <CardDescription>After changing it you stay signed in here; other devices are signed out.</CardDescription>
          </CardHeader>
          <CardContent>
            {viaSupabase ? (
              <p className="flex gap-2 rounded-xl bg-sky-50 px-3 py-2.5 text-sm text-sky-900 ring-1 ring-inset ring-sky-100">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
                This account signs in through Supabase Authentication. Change its password in the Supabase dashboard → Authentication → Users.
              </p>
            ) : (
              <PasswordForm />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
