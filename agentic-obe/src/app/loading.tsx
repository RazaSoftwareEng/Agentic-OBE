import { GraduationCap } from 'lucide-react';

/** Shown while a whole new section loads (e.g. right after signing in). */
export default function Loading() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-5 px-6" role="status" aria-live="polite">
      <div className="relative">
        <div className="absolute -inset-3 animate-ping rounded-3xl bg-indigo-400/20" />
        <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-sky-500 text-white shadow-xl shadow-indigo-500/30">
          <GraduationCap className="h-8 w-8" />
        </div>
      </div>
      <div className="text-center">
        <p className="font-display text-lg font-extrabold tracking-tight text-slate-900">
          Agentic <span className="text-indigo-600">OBE</span>
        </p>
        <p className="mt-1 flex items-center justify-center gap-2 text-sm text-slate-500">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" /> Loading your workspace…
        </p>
      </div>
    </div>
  );
}
