'use client';

import { useEffect, useState } from 'react';
import { RefreshCw, WifiOff, ServerCrash, Home } from 'lucide-react';

const RELOAD_KEY = 'obe_chunk_reload';

/** A new deployment replaced the JS files this tab was using. */
const isChunkError = (e: Error) =>
  /ChunkLoadError|Loading chunk|Loading CSS chunk|Failed to fetch dynamically imported module|Importing a module script failed/i.test(`${e.name} ${e.message}`);

/**
 * Friendly replacement for a crashed page (e.g. the database is unreachable).
 * Buttons use full page loads so they keep working even if the client router broke.
 */
export function ErrorView({ error, reset, compact }: { error: Error & { digest?: string }; reset: () => void; compact?: boolean }) {
  const [reloading, setReloading] = useState(false);
  const isNetwork = /ENOTFOUND|ECONNREFUSED|ETIMEDOUT|EAI_AGAIN|getaddrinfo|connect|timeout|Tenant or user not found|Failed to fetch|NetworkError/i.test(error.message);
  const Icon = isNetwork ? WifiOff : ServerCrash;

  useEffect(() => {
    console.error(error);
    // stale tab after a redeploy: reload once to pick up the new files
    if (isChunkError(error) && !sessionStorage.getItem(RELOAD_KEY)) {
      sessionStorage.setItem(RELOAD_KEY, '1');
      window.location.reload();
      return;
    }
    sessionStorage.removeItem(RELOAD_KEY);
  }, [error]);

  const tryAgain = () => {
    setReloading(true);
    try {
      reset();
    } finally {
      // a hard reload always works, even when re-rendering would just fail again
      window.location.reload();
    }
  };

  return (
    <div className={`flex flex-col items-center justify-center px-6 text-center ${compact ? 'py-20' : 'min-h-dvh'}`} role="alert">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-500 ring-1 ring-rose-100">
        <Icon className="h-7 w-7" />
      </span>
      <h1 className="mt-5 font-display text-xl font-extrabold tracking-tight text-slate-900">
        {isNetwork ? 'Can’t reach the server' : 'Something went wrong'}
      </h1>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-500">
        {isNetwork
          ? 'Check your internet connection and try again. If it keeps happening, the database connection (DATABASE_URL) needs attention.'
          : 'The page could not be loaded. Please try again.'}
      </p>
      {error.digest ? (
        <p className="mt-2 font-mono text-xs text-slate-400">ref: {error.digest}</p>
      ) : (
        // client-side errors carry their real message (no server secrets): show it to help diagnose
        error.message && <p className="mt-2 max-w-lg break-words font-mono text-xs text-slate-400">{error.message.slice(0, 200)}</p>
      )}
      <div className="relative z-10 mt-6 flex gap-3">
        <button
          type="button"
          onClick={tryAgain}
          disabled={reloading}
          className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-b from-indigo-500 to-indigo-600 px-5 text-sm font-semibold text-white shadow-md shadow-indigo-600/25 transition hover:from-indigo-600 hover:to-indigo-700 disabled:opacity-70"
        >
          <RefreshCw className={`h-4 w-4 ${reloading ? 'animate-spin' : ''}`} /> {reloading ? 'Reloading…' : 'Try again'}
        </button>
        {/* plain <a> on purpose: a full navigation works even when client-side routing is broken */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a
          href="/"
          className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          <Home className="h-4 w-4" /> Home
        </a>
      </div>
    </div>
  );
}
