export default function Loading() {
  return (
    <div role="status" className="flex min-h-screen items-center justify-center bg-indigo-50">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
      <span className="sr-only">Loading</span>
    </div>
  );
}
