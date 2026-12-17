import Link from "next/link";

const links = [
  { href: "#features", label: "Features" },
  { href: "/login", label: "Login" },
];

export function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-[#F8FAFC]/95 px-4 py-3 backdrop-blur-md sm:px-6 lg:px-10">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-3">
        <Link href="/" className="text-2xl font-bold tracking-tight text-indigo-900">
          Eduvora
        </Link>

        <nav aria-label="Main" className="flex items-center gap-3 sm:gap-6">
          {links.map((link) => (
            <a key={link.href} href={link.href} className="hidden text-sm font-medium text-slate-600 hover:text-[#4F46E5] sm:block">
              {link.label}
            </a>
          ))}
          <a href="/login" className="text-sm font-medium text-slate-600 sm:hidden">
            Login
          </a>
          <Link href="/register" className="rounded-xl bg-indigo-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#4338CA] active:scale-95">
            Get Started
          </Link>
        </nav>
      </div>
    </header>
  );
}
