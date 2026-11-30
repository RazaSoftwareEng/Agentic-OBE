import Link from 'next/link';
import { GraduationCap } from 'lucide-react';
import { cn } from '@/lib/utils';

export const APP_NAME = 'Agentic OBE';
export const APP_TAGLINE = 'AI-Based OBE Academic Planning';

/** Brand mark + wordmark. `tone="light"` for dark backgrounds. */
export function Logo({ tone = 'dark', href = '/', className, showTagline }: { tone?: 'dark' | 'light'; href?: string; className?: string; showTagline?: boolean }) {
  return (
    <Link href={href} className={cn('flex items-center gap-2.5', className)} aria-label={`${APP_NAME} home`}>
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-sky-500 text-white shadow-lg shadow-indigo-500/30">
        <GraduationCap className="h-5 w-5" />
      </span>
      <span className="leading-tight">
        <span className={cn('block font-display text-lg font-extrabold tracking-tight', tone === 'light' ? 'text-white' : 'text-slate-900')}>
          Agentic <span className={tone === 'light' ? 'text-sky-300' : 'text-indigo-600'}>OBE</span>
        </span>
        {showTagline && <span className={cn('block text-[11px] font-medium', tone === 'light' ? 'text-indigo-200' : 'text-slate-500')}>{APP_TAGLINE}</span>}
      </span>
    </Link>
  );
}
