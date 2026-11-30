import Link from 'next/link';
import { GraduationCap, Brain, Target, BarChart3, ShieldCheck, ArrowLeft } from 'lucide-react';

const POINTS = [
  { icon: Brain, title: 'AI Course Planner', text: 'Outline → weekly plan & Bloom-aligned CLOs in seconds' },
  { icon: Target, title: 'CLO → PLO mapping', text: 'AI-suggested weights, approved by you' },
  { icon: BarChart3, title: 'Attainment & early warning', text: 'Live CLO/PLO results and at-risk prediction' },
  { icon: ShieldCheck, title: 'Accreditation-ready', text: 'Printable course files and CQI reports' },
];

/** Split-screen frame for sign-in / register: brand panel (desktop) + form column. */
export function AuthLayout({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:h-dvh lg:grid-cols-[1fr_1fr] lg:overflow-hidden">
      <aside className="relative hidden h-full overflow-hidden bg-gradient-to-br from-indigo-700 via-indigo-800 to-slate-950 p-10 text-white lg:flex lg:flex-col">
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-sky-400/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-20 h-96 w-96 rounded-full bg-fuchsia-500/20 blur-3xl" />
        <svg className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.06]" aria-hidden>
          <defs><pattern id="auth-grid" width="36" height="36" patternUnits="userSpaceOnUse"><path d="M36 0H0v36" fill="none" stroke="white" strokeWidth="1" /></pattern></defs>
          <rect width="100%" height="100%" fill="url(#auth-grid)" />
        </svg>

        <Link href="/" className="relative flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 ring-1 ring-inset ring-white/25 backdrop-blur">
            <GraduationCap className="h-6 w-6" />
          </div>
          <span className="font-display text-xl font-extrabold tracking-tight">Agentic <span className="text-sky-300">OBE</span></span>
        </Link>

        <div className="relative my-auto max-w-md py-10">
          <h2 className="font-display text-3xl font-extrabold leading-tight tracking-tight xl:text-4xl">
            Outcome-Based Education, <span className="bg-gradient-to-r from-sky-300 to-emerald-300 bg-clip-text text-transparent">planned by AI.</span>
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-indigo-100">
            One workflow from course outline to accreditation report. Every AI suggestion waits for your approval.
          </p>
          <ul className="mt-8 space-y-4">
            {POINTS.map((p) => (
              <li key={p.title} className="flex items-start gap-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 ring-1 ring-inset ring-white/20">
                  <p.icon className="h-5 w-5 text-sky-200" />
                </span>
                <div>
                  <p className="text-sm font-semibold">{p.title}</p>
                  <p className="text-xs text-indigo-200">{p.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-xs text-indigo-300">© 2026 Agentic OBE · AI-Based OBE Academic Planning</p>
      </aside>

      {/* only this column scrolls on desktop; the brand panel stays put */}
      <main className="relative bg-gradient-to-br from-slate-50 via-white to-indigo-50/60 lg:h-dvh lg:overflow-y-auto">
        <div className="pointer-events-none absolute right-0 top-0 h-72 w-72 rounded-full bg-indigo-200/30 blur-3xl" aria-hidden />
        <div className="relative flex min-h-full flex-col px-4 py-4 sm:px-8 sm:py-6">
          <Link
            href="/"
            className="group inline-flex w-fit items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-white hover:text-indigo-600 hover:shadow-sm"
          >
            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" /> Back to home
          </Link>
          <div className="animate-fade-up mx-auto my-auto w-full max-w-md py-6">
            <Link href="/" className="mb-6 flex items-center justify-center gap-2.5 lg:hidden">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-sky-500 text-white shadow-lg shadow-indigo-500/30">
                <GraduationCap className="h-6 w-6" />
              </div>
              <span className="font-display text-xl font-extrabold tracking-tight text-slate-900">Agentic <span className="text-indigo-600">OBE</span></span>
            </Link>
            <div className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white/90 p-6 shadow-xl shadow-indigo-900/[0.07] ring-1 ring-white backdrop-blur sm:p-8">
              <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-indigo-500 via-sky-400 to-emerald-400" aria-hidden />
              <h1 className="font-display text-2xl font-extrabold tracking-tight text-slate-900">{title}</h1>
              <p className="mt-1.5 text-sm text-slate-500">{subtitle}</p>
              <div className="mt-6">{children}</div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
