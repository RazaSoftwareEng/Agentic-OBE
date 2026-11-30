import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { AlertTriangle, ArrowRight, ShieldPlus } from 'lucide-react';
import { LoginForm } from '@/components/auth/login-form';
import { AuthLayout } from '@/components/auth/auth-layout';
import { getCurrentUser } from '@/lib/auth';
import { hasAnyUser } from '@/lib/queries';
import { isEphemeralDb } from '@/lib/db';

export const metadata: Metadata = { title: 'Sign in' };

export default async function LoginPage() {
  if (await getCurrentUser()) redirect('/dashboard');
  // Always show the sign-in form; on a brand-new database also offer the one-time setup.
  const needsSetup = !(await hasAnyUser());

  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to manage your courses, outcomes and reports.">
      <div className="space-y-6">
        {needsSetup && (
          <Link
            href="/setup"
            className="group flex items-center gap-3 rounded-2xl border border-indigo-200 bg-indigo-50/70 p-4 transition hover:border-indigo-300 hover:bg-indigo-50"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-sky-500 text-white shadow-md shadow-indigo-500/30">
              <ShieldPlus className="h-5 w-5" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold text-slate-900">No accounts in this database yet</span>
              <span className="block text-xs text-slate-600">Sign in below with a user from Supabase → Authentication, or create the administrator here.</span>
            </span>
            <ArrowRight className="h-4 w-4 shrink-0 text-indigo-500 transition-transform group-hover:translate-x-0.5" />
          </Link>
        )}
        <LoginForm />
        <p className="text-center text-sm text-slate-500">
          Don&apos;t have an account?{' '}
          <Link href="/register" className="font-semibold text-indigo-600 hover:underline">Create one</Link>
        </p>
        {isEphemeralDb() && (
          <div className="flex gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
            <div>
              <p className="font-semibold">Temporary database</p>
              <p className="mt-0.5 text-amber-800">
                This deployment has no DATABASE_URL, so data lives in /tmp and is lost when Vercel recycles the server. Add your Supabase connection string in
                Vercel → Settings → Environment Variables, then redeploy.
              </p>
            </div>
          </div>
        )}
      </div>
    </AuthLayout>
  );
}
