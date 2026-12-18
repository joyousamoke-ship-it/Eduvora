import { redirect } from "next/navigation";
import { getRole, homeFor } from "../lib/db/role";

export default async function SetupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, role } = await getRole();

  if (!user) redirect("/login");
  if (role !== "school") redirect(homeFor(role));

  return <>{children}</>;
}
