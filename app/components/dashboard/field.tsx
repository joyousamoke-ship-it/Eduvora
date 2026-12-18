import type { ReactNode } from "react";

export const inputClass =
  "mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-indigo-700 focus:ring-2 focus:ring-indigo-200 user-invalid:border-red-500";

// Gives every control the same label, spacing and darker border
export function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <label className="block text-sm font-medium text-slate-700">
      {label}
      {required && <span className="text-red-500"> *</span>}
      <div className="mt-1.5 [&_button]:border-slate-300 [&_button]:font-normal">{children}</div>
    </label>
  );
}

export function FormSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="space-y-4">
      <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-400">{title}</h4>
      {children}
    </div>
  );
}

export function SubmitBar({ children }: { children: ReactNode }) {
  return <div className="sticky bottom-0 -mx-1 bg-white px-1 pb-1 pt-3">{children}</div>;
}
