import { redirect } from "next/navigation";
import { createClient } from "../lib/supabase/server";
import { getSchool } from "../lib/db/schooldata";

export default async function SetupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");
  if (!(await getSchool())) redirect("/no-access");

  return <>{children}</>;
}
