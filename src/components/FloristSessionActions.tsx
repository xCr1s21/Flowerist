"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export function FloristSessionActions({
  isAdminSession,
  canAccessAdmin,
}: {
  isAdminSession: boolean;
  canAccessAdmin: boolean;
}) {
  const router = useRouter();
  const [error, setError] = useState("");

  async function logout() {
    setError("");
    try {
      const response = await fetch(isAdminSession ? "/api/auth/logout" : "/api/auth/florist/logout", { method: "POST" });
      if (!response.ok) {
        setError("No se pudo cerrar la sesión.");
        return;
      }
      router.refresh();
    } catch {
      setError("No se pudo cerrar la sesión.");
    }
  }

  return (
    <div className="flex items-center gap-2 text-[10px]">
      {canAccessAdmin && (
        <Link href="/admin" className="border border-[#30281f] bg-[#4f9e50] px-4 py-2 font-bold text-white hover:bg-[#438943]">
          ACCESO ADMIN
        </Link>
      )}
      <button type="button" onClick={logout} className="border border-[#30281f] px-4 py-2 font-bold hover:bg-[#e7efd9]">
        CERRAR SESIÓN
      </button>
      {error && <span role="alert" className="text-danger">{error}</span>}
    </div>
  );
}
