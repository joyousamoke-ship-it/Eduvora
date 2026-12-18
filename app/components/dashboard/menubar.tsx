"use client";

import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { NavList, SchoolCard } from "./nav";

export default function Menubar({ schoolName, schoolCode }: { schoolName: string; schoolCode: string }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        aria-label="Open menu"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        className="rounded-xl border border-slate-200 bg-white p-2 shadow-sm"
      >
        <Menu size={22} />
      </button>

      {open && <div className="fixed inset-0 z-40 bg-black/50" onClick={() => setOpen(false)} />}

      {/* invisible keeps the closed drawer out of keyboard navigation */}
      <aside
        className={`fixed left-0 top-0 z-50 flex h-dvh w-72 flex-col border-r border-slate-200 bg-white transition-all duration-300 ${
          open ? "visible translate-x-0" : "invisible -translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-6 pt-8 pb-6">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-700 text-lg font-bold text-white">
              E
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Eduvora</h1>
              <p className="text-xs text-slate-500">School Management</p>
            </div>
          </div>
          <button type="button" aria-label="Close menu" onClick={() => setOpen(false)}>
            <X size={22} />
          </button>
        </div>

        <nav aria-label="Main" className="flex-1 overflow-y-auto px-4">
          <NavList onNavigate={() => setOpen(false)} />
        </nav>

        <SchoolCard schoolName={schoolName} schoolCode={schoolCode} />
      </aside>
    </div>
  );
}
