import type { Metadata } from 'next';
import Link from 'next/link';
import {
  Target, Lightbulb, Repeat, Layers, Database, Bot, CalendarClock, Brain, LineChart, ShieldCheck, Users, ArrowRight, GraduationCap,
} from 'lucide-react';

export const metadata: Metadata = { title: 'About' };

const OBJECTIVES = [
  'Reduce the manual effort of OBE planning, mapping and reporting',
  'Give teachers early warning about weak outcomes while the semester is still running',
  'Link every assessment question to the CLO it measures',
  'Calculate CLO and PLO attainment using the university’s approved mapping weights',
  'Produce accreditation-ready evidence for PEC, NCEAC and ABET',
];

const STACK = [
  { icon: Layers, title: 'Web application', text: 'Next.js and React with server actions, responsive on desktop, tablet and phone.' },
  { icon: Database, title: 'Database', text: 'PostgreSQL on Supabase, with Row Level Security. An embedded SQLite database is used for local development.' },
  { icon: Bot, title: 'Language model + NLP', text: 'Google Gemini for outline extraction, CLO writing and mapping, with a built-in rule-based NLP engine as an offline fallback.' },
  { icon: CalendarClock, title: 'Constraint-based scheduling', text: 'A backtracking solver places assessments under academic constraints such as holidays, exam weeks, spacing and CLO coverage.' },
  { icon: LineChart, title: 'Machine learning', text: 'Logistic regression predicts at-risk students from grades, weakest CLO, missed work and trend, and is trained on completed courses.' },
  { icon: ShieldCheck, title: 'Security', text: 'Role-based access for Admin, HOD, Teacher and Student, hashed passwords or Supabase Auth, and per-course permissions.' },
];

const PRINCIPLES = [
  { icon: Users, title: 'Teacher in control', text: 'AI drafts, the teacher decides. Nothing counts until it is approved.' },
  { icon: Target, title: 'Outcome first', text: 'Plans, assessments and analytics all trace back to CLOs and PLOs.' },
  { icon: Lightbulb, title: 'Act early', text: 'Attainment is live, so weak outcomes surface mid-semester rather than after it.' },
];

export default function AboutPage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-slate-200/70">
        <div className="pointer-events-none absolute -top-24 left-1/2 h-72 w-[700px] -translate-x-1/2 rounded-full bg-gradient-to-r from-violet-300/25 to-sky-300/25 blur-3xl" />
        <div className="relative mx-auto max-w-4xl px-4 py-14 text-center sm:px-6">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-sky-500 text-white shadow-lg shadow-indigo-500/30">
            <GraduationCap className="h-6 w-6" />
          </span>
          <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">About Agentic OBE</h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
            AI-Based OBE Academic Planning: a web platform that turns Outcome-Based Education from disconnected spreadsheets into one connected,
            evidence-producing workflow.
          </p>
        </div>
      </section>

      <section className="py-14">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 sm:px-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
            <h2 className="font-display text-lg font-bold text-slate-900">The problem</h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              OBE requires universities to define what students should be able to do at the end of a course and a degree, and to prove with evidence that these
              outcomes are achieved. In most departments this is still manual. Teachers write CLOs, map them to PLOs in spreadsheets, divide topics into weekly
              plans by hand, and calculate attainment at the end of the semester, when it is too late to fix weak areas. Planning, mapping, assessment design and
              result analysis are handled as separate tasks.
            </p>
            <h2 className="mt-6 font-display text-lg font-bold text-slate-900">Our approach</h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              A teacher uploads a course outline. The system extracts the topics, builds weekly and daily plans and suggests measurable CLOs. It then recommends
              CLO–PLO mappings, schedules lectures and assessments, and links every assessment to the CLOs it measures. Once results are entered, it calculates
              attainment, detects learning gaps, predicts students at risk and generates OBE reports for teachers, students and administration.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
            <h2 className="font-display text-lg font-bold text-slate-900">Objectives</h2>
            <ul className="mt-4 space-y-3">
              {OBJECTIVES.map((o, i) => (
                <li key={o} className="flex items-start gap-3 text-sm text-slate-700">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-xs font-bold text-indigo-600 ring-1 ring-indigo-100">{i + 1}</span>
                  <span className="pt-0.5">{o}</span>
                </li>
              ))}
            </ul>
            <div className="mt-6 flex items-start gap-3 rounded-xl bg-slate-50 p-4 ring-1 ring-inset ring-slate-200">
              <Repeat className="mt-0.5 h-5 w-5 shrink-0 text-indigo-600" />
              <p className="text-sm leading-relaxed text-slate-600">
                <strong className="text-slate-800">Methodology:</strong> developed iteratively with an Agile approach, in short sprints that each delivered one working
                module, starting with the AI Course Planner and ending with dashboards and reporting.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-slate-200/70 bg-white/60 py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mb-8 text-center">
            <p className="text-sm font-semibold uppercase tracking-widest text-indigo-600">Under the hood</p>
            <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-slate-900">Technology</h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {STACK.map((s) => (
              <div key={s.title} className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 ring-1 ring-indigo-100"><s.icon className="h-5 w-5" /></span>
                <h3 className="mt-3 font-display text-sm font-bold text-slate-900">{s.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-14">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <div className="grid gap-4 sm:grid-cols-3">
            {PRINCIPLES.map((p) => (
              <div key={p.title} className="rounded-2xl bg-gradient-to-br from-slate-900 to-indigo-950 p-5 text-white">
                <p.icon className="h-6 w-6 text-sky-300" />
                <h3 className="mt-3 font-display text-sm font-bold">{p.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-indigo-200">{p.text}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/flow" className="inline-flex h-11 items-center gap-2 rounded-xl bg-gradient-to-b from-indigo-500 to-indigo-600 px-6 text-sm font-semibold text-white shadow-md shadow-indigo-600/25">
              <Brain className="h-4 w-4" /> See how it works
            </Link>
            <Link href="/contact" className="inline-flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-6 text-sm font-semibold text-slate-700 hover:bg-slate-50">
              Contact us <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
