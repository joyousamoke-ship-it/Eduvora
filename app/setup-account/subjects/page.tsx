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
    .single();

  if (error) throw new Error("Could not check school setup.");

  if (school?.setup_completed) {
    redirect("/dashboard");
  }

  const classes = await getClasses();

  return <SubjectSetup classes={classes} />;
}
