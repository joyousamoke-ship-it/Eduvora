"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-50 p-6 text-center">
      <h1 className="text-2xl font-bold text-slate-900">Something went wrong</h1>
      <p className="text-slate-600">We could not load this page. Please try again.</p>
      <button onClick={reset} className="rounded-xl bg-indigo-600 px-4 py-3 font-medium text-white">
        Try again
      </button>
    </main>
  );
}
