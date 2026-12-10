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
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
      {authenticated ? (
        <>
          <Link href="/admin" className="font-semibold text-berry hover:underline">
            Registrar una flor
          </Link>
          <button type="button" onClick={logout} className="font-semibold text-berry hover:underline">
            Cerrar sesión de florería
          </button>
        </>
      ) : (
        <>
          <Link href="/florist/login" className="font-semibold text-berry hover:underline">
            Acceso de florería →
          </Link>
          <Link href="/florist/register" className="font-semibold text-berry hover:underline">
            Crear cuenta
          </Link>
        </>
      )}
      {error && <span role="alert" className="w-full text-danger">{error}</span>}
    </div>
  );
}
