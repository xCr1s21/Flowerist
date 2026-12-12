"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export function FloristSessionActions({ authenticated }: { authenticated: boolean }) {
  const router = useRouter();
  const [error, setError] = useState("");

  async function logout() {
    setError("");
    try {
      const response = await fetch("/api/auth/florist/logout", { method: "POST" });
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
      {authenticated ? (
        <>
          <Link href="/admin" className="border border-[#30281f] px-4 py-2 font-bold hover:bg-[#e7efd9]">
            ACCESO QR
          </Link>
          <button type="button" onClick={logout} className="border border-[#30281f] px-4 py-2 font-bold hover:bg-[#e7efd9]">
            CERRAR SESIÓN
          </button>
        </>
      ) : (
        <>
          <Link href="/admin" className="border border-[#30281f] bg-[#4f9e50] px-4 py-2 font-bold text-white">
            ACCESO QR
          </Link>
          <Link href="/florist/register" className="border border-[#30281f] px-4 py-2 font-bold">
            REGISTRARSE
          </Link>
        </>
      )}
      {error && <span role="alert" className="text-danger">{error}</span>}
    </div>
  );
}
