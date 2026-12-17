import { notFound } from "next/navigation";
import Link from "next/link";

const SECTIONS = ["students", "teachers", "classes", "attendance", "calendar", "settings"];

export default async function SectionPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  if (!SECTIONS.includes(section)) notFound();

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center">
      <h2 className="text-2xl font-bold capitalize text-slate-900">{section}</h2>
      <p className="mt-2 text-slate-500">This page is not available yet.</p>
      <Link href="/dashboard" className="mt-6 inline-block font-medium text-indigo-600">
        Back to dashboard
      </Link>
    </div>
  );
}
