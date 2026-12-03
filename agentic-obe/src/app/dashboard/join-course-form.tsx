'use client';

import { Hash, KeyRound, LogIn } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { ActionForm, SubmitButton } from '@/components/ui/action-form';
import { joinCourseAction } from '@/app/actions/enroll';

export function JoinCourseForm() {
  return (
    <ActionForm action={joinCourseAction} resetOnSuccess className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
      <Input
        id="join_code"
        name="code"
        label="Course code"
        placeholder="e.g. K7MX2Q"
        icon={KeyRound}
        required
        autoComplete="off"
        maxLength={12}
        className="font-mono uppercase tracking-widest placeholder:normal-case placeholder:tracking-normal"
      />
      <Input id="join_roll" name="roll_no" label="Your roll number" placeholder="e.g. 25-CS-101" icon={Hash} required autoComplete="off" />
      <SubmitButton className="h-10 gap-2" pendingText="Joining…">
        <LogIn className="h-4 w-4" /> Join course
      </SubmitButton>
    </ActionForm>
  );
}
