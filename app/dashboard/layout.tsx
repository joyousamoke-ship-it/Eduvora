import Sidebar from "../components/dashboard/sidebar";
import { redirect } from "next/navigation";
import { createClient } from "../lib/supabase/server";
import { getRole, homeFor } from "../lib/db/role";
import Header from "../components/dashboard/header";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, role } = await getRole();
  if (!user) redirect("/login");
  // Teachers and students have their own pages
  if (role !== "school") redirect(homeFor(role));

  const supabase = await createClient();
  const { data: school, error } = await supabase
    .from("schools")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (error) throw new Error("Could not load your school.");
  if (!school) redirect("/no-access");
  if (!school.setup_completed) redirect("/setup-account");

  return (
    <div className="flex min-h-screen text-black bg-slate-50">
      <Sidebar schoolName={school.school_name} schoolCode={school.school_code} />
      <div className="flex-1 min-w-0">
        <Header schoolName={school.school_name} schoolCode={school.school_code} />
        <main className="p-6">{children}</main>
      </div>
    </div>
  );
}
