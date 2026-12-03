'use client';

import './globals.css';
import { ErrorView } from '@/components/error-view';

/** Last-resort boundary: replaces the root layout when the layout itself crashes. */
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body className="bg-slate-50 font-sans antialiased">
        <ErrorView error={error} reset={reset} />
      </body>
    </html>
  );
}
