import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import { AuthLayout } from '@/components/auth/auth-layout';
import { hasAnyUser } from '@/lib/queries';
import { SetupForm } from './setup-form';

export const metadata: Metadata = { title: 'Setup' };

export default async function SetupPage() {
  await connection(); // decide per request, never at build time
  // setup is only available on an empty database
  if (await hasAnyUser()) redirect('/login');
  return (
    <AuthLayout title="Set up Agentic OBE" subtitle="First run: create the administrator account and your institution profile.">
      <SetupForm />
      <p className="mt-6 text-center text-sm text-slate-500">
        Already have an account?{' '}
        <Link href="/login" className="font-semibold text-indigo-600 hover:underline">Sign in</Link>
      </p>
    </AuthLayout>
  );
}
