"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { toast } from "sonner";
import { LayoutDashboard, GraduationCap, Users, BookOpen, ClipboardList, Calendar, Settings, LogOut } from "lucide-react";
import { createClient } from "@/app/lib/client";

// Add an href when a page is built
const menuItems = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Students", icon: GraduationCap },
  { name: "Teachers", icon: Users },
  { name: "Classes", icon: BookOpen },
  { name: "Attendance", icon: ClipboardList },
  { name: "Calendar", icon: Calendar },
  { name: "Settings", icon: Settings },
];

export function NavList({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <ul className="space-y-2">
      {menuItems.map(({ name, href, icon: Icon }) => (
        <li key={name}>
          {href ? (
            <Link
              href={href}
              onClick={onNavigate}
              aria-current={pathname === href ? "page" : undefined}
              className={`flex items-center gap-3 rounded-2xl px-4 py-3 font-medium focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                pathname === href ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              <Icon size={18} aria-hidden />
              {name}
            </Link>
          ) : (
            <span aria-disabled="true" className="flex items-center gap-3 rounded-2xl px-4 py-3 font-medium text-slate-400">
              <Icon size={18} aria-hidden />
              {name}
              <span className="ml-auto rounded-full bg-slate-100 px-2 py-0.5 text-xs">Soon</span>
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}

export function SchoolCard({ schoolName, schoolCode }: { schoolName: string; schoolCode: string }) {
  const [pending, setPending] = useState(false);

  async function handleLogout() {
    setPending(true);
    try {
      const { error } = await createClient().auth.signOut();
      if (error) throw error;
      window.location.href = "/login";
    } catch {
      toast.error("Could not log out. Please try again.");
      setPending(false);
    }
  }

  return (
    <div className="border-t border-slate-200 p-4">
      <div className="rounded-3xl bg-slate-50 p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-100 text-lg font-bold text-indigo-600">
            {schoolName.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <h3 className="truncate text-sm font-semibold text-slate-900">{schoolName}</h3>
            <p className="text-xs text-slate-500">School Code: {schoolCode}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          disabled={pending}
          className="mt-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border border-red-100 py-3 text-sm font-medium text-red-500 transition hover:bg-red-50 disabled:opacity-50"
        >
          <LogOut size={18} aria-hidden />
          {pending ? "Logging out..." : "Logout"}
        </button>
      </div>
    </div>
  );
}
