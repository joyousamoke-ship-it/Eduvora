"use client";

import { useState } from "react";
import { createClient } from "@/app/lib/client";

export default function NoAccessPage() {
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);

  // Sign out first, or /login sends a signed-in user straight back here
  async function handleSwitch() {
    setPending(true);
    setFailed(false);
    try {
      const { error } = await createClient().auth.signOut();
      if (error) throw error;
      window.location.href = "/login";
    } catch {
      setFailed(true);
      setPending(false);
    }
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-50 p-6 text-center">
      <h1 className="text-2xl font-bold text-slate-900">No school dashboard</h1>
      <p className="max-w-sm text-slate-600">
        This account does not manage a school. Student access is not available yet.
      </p>
      <button
        type="button"
        onClick={handleSwitch}
        disabled={pending}
        className="rounded-xl bg-indigo-600 px-4 py-3 font-medium text-white disabled:opacity-50"
      >
        {pending ? "Signing out..." : "Sign out and use another account"}
      </button>
      {failed && (
        <p role="alert" className="text-sm text-red-500">
          Could not sign out. Please try again.
        </p>
      )}
    </main>
  );
}
