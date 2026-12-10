import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AdminFlowerForm } from "@/components/AdminFlowerForm";

export default async function AdminPage() {
  const sessionCookies = await cookies();
  const isFloristSession = !sessionCookies.get("flower_admin_token")?.value &&
    Boolean(sessionCookies.get("flower_florist_token")?.value);
  if (!sessionCookies.get("flower_admin_token")?.value && !isFloristSession) redirect("/login");

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 sm:py-16">
      <AdminFlowerForm isFloristSession={isFloristSession} />
    </main>
  );
}
