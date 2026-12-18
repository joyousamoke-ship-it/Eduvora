"use client";

import { Search } from "lucide-react";
import Menubar from "./menubar";

type SchoolProps = {
  schoolName: string;
  schoolCode: string;
};

export default function Header({ schoolName, schoolCode }: SchoolProps) {
  return (
    <header className="sticky top-0 z-30 flex min-h-20 items-center justify-between border-b border-slate-200 bg-white lg:px-8 px-3">
      <div className="flex flex-row gap-4 justify-center items-center">
        <Menubar schoolName={schoolName} schoolCode={schoolCode} />
        <h2 className="mt-1 lg:text-2xl font-bold text-black">{schoolName}</h2>
      </div>

      <div className="flex items-center gap-4">
        <div className="hidden md:flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
          <Search size={18} className="text-slate-400" />
          <input
            type="text"
            aria-label="Search"
            placeholder="Search..."
            className="w-52 bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
          />
        </div>
      </div>
    </header>
  );
}
