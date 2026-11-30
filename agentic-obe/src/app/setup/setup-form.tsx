'use client';

import { useActionState } from 'react';
import { ArrowRight, Building2, GraduationCap, UserRound } from 'lucide-react';
import { setupAction } from '@/app/actions/setup';
import { Input } from '@/components/ui/input';
import { PasswordInput } from '@/components/ui/password-input';
import { SubmitButton } from '@/components/ui/action-form';

function Section({ icon: Icon, title, children }: { icon: React.ElementType; title: string; children: React.ReactNode }) {
  return (
    <fieldset className="space-y-3">
      <legend className="mb-1 flex items-center gap-2 text-sm font-semibold text-slate-800">
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600"><Icon className="h-4 w-4" /></span>
        {title}
      </legend>
      {children}
    </fieldset>
  );
}

export function SetupForm() {
  const [state, action] = useActionState(setupAction, null);
  return (
    <form action={action} className="space-y-6">
      <Section icon={UserRound} title="Administrator account">
        <Input id="full_name" name="full_name" label="Full name" placeholder="Dr. Ahmed Khan" required autoComplete="name" />
        <Input id="email" name="email" type="email" label="Email" placeholder="admin@university.edu.pk" required autoComplete="email" />
        <div className="grid grid-cols-2 gap-3">
          <PasswordInput id="password" name="password" label="Password" minLength={8} required autoComplete="new-password" />
          <PasswordInput id="password_confirm" name="password_confirm" label="Confirm" minLength={8} required autoComplete="new-password" />
        </div>
      </Section>

      <Section icon={Building2} title="Institution">
        <Input id="university_name" name="university_name" label="University name" placeholder="University of Engineering & Technology" required />
        <div className="grid grid-cols-2 gap-3">
          <Input id="department_name" name="department_name" label="Department" placeholder="Computer Science" />
          <Input id="accreditation_body" name="accreditation_body" label="Accreditation body" placeholder="PEC / NCEAC" />
        </div>
      </Section>

      <Section icon={GraduationCap} title="First degree program (optional)">
        <div className="grid grid-cols-[1fr_2fr] gap-3">
          <Input id="program_code" name="program_code" label="Code" placeholder="BSCS" />
          <Input id="program_name" name="program_name" label="Name" placeholder="BS Computer Science" />
        </div>
        <label className="flex items-center gap-2 text-sm text-slate-600">
          <input type="checkbox" name="standard_plos" defaultChecked className="h-4 w-4 rounded border-slate-300" />
          Add the 12 standard Washington Accord PLOs (editable later)
        </label>
      </Section>

      {state?.message && <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">{state.message}</p>}
      <SubmitButton className="h-11 w-full" pendingText="Setting up…">
        Create admin & open dashboard <ArrowRight className="h-4 w-4" />
      </SubmitButton>
    </form>
  );
}
