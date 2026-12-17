import { redirect } from "next/navigation";
import { createClient } from "@/app/lib/supabase/server";
import { getClasses } from "@/app/lib/db/schooldata";
import SubjectSetup from "@/app/components/setup/SubjectSetup";

export default async function SubjectsPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: school, error } = await supabase
    .from("schools")
    .select("setup_completed")
    .eq("id", user.id)
    .maybeSingle();

  if (error) throw new Error("Could not check school setup.");
  if (!school) redirect("/no-access");
  if (school.setup_completed) redirect("/dashboard");

  const classes = await getClasses();
  if (classes.length === 0) redirect("/setup-account");

  return <SubjectSetup classes={classes} />;
}
