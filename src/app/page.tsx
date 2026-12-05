import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { LoginForm } from "@/components/login-form";
import { Dashboard } from "@/components/dashboard";

export default async function Home() {
  const session = await getSession();
  if (!session) return <LoginForm />;
  return <Dashboard email={session.email} />;
}
