import type { Metadata } from 'next';
import Link from 'next/link';
import {
  Upload, Brain, Target, Network, CalendarClock, ClipboardCheck, BarChart3, FileText, ArrowRight, Bot, UserCheck, Cog, Sigma,
} from 'lucide-react';

export const metadata: Metadata = { title: 'How it works' };

type Actor = 'AI' | 'Teacher' | 'System';
const ACTOR: Record<Actor, { icon: React.ElementType; cls: string }> = {
  AI: { icon: Bot, cls: 'bg-violet-50 text-violet-700 ring-violet-200' },
  Teacher: { icon: UserCheck, cls: 'bg-emerald-50 text-emerald-700 ring-emerald-200' },
  System: { icon: Cog, cls: 'bg-sky-50 text-sky-700 ring-sky-200' },
};

const STEPS: Array<{ icon: React.ElementType; title: string; actors: Actor[]; text: string; output: string; tint: string }> = [
  { icon: Upload, title: 'Upload the course outline', actors: ['Teacher'], text: 'Upload a PDF, DOCX or TXT outline, or paste the text. Set the semester start date, lecture days and lab day.', output: 'Outline text', tint: 'from-slate-500 to-slate-700' },
  { icon: Brain, title: 'Extract topics and draft the plan', actors: ['AI'], text: 'NLP and a language model pull out the topics, spread them over a 16-week plan (midterm and final weeks reserved) and break each week into daily sessions.', output: 'Weekly + daily plan', tint: 'from-indigo-500 to-sky-500' },
  { icon: Target, title: 'Suggest measurable CLOs', actors: ['AI', 'Teacher'], text: "AI writes 3–5 CLOs with Bloom's taxonomy verbs. A checker flags non-measurable verbs such as \"understand\". The teacher edits and approves them.", output: 'Approved CLOs', tint: 'from-violet-500 to-fuchsia-500' },
  { icon: Network, title: 'Map CLOs to PLOs', actors: ['AI', 'Teacher'], text: 'AI recommends which program outcomes each CLO supports, with weights 1–3. The teacher reviews the matrix. Only approved mappings count.', output: 'CLO–PLO matrix', tint: 'from-purple-500 to-indigo-500' },
  { icon: CalendarClock, title: 'Schedule lectures and assessments', actors: ['System'], text: 'A constraint-based scheduler places quizzes, assignments, project and exams. It avoids holidays and exam weeks, allows at most one per week, keeps gaps between assessments of the same type, and covers only CLOs already taught.', output: 'Semester calendar', tint: 'from-cyan-500 to-teal-500' },
  { icon: ClipboardCheck, title: 'Link every question to a CLO', actors: ['Teacher'], text: 'Each assessment is split into questions, and each question is mapped to the CLO it measures. A coverage matrix shows any CLO that is not assessed.', output: 'Question-level mapping', tint: 'from-emerald-500 to-teal-500' },
  { icon: BarChart3, title: 'Enter marks and track attainment', actors: ['Teacher', 'System', 'AI'], text: 'Marks can be entered or imported from CSV. CLO and PLO attainment update immediately, learning gaps are detected, and an ML model flags students at risk during the semester.', output: 'Live attainment + early warning', tint: 'from-amber-500 to-orange-500' },
  { icon: FileText, title: 'Report and improve', actors: ['System', 'Teacher'], text: 'Generate the course file / CQI report, program PLO report and student reports. Record the corrective actions taken for weak outcomes.', output: 'Accreditation evidence', tint: 'from-rose-500 to-red-500' },
];

export default function FlowPage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-slate-200/70">
        <div className="pointer-events-none absolute -top-24 left-1/2 h-72 w-[700px] -translate-x-1/2 rounded-full bg-gradient-to-r from-indigo-300/25 to-sky-300/25 blur-3xl" />
        <div className="relative mx-auto max-w-4xl px-4 py-14 text-center sm:px-6">
          <p className="text-sm font-semibold uppercase tracking-widest text-indigo-600">How it works</p>
          <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">From outline to accreditation in 8 steps</h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
            Each step feeds the next: the plan defines the CLOs, the CLOs drive the assessments, and the assessments produce attainment and reports.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-xs font-semibold">
            {(Object.keys(ACTOR) as Actor[]).map((a) => {
              const A = ACTOR[a];
              return (
                <span key={a} className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 ring-1 ring-inset ${A.cls}`}>
                  <A.icon className="h-3.5 w-3.5" /> {a === 'AI' ? 'AI suggests' : a === 'Teacher' ? 'Teacher decides' : 'System computes'}
                </span>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-14">
        <ol className="relative mx-auto max-w-3xl px-4 sm:px-6">
          {/* vertical connector */}
          <div className="absolute bottom-6 left-[2.35rem] top-6 w-0.5 bg-gradient-to-b from-indigo-200 via-sky-200 to-rose-200 sm:left-[2.85rem]" aria-hidden />
          {STEPS.map((s, i) => (
            <li key={s.title} className="relative flex gap-4 pb-8 last:pb-0 sm:gap-6">
              <div className={`relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${s.tint} text-white shadow-lg ring-4 ring-[var(--background)]`}>
                <s.icon className="h-5 w-5" />
              </div>
              <div className="flex-1 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_4px_16px_-6px_rgba(15,23,42,0.08)]">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-slate-400">STEP {String(i + 1).padStart(2, '0')}</span>
                  {s.actors.map((a) => {
                    const A = ACTOR[a];
                    return (
                      <span key={a} className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${A.cls}`}>
                        <A.icon className="h-3 w-3" /> {a}
                      </span>
                    );
                  })}
                </div>
                <h2 className="mt-2 font-display text-base font-bold text-slate-900 sm:text-lg">{s.title}</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{s.text}</p>
                <p className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600 ring-1 ring-inset ring-slate-200">
                  <ArrowRight className="h-3.5 w-3.5 text-indigo-500" /> Output: {s.output}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="pb-20">
        <div className="mx-auto grid max-w-5xl gap-5 px-4 sm:px-6 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2 text-indigo-600"><Sigma className="h-5 w-5" /><p className="text-sm font-semibold uppercase tracking-wider">How attainment is calculated</p></div>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-slate-700">
              <li><strong>Student CLO score</strong>: marks obtained ÷ maximum marks on the questions mapped to that CLO.</li>
              <li><strong>CLO attainment</strong>: share of students at or above the pass mark (default 50%). The CLO is achieved when this reaches the target (default 60%).</li>
              <li><strong>PLO attainment</strong>: Σ(weight × CLO attainment) ÷ Σ weight over <em>approved</em> mappings.</li>
            </ul>
          </div>
          <div className="flex flex-col justify-between rounded-2xl bg-gradient-to-br from-indigo-600 to-slate-900 p-6 text-white shadow-lg shadow-indigo-900/20">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wider text-sky-300">Human in the loop</p>
              <p className="mt-3 text-sm leading-relaxed text-indigo-100">
                AI output is never final. CLOs, mappings and plans stay as suggestions until the teacher approves them, so the academic decision always belongs to the teacher.
              </p>
            </div>
            <Link href="/register" className="mt-6 inline-flex h-10 w-fit items-center gap-2 rounded-xl bg-white px-5 text-sm font-semibold text-indigo-700 hover:bg-indigo-50">
              Try it <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
