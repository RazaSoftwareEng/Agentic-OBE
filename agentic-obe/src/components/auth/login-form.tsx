'use client';

import { useActionState, useEffect, useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import { loginAction } from '@/app/actions/auth';
import { Input } from '@/components/ui/input';
import { PasswordInput } from '@/components/ui/password-input';
import { SubmitButton } from '@/components/ui/action-form';

const EMAIL_KEY = 'obe_remember_email';

export function LoginForm() {
  const [state, action] = useActionState(loginAction, null);
  const emailRef = useRef<HTMLInputElement>(null);
  const rememberRef = useRef<HTMLInputElement>(null);

  // pre-fill the email (never the password) if the user chose "Remember me" last time
  useEffect(() => {
    const saved = localStorage.getItem(EMAIL_KEY);
    if (saved && emailRef.current && !emailRef.current.value) {
      emailRef.current.value = saved;
      if (rememberRef.current) rememberRef.current.checked = true;
    }
  }, []);

  const onSubmit = () => {
    const email = emailRef.current?.value.trim();
    if (rememberRef.current?.checked && email) localStorage.setItem(EMAIL_KEY, email);
    else localStorage.removeItem(EMAIL_KEY);
  };

  return (
    <form action={action} onSubmit={onSubmit} className="space-y-4">
      <Input ref={emailRef} id="email" name="email" label="Email Address" type="email" placeholder="you@university.edu.pk" required autoComplete="username" />
      <PasswordInput id="password" name="password" label="Password" placeholder="••••••••" required autoComplete="current-password" />
      <label className="flex cursor-pointer select-none items-center gap-2.5 text-sm text-slate-600" title="Stay signed in on this device for 30 days">
        <input ref={rememberRef} type="checkbox" name="remember" className="h-4 w-4 cursor-pointer rounded border-slate-300 accent-indigo-600" />
        Remember me <span className="text-xs text-slate-400">(stay signed in for 30 days)</span>
      </label>
      {state?.message && <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">{state.message}</p>}
      <SubmitButton className="h-11 w-full gap-2" pendingText="Signing in…">
        Sign In <ArrowRight className="h-4 w-4" />
      </SubmitButton>
    </form>
  );
}
