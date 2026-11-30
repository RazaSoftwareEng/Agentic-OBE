import type { Metadata } from 'next';
import { connection } from 'next/server';
import { Building2, Clock3, MessageSquareText, ShieldCheck } from 'lucide-react';
import { getSettings } from '@/lib/settings';
import { ContactForm } from './contact-form';

export const metadata: Metadata = { title: 'Contact' };

export default async function ContactPage() {
  await connection(); // institution details come from Settings at request time
  const s = await getSettings();
  const hasInstitution = s.university_name && s.university_name !== 'Your University';

  const info = [
    ...(hasInstitution ? [{ icon: Building2, title: s.university_name, text: s.department_name || 'Outcome-Based Education office' }] : []),
    { icon: MessageSquareText, title: 'Demos and onboarding', text: 'Ask for a walkthrough, or for help setting up your programs, PLOs and courses.' },
    { icon: Clock3, title: 'Response time', text: 'Messages are read by the system administrator, and we reply by email.' },
    { icon: ShieldCheck, title: 'Privacy', text: 'Your details are used only to reply to your message.' },
  ];

  return (
    <>
      <section className="relative overflow-hidden border-b border-slate-200/70">
        <div className="pointer-events-none absolute -top-24 left-1/2 h-72 w-[700px] -translate-x-1/2 rounded-full bg-gradient-to-r from-emerald-300/20 to-sky-300/25 blur-3xl" />
        <div className="relative mx-auto max-w-4xl px-4 py-14 text-center sm:px-6">
          <p className="text-sm font-semibold uppercase tracking-widest text-indigo-600">Contact</p>
          <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">Get in touch</h1>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
            Questions about Agentic OBE, a demo for your department, or feedback? Send us a message.
          </p>
        </div>
      </section>

      <section className="py-14">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 sm:px-6 lg:grid-cols-[1fr_1.6fr]">
          <div className="space-y-3">
            {info.map((i) => (
              <div key={i.title} className="flex items-start gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-sky-500 text-white shadow-md shadow-indigo-500/25">
                  <i.icon className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-display text-sm font-bold text-slate-900">{i.title}</p>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600">{i.text}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="relative rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_4px_16px_-6px_rgba(15,23,42,0.08)] sm:p-8">
            <h2 className="font-display text-lg font-bold text-slate-900">Send a message</h2>
            <p className="mb-6 mt-1 text-sm text-slate-500">All fields are required except the university.</p>
            <ContactForm />
          </div>
        </div>
      </section>
    </>
  );
}
