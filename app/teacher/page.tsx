import { redirect } from "next/navigation";
import { createClient } from "@/app/lib/supabase/server";
import { getRole, homeFor } from "@/app/lib/db/role";
import { formatDate } from "@/app/lib/format";
import { PortalShell } from "@/app/components/portal/shell";
import { Card, Chips, Detail } from "@/app/components/portal/ui";

export default async function TeacherPage() {
  const { user, role } = await getRole();
  if (!user) redirect("/login");
  if (role !== "teacher") redirect(homeFor(role));

  const supabase = await createClient();
  const [profile, school, teaching] = await Promise.all([
    supabase.from("teachers").select("full_name, email, dob").eq("id", user.id).single(),
    supabase.rpc("my_school_name"),
    supabase.rpc("my_teaching"),
  ]);
  if (profile.error || school.error || teaching.error) {
    throw new Error("Could not load your page.");
  }

  const classes = (teaching.data ?? []) as { class_name: string; subjects: string[] }[];

  return (
    <PortalShell schoolName={school.data ?? "Your school"} userName={profile.data.full_name}>
      <div>
        <h1 className="text-2xl font-bold">Welcome, {profile.data.full_name}</h1>
        <p className="mt-1 text-slate-500">Your classes and subjects at a glance.</p>
      </div>

      <Card title="Your classes">
        {classes.length === 0 ? (
          <p className="text-sm text-slate-500">You have not been assigned to a class yet.</p>
        ) : (
          <ul className="space-y-3">
            {classes.map((item) => (
              <li key={item.class_name} className="rounded-2xl border border-slate-200 p-4">
                <p className="mb-3 font-semibold">{item.class_name}</p>
                <Chips items={item.subjects} empty="No subjects assigned." />
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card title="Your details">
        <dl className="grid gap-4 sm:grid-cols-2">
          <Detail label="Email" value={profile.data.email} />
          <Detail label="Date of birth" value={formatDate(profile.data.dob)} />
        </dl>
      </Card>
    </PortalShell>
  );
}
