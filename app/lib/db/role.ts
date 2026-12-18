import { createClient } from "@/app/lib/supabase/server";

export type Role = "school" | "teacher" | "student";

const roleHome: Record<Role, string> = {
  school: "/dashboard",
  teacher: "/teacher",
  student: "/student",
};

export const homeFor = (role: Role | null) => (role ? roleHome[role] : "/no-access");

// The role is decided by which table holds the user, never by editable metadata.
// RLS lets each person see only their own row, so this cannot be spoofed.
export async function getRole() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { user: null, role: null as Role | null };

  const [school, teacher, student] = await Promise.all([
    supabase.from("schools").select("id").eq("id", user.id).maybeSingle(),
    supabase.from("teachers").select("id").eq("id", user.id).maybeSingle(),
    supabase.from("students").select("id").eq("id", user.id).maybeSingle(),
  ]);
  if (school.error || teacher.error || student.error) {
    throw new Error("Could not check your account.");
  }

  const role: Role | null = school.data ? "school" : teacher.data ? "teacher" : student.data ? "student" : null;
  return { user, role };
}
