import { GraduationCap, Users, BookOpen, ClipboardCheck } from "lucide-react";
import { redirect } from "next/navigation";
import { QuickAccess } from "../components/dashboard/school/quickaccess";
import Greeting from "../components/dashboard/greeting";
import { createClient } from "../lib/supabase/server";
import { getSchool } from "../lib/db/schooldata";

export default async function DashboardPage() {
  const school = await getSchool();
  if (!school) redirect("/no-access");

  const supabase = await createClient();
  const [students, classes] = await Promise.all([
    supabase.from("students").select("id", { count: "exact", head: true }).eq("school_id", school.id),
    supabase.from("classes").select("id", { count: "exact", head: true }).eq("school_id", school.id),
  ]);
  if (students.error || classes.error) {
    throw new Error("Could not load your dashboard.");
  }

  const stats = [
    { title: "Students", value: students.count ?? 0, icon: GraduationCap },
    { title: "Teachers", value: school.teacher_counter ?? 0, icon: Users },
    { title: "Classes", value: classes.count ?? 0, icon: BookOpen },
    { title: "Attendance", value: "\u2014", icon: ClipboardCheck },
  ];

  const emptySections = [
    { title: "Recent Activity", message: "No activity to show yet.", className: "lg:col-span-2" },
    { title: "Upcoming Classes", message: "Timetables are not available yet.", className: "lg:col-span-3" },
  ];

  return (
    <div className="space-y-8">
      <section>
        <Greeting />
        <p className="mt-2 text-slate-500">Here&apos;s what&apos;s happening in your school today.</p>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 sm:gap-6 xl:grid-cols-4">
        {stats.map(({ title, value, icon: Icon }) => (
          <div key={title} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50">
              <Icon size={22} className="text-indigo-600" aria-hidden />
            </div>
            <h3 className="mt-5 text-sm text-slate-500">{title}</h3>
            <p className="mt-2 text-3xl font-bold text-slate-900">{value}</p>
          </div>
        ))}
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        <div className={`rounded-3xl border border-slate-200 bg-white p-6 ${emptySections[0].className}`}>
          <h3 className="text-lg font-semibold text-slate-900">{emptySections[0].title}</h3>
          <p className="mt-6 text-sm text-slate-500">{emptySections[0].message}</p>
        </div>
        <QuickAccess schoolId={school.id} />
        <div className={`rounded-3xl border border-slate-200 bg-white p-6 ${emptySections[1].className}`}>
          <h3 className="text-lg font-semibold text-slate-900">{emptySections[1].title}</h3>
          <p className="mt-6 text-sm text-slate-500">{emptySections[1].message}</p>
        </div>
      </section>
    </div>
  );
}
