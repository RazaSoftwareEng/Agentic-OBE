'use client';

import { useActionState } from 'react';
import { ArrowRight, AlertCircle, Building2, CheckCircle2, GraduationCap, Lock, Mail, BookOpen, User } from 'lucide-react';
import { registerAction } from '@/app/actions/auth';
import { Input } from '@/components/ui/input';
import { PasswordInput } from '@/components/ui/password-input';
import { SubmitButton } from '@/components/ui/action-form';

const ROLES = [
  { value: 'student', label: 'Student', hint: 'View my results', icon: GraduationCap },
  { value: 'teacher', label: 'Teacher', hint: 'Plan my courses', icon: BookOpen },
] as const;

export function RegisterForm() {
  const [state, action] = useActionState(registerAction, null);
  return (
    <form action={action} className="space-y-4">
      <fieldset>
        <legend className="mb-1.5 block text-sm font-medium text-slate-700">I am a</legend>
        <div className="grid grid-cols-2 gap-3">
          {ROLES.map((r) => (
            <label key={r.value} className="group relative cursor-pointer">
              <input type="radio" name="role" value={r.value} defaultChecked={r.value === 'student'} className="peer sr-only" />
              <div className="flex h-full items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm transition-all hover:border-indigo-300 peer-checked:border-indigo-500 peer-checked:bg-indigo-50/70 peer-checked:shadow-indigo-500/10 peer-checked:ring-4 peer-checked:ring-indigo-500/10 peer-focus-visible:ring-4 peer-focus-visible:ring-indigo-500/25">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-500 transition-colors group-has-[:checked]:bg-indigo-600 group-has-[:checked]:text-white group-has-[:checked]:shadow-md group-has-[:checked]:shadow-indigo-500/30">
                  <r.icon className="h-5 w-5" />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-slate-900">{r.label}</span>
                  <span className="block truncate text-xs text-slate-500">{r.hint}</span>
                </span>
              </div>
              <CheckCircle2 className="absolute right-2.5 top-2.5 h-4 w-4 scale-50 text-indigo-600 opacity-0 transition-all peer-checked:scale-100 peer-checked:opacity-100" />
            </label>
          ))}
        </div>
      </fieldset>

      <Input id="full_name" name="full_name" label="Full Name" placeholder="Enter your full name" icon={User} required autoComplete="name" />
      <Input id="email" name="email" label="Email Address" type="email" placeholder="you@university.edu" icon={Mail} required autoComplete="email" />
      <PasswordInput id="password" name="password" label="Password" placeholder="At least 6 characters" icon={Lock} required minLength={6} autoComplete="new-password" />
      <Input id="department" name="department" label="Department" placeholder="Computer Science" icon={Building2} />

      <p className="rounded-xl bg-slate-50 px-3 py-2 text-xs leading-relaxed text-slate-500 ring-1 ring-inset ring-slate-100">
        Students see results for courses where their email is enrolled. HOD / Admin roles are granted by an administrator.
      </p>

      {state?.message && (
        <p className="flex items-start gap-2 rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700 ring-1 ring-inset ring-rose-100">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {state.message}
        </p>
      )}
      <SubmitButton className="h-11 w-full gap-2" pendingText="Creating account…">
        Create Account <ArrowRight className="h-4 w-4" />
      </SubmitButton>
    </form>
  );
}
