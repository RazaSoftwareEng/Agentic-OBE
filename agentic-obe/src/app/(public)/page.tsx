import Link from 'next/link';
import {
  Brain, Target, ClipboardCheck, BarChart3, FileText, ArrowRight, Sparkles, CheckCircle2,
  FileSpreadsheet, CalendarX2, Clock3, ShieldCheck,
} from 'lucide-react';

const modules = [
  { icon: Brain, title: 'AI Course Planner', tint: 'from-indigo-500 to-sky-500', text: "Upload a course outline. AI extracts the topics, builds weekly and daily plans and writes measurable CLOs using Bloom's taxonomy." },
  { icon: Target, title: 'CLO/PLO Management', tint: 'from-violet-500 to-fuchsia-500', text: 'AI recommends CLO → PLO mappings with weights 1–3. The teacher reviews and approves the matrix.' },
  { icon: ClipboardCheck, title: 'Assessment Mapping', tint: 'from-emerald-500 to-teal-500', text: 'A constraint-based scheduler places quizzes, assignments and exams. Every question is linked to the CLO it measures.' },
  { icon: BarChart3, title: 'CLO/PLO Analytics', tint: 'from-amber-500 to-orange-500', text: 'Live CLO and PLO attainment using approved weights, learning-gap detection and ML prediction of students at risk.' },
  { icon: FileText, title: 'OBE Dashboard & Reports', tint: 'from-rose-500 to-red-500', text: 'Dashboards for teachers, students and administration, plus printable course files, CQI and program PLO reports.' },
];

const problems = [
  { icon: FileSpreadsheet, text: 'CLOs written and mapped to PLOs by hand in spreadsheets' },
  { icon: CalendarX2, text: 'Topics split into weekly plans manually, with no link to assessments' },
  { icon: Clock3, text: 'Attainment calculated at semester end, when it is too late to help' },
];
const solutions = [
  'Topics, weekly plan and measurable CLOs drafted by AI from the outline',
  'Assessments scheduled under constraints and linked question-by-question to CLOs',
  'Attainment updates as marks are entered, with early warnings during the semester',
];

export default function HomePage() {
  return (
    <>
      {/* hero */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute left-1/2 top-0 h-[460px] w-[880px] -translate-x-1/2 rounded-full bg-gradient-to-r from-indigo-300/30 via-sky-300/25 to-fuchsia-300/25 blur-3xl" />
        <div className="relative mx-auto max-w-5xl px-4 pb-16 pt-14 text-center sm:px-6 sm:pt-20">
          <span className="animate-fade-up inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-sm font-semibold text-indigo-700 shadow-sm ring-1 ring-indigo-100">
            <Sparkles className="h-4 w-4 text-amber-500" /> AI-powered Outcome-Based Education
          </span>
          <h1 className="animate-fade-up mt-6 font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
            From course outline to <span className="bg-gradient-to-r from-indigo-600 via-sky-500 to-emerald-500 bg-clip-text text-transparent">accreditation report</span>
          </h1>
          <p className="animate-fade-up mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
            Agentic OBE connects course planning, CLO/PLO mapping, assessment design, attainment analytics and reporting in one workflow. Every AI output is a
            suggestion the teacher reviews and approves.
          </p>
          <div className="animate-fade-up mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/register" className="inline-flex h-11 items-center gap-2 rounded-xl bg-gradient-to-b from-indigo-500 to-indigo-600 px-6 text-sm font-semibold text-white shadow-lg shadow-indigo-600/30 transition hover:-translate-y-0.5">
              Get started <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/flow" className="inline-flex h-11 items-center rounded-xl border border-slate-200 bg-white px-6 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50">
              See how it works
            </Link>
          </div>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-slate-500">
            {['Built-in NLP works offline', 'Teacher approves every suggestion', 'PEC · NCEAC · ABET ready'].map((t) => (
              <span key={t} className="inline-flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-emerald-500" />{t}</span>
            ))}
          </div>
        </div>
      </section>

      {/* problem → solution */}
      <section className="border-y border-slate-200/70 bg-white/60 py-16">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 sm:px-6 md:grid-cols-2">
          <div className="rounded-2xl border border-rose-100 bg-rose-50/50 p-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-rose-600">Today</p>
            <h2 className="mt-1 font-display text-xl font-bold text-slate-900">OBE is done by hand, in pieces</h2>
            <ul className="mt-4 space-y-3">
              {problems.map((p) => (
                <li key={p.text} className="flex items-start gap-3 text-sm text-slate-700">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-rose-500 ring-1 ring-rose-100"><p.icon className="h-4 w-4" /></span>
                  <span className="pt-1.5">{p.text}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl border border-emerald-100 bg-emerald-50/50 p-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600">With Agentic OBE</p>
            <h2 className="mt-1 font-display text-xl font-bold text-slate-900">One connected, AI-assisted workflow</h2>
            <ul className="mt-4 space-y-3">
              {solutions.map((s) => (
                <li key={s} className="flex items-start gap-3 text-sm text-slate-700">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-emerald-600 ring-1 ring-emerald-100"><CheckCircle2 className="h-4 w-4" /></span>
                  <span className="pt-1.5">{s}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* modules */}
      <section id="modules" className="scroll-mt-20 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-10 text-center">
            <p className="text-sm font-semibold uppercase tracking-widest text-indigo-600">Five core modules</p>
            <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">Everything OBE needs, connected</h2>
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {modules.map((m) => (
              <div key={m.title} className="group rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_4px_16px_-6px_rgba(15,23,42,0.08)] transition-all hover:-translate-y-1 hover:shadow-[0_18px_40px_-16px_rgba(79,70,229,0.35)]">
                <div className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${m.tint} text-white shadow-lg`}><m.icon className="h-5 w-5" /></div>
                <h3 className="mt-4 font-display text-base font-bold text-slate-900">{m.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{m.text}</p>
              </div>
            ))}
            <Link href="/flow" className="group flex flex-col justify-between rounded-2xl bg-gradient-to-br from-indigo-600 to-slate-900 p-6 text-white shadow-lg shadow-indigo-900/20 transition hover:-translate-y-1">
              <div>
                <ShieldCheck className="h-8 w-8 text-sky-300" />
                <h3 className="mt-4 font-display text-base font-bold">See the full flow</h3>
                <p className="mt-2 text-sm leading-relaxed text-indigo-100">From uploading an outline to the CQI report, step by step.</p>
              </div>
              <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold">How it works <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></span>
            </Link>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="pb-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-indigo-700 to-slate-900 p-8 text-center text-white shadow-xl shadow-indigo-900/20 sm:p-12">
            <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-sky-400/30 blur-3xl" />
            <h2 className="relative font-display text-2xl font-extrabold tracking-tight sm:text-3xl">Plan your next semester the OBE way</h2>
            <p className="relative mx-auto mt-3 max-w-xl text-sm text-indigo-100">Create an account, upload a course outline and get a reviewed plan, mapped CLOs and a scheduled assessment plan.</p>
            <div className="relative mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link href="/register" className="inline-flex h-11 items-center gap-2 rounded-xl bg-white px-6 text-sm font-semibold text-indigo-700 shadow-lg hover:bg-indigo-50">Get started <ArrowRight className="h-4 w-4" /></Link>
              <Link href="/contact" className="inline-flex h-11 items-center rounded-xl px-6 text-sm font-semibold text-white ring-1 ring-inset ring-white/30 hover:bg-white/10">Contact us</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
