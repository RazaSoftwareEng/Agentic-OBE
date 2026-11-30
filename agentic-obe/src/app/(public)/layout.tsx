import Link from 'next/link';
import { PublicHeader } from '@/components/public/public-header';
import { Logo, APP_TAGLINE } from '@/components/brand/logo';

const FOOTER = [
  { title: 'Product', links: [{ href: '/flow', label: 'How it works' }, { href: '/#modules', label: 'Modules' }, { href: '/login', label: 'Sign in' }] },
  { title: 'Project', links: [{ href: '/about', label: 'About' }, { href: '/contact', label: 'Contact' }] },
];

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <PublicHeader />
      <main className="flex-1">{children}</main>
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-[2fr_1fr_1fr]">
          <div>
            <Logo showTagline />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-500">
              One workflow from course outline to accreditation report. Every AI suggestion waits for the teacher&apos;s approval.
            </p>
          </div>
          {FOOTER.map((col) => (
            <div key={col.title}>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{col.title}</p>
              <ul className="mt-3 space-y-2">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="text-sm text-slate-600 hover:text-indigo-600">{l.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="border-t border-slate-100 py-5">
          <p className="mx-auto max-w-7xl px-4 text-xs text-slate-400 sm:px-6">© 2026 Agentic OBE — {APP_TAGLINE}.</p>
        </div>
      </footer>
    </div>
  );
}
