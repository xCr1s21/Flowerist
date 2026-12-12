import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AdminNotificationForm } from "@/components/AdminNotificationForm";
import { AdminSidebar } from "@/components/AdminSidebar";

export default async function AdminNotificationsPage() {
  const sessionCookies = await cookies();
  const isAdminSession = Boolean(sessionCookies.get("flower_admin_token")?.value);
  const isFloristSession = !isAdminSession &&
    Boolean(sessionCookies.get("flower_florist_token")?.value) &&
    sessionCookies.get("flower_florist_admin_access")?.value === "high";
  if (!isAdminSession && !isFloristSession) redirect("/");

  return (
    <main className="grid min-h-screen grid-cols-[170px_minmax(0,1fr)] bg-[#fbf7ed]">
      <AdminSidebar active="notifications" />
      <div className="px-8 py-5">
        <AdminNotificationForm isFloristSession={isFloristSession} />
      </div>
    </main>
  );
}
