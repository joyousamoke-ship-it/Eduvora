import { Header } from "./components/header";
import Hero from "./components/hero";
import Footer from "./components/footer";
import { redirect } from "next/navigation";
import { getRole, homeFor } from "./lib/db/role";

export default async function Home() {
  const { user, role } = await getRole();

  if (user) {
    redirect(homeFor(role));
  }

  return (
    <div className="">
      <Header />
      <Hero />
      <Footer />
    </div>
  );
}
