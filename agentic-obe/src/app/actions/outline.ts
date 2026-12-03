'use server';

import { requireUser, STAFF_ROLES } from '@/lib/auth';
import { generateOutline } from '@/lib/ai';

/** Called from the planner: returns a drafted outline for the teacher to review. */
export async function generateOutlineAction(input: {
  title: string;
  code?: string;
  creditHours?: number;
  labCreditHours?: number;
  totalWeeks?: number;
  level?: string;
  notes?: string;
}): Promise<{ ok: true; text: string } | { ok: false; error: string }> {
  await requireUser(STAFF_ROLES);
  const title = String(input.title ?? '').trim().slice(0, 150);
  if (title.length < 3) return { ok: false, error: 'Enter the course title first.' };
  const clamp = (n: unknown, lo: number, hi: number) => (Number.isFinite(Number(n)) ? Math.min(hi, Math.max(lo, Number(n))) : undefined);
  try {
    const text = await generateOutline({
      title,
      code: String(input.code ?? '').trim().slice(0, 20) || undefined,
      creditHours: clamp(input.creditHours, 1, 6),
      labCreditHours: clamp(input.labCreditHours, 0, 3),
      totalWeeks: clamp(input.totalWeeks, 8, 20),
      level: String(input.level ?? '').trim().slice(0, 100) || undefined,
      notes: String(input.notes ?? '').trim().slice(0, 500) || undefined,
    });
    return { ok: true, text };
  } catch (e) {
    return { ok: false, error: (e as Error).message.replace(/Gemini HTTP (\d+):[\s\S]*/, 'Gemini error $1 — please try again.') };
  }
}
