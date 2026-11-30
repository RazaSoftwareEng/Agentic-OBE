import Link from 'next/link';
import { Brain, Plus } from 'lucide-react';

/** Buttons shown in "No courses yet" empty states. */
export function NoCourseActions({ hint }: { hint: string }) {
  return (
    <>
      <p>{hint}</p>
      <span className="mt-5 flex flex-wrap items-center justify-center gap-2">
        <Link href="/dashboard/planner" className="inline-flex h-10 items-center gap-2 rounded-xl bg-gradient-to-b from-indigo-500 to-indigo-600 px-4 text-sm font-semibold text-white shadow-md shadow-indigo-600/25">
          <Brain className="h-4 w-4" /> Create with AI Planner
        </Link>
        <Link href="/dashboard/courses" className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50">
          <Plus className="h-4 w-4" /> Add course manually
        </Link>
      </span>
    </>
  );
}
