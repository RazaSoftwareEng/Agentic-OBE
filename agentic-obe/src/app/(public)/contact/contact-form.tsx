'use client';

import { useActionState, useEffect, useRef } from 'react';
import { CheckCircle2, Send } from 'lucide-react';
import { submitContactAction } from '@/app/actions/contact';
import { Input } from '@/components/ui/input';
import { Label, Select, Textarea } from '@/components/ui/field';
import { SubmitButton } from '@/components/ui/action-form';

const SUBJECTS = ['Request a demo', 'Use it at my university / department', 'Technical support', 'Feedback or suggestion', 'Other'];

export function ContactForm() {
  const [state, action] = useActionState(submitContactAction, null);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state?.ok) ref.current?.reset();
  }, [state]);

  return (
    <form ref={ref} action={action} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Input id="name" name="name" label="Your name" placeholder="Dr. Ahmed Khan" required maxLength={100} autoComplete="name" />
        <Input id="email" name="email" type="email" label="Email" placeholder="you@university.edu.pk" required maxLength={200} autoComplete="email" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input id="organization" name="organization" label="University / department (optional)" placeholder="Department of Computer Science" maxLength={150} />
        <div className="space-y-1.5">
          <Label htmlFor="subject">Subject</Label>
          <Select id="subject" name="subject" required defaultValue="">
            <option value="" disabled>Choose a subject…</option>
            {SUBJECTS.map((s) => <option key={s} value={s}>{s}</option>)}
          </Select>
        </div>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="message">Message</Label>
        <Textarea id="message" name="message" rows={6} required minLength={10} maxLength={4000} placeholder="Tell us about your program, number of courses, or your question…" />
      </div>
      {/* honeypot — hidden from people, filled by bots */}
      <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      {state?.message && (
        <p role="status" className={`flex items-start gap-2 rounded-xl px-3 py-2.5 text-sm ${state.ok ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-700'}`}>
          {state.ok && <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />} {state.message}
        </p>
      )}
      <SubmitButton className="h-11 w-full sm:w-auto" pendingText="Sending…">
        <Send className="h-4 w-4" /> Send message
      </SubmitButton>
    </form>
  );
}
