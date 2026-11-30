'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';

/** Fire this before a programmatic router.push() so the bar shows immediately. */
export function startNavigationProgress() {
  window.dispatchEvent(new Event('obe:navstart'));
}

/**
 * Thin top progress bar shown while the next page loads.
 * Starts on same-site link clicks (and `obe:navstart`), finishes when the URL changes.
 */
export function NavigationProgress() {
  const pathname = usePathname();
  const search = useSearchParams();
  const routeKey = `${pathname}?${search.toString()}`;
  const keyRef = useRef(routeKey);
  // the route we were on when navigation started (null = idle)
  const [startedOn, setStartedOn] = useState<string | null>(null);

  useEffect(() => {
    keyRef.current = routeKey;
  }, [routeKey]);

  useEffect(() => {
    const start = () => setStartedOn(keyRef.current);
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as HTMLElement | null)?.closest('a');
      if (!a || !a.href || a.target === '_blank' || a.hasAttribute('download')) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || /^(mailto|tel):/.test(a.href)) return;
      if (url.pathname === location.pathname && url.search === location.search) return; // same page / hash only
      start();
    };
    document.addEventListener('click', onClick, true);
    window.addEventListener('obe:navstart', start);
    return () => {
      document.removeEventListener('click', onClick, true);
      window.removeEventListener('obe:navstart', start);
    };
  }, []);

  const loading = startedOn !== null && startedOn === routeKey;
  const finishing = startedOn !== null && startedOn !== routeKey;

  // after the "complete" animation, return to idle; safety stop after 15s
  useEffect(() => {
    if (!finishing && !loading) return;
    const t = setTimeout(() => setStartedOn(null), finishing ? 450 : 15000);
    return () => clearTimeout(t);
  }, [finishing, loading]);

  if (!loading && !finishing) return null;
  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[200] h-[3px]" role="progressbar" aria-label="Loading page" aria-busy={loading}>
      <div
        className={`h-full rounded-r-full bg-gradient-to-r from-indigo-500 via-sky-400 to-emerald-400 shadow-[0_0_10px_rgba(99,102,241,0.7)] ${
          loading ? 'nav-progress-run' : 'nav-progress-done'
        }`}
      />
    </div>
  );
}
