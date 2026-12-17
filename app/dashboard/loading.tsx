export default function Loading() {
  return (
    <div role="status" aria-label="Loading dashboard" className="animate-pulse space-y-8">
      <div className="h-9 w-48 rounded-xl bg-slate-200" />
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-40 rounded-3xl bg-slate-200" />
        ))}
      </div>
      <div className="h-64 rounded-3xl bg-slate-200" />
    </div>
  );
}
