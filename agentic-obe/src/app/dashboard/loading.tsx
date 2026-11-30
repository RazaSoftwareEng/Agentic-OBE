/** Skeleton shown inside the dashboard frame while a page's data loads. */
export default function DashboardLoading() {
  return (
    <div className="space-y-8" role="status" aria-live="polite" aria-label="Loading">
      <div className="flex items-start gap-4">
        <div className="skeleton hidden h-11 w-11 sm:block" />
        <div className="flex-1 space-y-2.5">
          <div className="skeleton h-7 w-64 max-w-full" />
          <div className="skeleton h-4 w-96 max-w-full" />
        </div>
        <div className="skeleton hidden h-11 w-56 sm:block" />
      </div>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="rounded-2xl border border-slate-200/80 bg-white p-5">
            <div className="flex items-start justify-between">
              <div className="space-y-2.5">
                <div className="skeleton h-3.5 w-24" />
                <div className="skeleton h-7 w-16" />
              </div>
              <div className="skeleton h-11 w-11" />
            </div>
          </div>
        ))}
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        {Array.from({ length: 2 }, (_, i) => (
          <div key={i} className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-6">
            <div className="skeleton h-5 w-48" />
            <div className="skeleton h-3.5 w-72 max-w-full" />
            <div className="skeleton h-48 w-full" />
          </div>
        ))}
      </div>
      <p className="flex items-center justify-center gap-2 text-sm text-slate-500">
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" /> Loading…
      </p>
    </div>
  );
}
