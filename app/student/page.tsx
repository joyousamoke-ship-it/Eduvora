import { redirect } from "next/navigation";
import { createClient } from "@/app/lib/supabase/server";
import { getRole, homeFor } from "@/app/lib/db/role";
import { formatDate } from "@/app/lib/format";
import { PortalShell } from "@/app/components/portal/shell";
import { Card, Chips, Detail } from "@/app/components/portal/ui";

export default async function StudentPage() {
  const { user, role } = await getRole();
  if (!user) redirect("/login");
  if (role !== "student") redirect(homeFor(role));

  const supabase = await createClient();
  const [profile, school, subjects] = await Promise.all([
    supabase
      .from("students")
      .select("full_name, student_id, class_name, email, gender, dob, parent_name, parent_number, address")
      .eq("id", user.id)
      .single(),
    supabase.rpc("my_school_name"),
    supabase.rpc("my_class_subjects"),
  ]);
  if (profile.error || school.error || subjects.error) {
    throw new Error("Could not load your page.");
  }

  const student = profile.data;
  const subjectNames = ((subjects.data ?? []) as { subject_name: string }[]).map((s) => s.subject_name);

  return (
    <PortalShell schoolName={school.data ?? "Your school"} userName={student.full_name}>
      <div>
        <h1 className="text-2xl font-bold">Welcome, {student.full_name}</h1>
        <p className="mt-1 text-slate-500">Student ID: {student.student_id}</p>
      </div>

      <Card title={`Your class: ${student.class_name}`}>
        <Chips items={subjectNames} empty="No subjects have been set up for your class yet." />
      </Card>

      <Card title="Your details">
        <dl className="grid gap-4 sm:grid-cols-2">
          <Detail label="Email" value={student.email} />
          <Detail label="Gender" value={student.gender} />
          <Detail label="Date of birth" value={formatDate(student.dob)} />
        </dl>
      </Card>

      <Card title="Parent or guardian">
        <dl className="grid gap-4 sm:grid-cols-2">
          <Detail label="Name" value={student.parent_name} />
          <Detail label="Phone" value={student.parent_number} />
          <div className="sm:col-span-2">
            <Detail label="Home address" value={student.address} />
          </div>
        </dl>
      </Card>
    </PortalShell>
  );
}
