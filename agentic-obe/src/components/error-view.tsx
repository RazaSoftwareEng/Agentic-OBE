'use client';

import Link from 'next/link';
import { RefreshCw, WifiOff, ServerCrash } from 'lucide-react';

/** Friendly replacement for a crashed page (e.g. the database is unreachable). */
export function ErrorView({ error, reset, compact }: { error: Error & { digest?: string }; reset: () => void; compact?: boolean }) {
  // in development the real message is available; in production only a digest is sent
  const isNetwork = /ENOTFOUND|ECONNREFUSED|ETIMEDOUT|EAI_AGAIN|getaddrinfo|connect|timeout|Tenant or user not found/i.test(error.message);
  const Icon = isNetwork ? WifiOff : ServerCrash;
  return (
    <div className={`flex flex-col items-center justify-center px-6 text-center ${compact ? 'py-20' : 'min-h-dvh'}`} role="alert">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-500 ring-1 ring-rose-100">
        <Icon className="h-7 w-7" />
      </span>
      <h1 className="mt-5 font-display text-xl font-extrabold tracking-tight text-slate-900">
        {isNetwork ? 'Can’t reach the database' : 'Something went wrong'}
      </h1>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-500">
        {isNetwork
          ? 'Check your internet connection. If it keeps happening, make sure DATABASE_URL uses the Supabase Transaction pooler (port 6543), not the IPv6-only direct connection.'
          : 'The page could not be loaded. Please try again.'}
      </p>
      {error.digest && <p className="mt-2 font-mono text-xs text-slate-400">ref: {error.digest}</p>}
      <div className="mt-6 flex gap-3">
        <button
          onClick={reset}
          className="inline-flex h-10 items-center gap-2 rounded-xl bg-gradient-to-b from-indigo-500 to-indigo-600 px-5 text-sm font-semibold text-white shadow-md shadow-indigo-600/25"
        >
          <RefreshCw className="h-4 w-4" /> Try again
        </button>
        <Link href="/" className="inline-flex h-10 items-center rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 hover:bg-slate-50">
          Home
        </Link>
      </div>
    </div>
  );
}
