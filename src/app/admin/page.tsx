import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AdminFlowerForm } from "@/components/AdminFlowerForm";

export default async function AdminPage() {
  const sessionCookies = await cookies();
  const isFloristSession = !sessionCookies.get("flower_admin_token")?.value &&
    Boolean(sessionCookies.get("flower_florist_token")?.value);
  if (!sessionCookies.get("flower_admin_token")?.value && !isFloristSession) redirect("/login");

  return (
    <main className="grid min-h-screen grid-cols-[170px_minmax(0,1fr)] bg-[#fbf7ed]">
      <aside className="border-r-2 border-[#30281f] bg-[#fffaf0] px-7 py-5">
        <div className="mb-8 text-[10px] font-bold">🌼 PANEL ADMIN</div>
        <nav className="space-y-2 text-[8px]">
          <a href="/admin" className="block border-2 border-[#30281f] px-3 py-2 text-center font-bold">FLORES</a>
          <a href="#" className="block border-2 border-[#30281f] bg-[#4f9e50] px-3 py-2 text-center font-bold text-white">PREMIS</a>
        </nav>
      </aside>
      <div className="px-8 py-5">
        <AdminFlowerForm isFloristSession={isFloristSession} />
      </div>
    </main>
  );
}
