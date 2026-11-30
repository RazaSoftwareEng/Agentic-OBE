import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import { hasAnyUser } from '@/lib/queries';
import { RegisterForm } from '@/components/auth/register-form';
import { AuthLayout } from '@/components/auth/auth-layout';

export const metadata: Metadata = { title: 'Create account' };

export default async function RegisterPage() {
  await connection(); // decide per request, never at build time
  if (!(await hasAnyUser())) redirect('/setup');
  return (
    <AuthLayout title="Create your account" subtitle="Join Agentic OBE and start planning your courses with AI.">
      <div className="space-y-6">
        <RegisterForm />
        <p className="text-center text-sm text-slate-500">
          Already have an account?{' '}
          <Link href="/login" className="font-semibold text-indigo-600 hover:underline">Sign in</Link>
        </p>
      </div>
    </AuthLayout>
  );
}
