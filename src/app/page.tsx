import { AdminLoginForm } from "@/components/AdminLoginForm";
import { FlowerSender } from "@/components/FlowerSender";
import { FloristSessionActions } from "@/components/FloristSessionActions";
import { cookies } from "next/headers";

export default async function Home() {
  const sessionCookies = await cookies();
  const isAdminSession = Boolean(sessionCookies.get("flower_admin_token")?.value);
  const hasFloristSession = Boolean(sessionCookies.get("flower_florist_token")?.value);
  const floristPermissions = sessionCookies.get("flower_florist_admin_access")?.value;
  const hasKeepsakeAccess = hasFloristSession &&
    (floristPermissions === "mid" || floristPermissions === "high");
  const hasAdminAccess = isAdminSession || (hasKeepsakeAccess && floristPermissions === "high");

  if (!isAdminSession && !hasFloristSession) {
    return <AdminLoginForm />;
  }

  return (
    <main className="min-h-screen bg-[#fbf7ed]">
      <header className="flex h-[54px] items-center justify-between border-b-2 border-[#30281f] bg-[#fffaf0] px-8">
        <a href="/" className="flex items-center gap-2 font-bold text-[#3e3428]">
          <span className="text-xl text-[#d79b32]">⚘</span>
          <span>INVENTARIO DE RECUERDOS</span>
        </a>
        <div className="flex items-center gap-2">
          <FloristSessionActions isAdminSession={isAdminSession} canAccessAdmin={hasAdminAccess} />
        </div>
      </header>
      {hasKeepsakeAccess ? (
        <FlowerSender authenticated />
      ) : hasAdminAccess ? (
        <section className="flex min-h-[calc(100vh-54px)] items-center justify-center px-6">
          <div className="text-center">
            <h1 className="text-xl font-black uppercase">Sesión iniciada</h1>
            <p className="mt-2 text-[9px] text-muted">Usa el acceso de administración para continuar.</p>
          </div>
        </section>
      ) : (
        <section className="flex min-h-[calc(100vh-54px)] items-center justify-center px-6">
          <p className="max-w-md text-center text-sm text-muted">
            Tu cuenta de florería necesita permiso mid o high para crear recuerdos. Solicita el acceso a un administrador.
          </p>
        </section>
      )}
    </main>
  );
}
