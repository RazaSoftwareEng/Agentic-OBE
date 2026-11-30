'use client';

import { KeyRound, Lock } from 'lucide-react';
import { PasswordInput } from '@/components/ui/password-input';
import { ActionForm, SubmitButton } from '@/components/ui/action-form';
import { changePasswordAction } from '@/app/actions/account';

export function PasswordForm() {
  return (
    <ActionForm action={changePasswordAction} resetOnSuccess className="max-w-md space-y-3">
      <PasswordInput id="current_password" name="current_password" label="Current password" icon={Lock} required autoComplete="current-password" />
      <PasswordInput id="new_password" name="new_password" label="New password" placeholder="At least 8 characters" icon={KeyRound} required minLength={8} autoComplete="new-password" />
      <PasswordInput id="confirm_password" name="confirm_password" label="Confirm new password" icon={KeyRound} required minLength={8} autoComplete="new-password" />
      <SubmitButton pendingText="Saving…"><KeyRound className="h-4 w-4" /> Update password</SubmitButton>
    </ActionForm>
  );
}
