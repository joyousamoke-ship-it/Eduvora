import { NavList, SchoolCard } from "./nav";

export default function Sidebar({ schoolName, schoolCode }: { schoolName: string; schoolCode: string }) {
  return (
    <aside className="hidden lg:flex sticky top-0 z-30 h-screen w-72 flex-col border-r border-slate-200 bg-white">
      <div className="flex items-center gap-4 px-6 pt-8 pb-6">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-900 text-lg font-bold text-white shadow-sm">
          E
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Eduvora</h1>
          <p className="text-xs text-slate-500">School Management</p>
        </div>
      </div>

      <nav aria-label="Main" className="flex-1 overflow-y-auto px-4">
        <NavList />
      </nav>

      <SchoolCard schoolName={schoolName} schoolCode={schoolCode} />
    </aside>
  );
}
