'use client';

import { ErrorView } from '@/components/error-view';

/** Keeps the sidebar/header and shows the error inside the content area. */
export default function DashboardError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <ErrorView error={error} reset={reset} compact />;
}
