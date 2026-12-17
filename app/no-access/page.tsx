import Link from "next/link";

export default function NoAccessPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-50 p-6 text-center">
      <h1 className="text-2xl font-bold text-slate-900">No school dashboard</h1>
      <p className="max-w-sm text-slate-600">
        This account does not manage a school. Student access is not available yet.
      </p>
      <Link href="/login" className="rounded-xl bg-indigo-600 px-4 py-3 font-medium text-white">
        Use another account
      </Link>
    </main>
  );
}
