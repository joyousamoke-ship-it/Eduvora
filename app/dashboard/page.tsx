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
    { title: "Attendance", value: "Not tracked yet", icon: ClipboardCheck },
  ];

  return (
    <div className="space-y-6 lg:space-y-8">
      <section>
        <Greeting />
        <p className="mt-1 text-slate-500">Here&apos;s what&apos;s happening in your school today.</p>
      </section>

      <section className="grid grid-cols-2 gap-3 sm:gap-6 xl:grid-cols-4">
        {stats.map(({ title, value, icon: Icon }) => (
          <div key={title} className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-50 sm:h-12 sm:w-12">
              <Icon size={20} className="text-indigo-700" aria-hidden />
            </div>
            <h3 className="mt-3 text-sm text-slate-500 sm:mt-5">{title}</h3>
            {typeof value === "number" ? (
              <p className="mt-1 text-2xl font-bold text-slate-900 sm:mt-2 sm:text-3xl">{value}</p>
            ) : (
              <p className="mt-1 text-sm font-medium text-slate-400 sm:mt-2 sm:text-base">{value}</p>
            )}
          </div>
        ))}
      </section>

      <section className="grid gap-4 sm:gap-6 lg:grid-cols-3">
        <div className="lg:order-2">
          <QuickAccess schoolId={school.id} />
        </div>
        <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 lg:order-1 lg:col-span-2">
          <h3 className="text-lg font-semibold text-slate-900">Recent Activity</h3>
          <p className="mt-2 text-sm text-slate-500">No activity to show yet.</p>
        </div>
        <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 lg:order-3 lg:col-span-3">
          <h3 className="text-lg font-semibold text-slate-900">Upcoming Classes</h3>
          <p className="mt-2 text-sm text-slate-500">Timetables are not available yet.</p>
        </div>
      </section>
    </div>
  );
}
