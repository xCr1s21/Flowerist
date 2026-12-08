import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AdminFlowerForm } from "@/components/AdminFlowerForm";

export default async function AdminPage() {
  const token = (await cookies()).get("flower_admin_token")?.value;
  if (!token) redirect("/login");

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 sm:py-16">
      <AdminFlowerForm />
    </main>
  );
}
