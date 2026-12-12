"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Alert } from "@/components/Alert";
import { Spinner } from "@/components/Spinner";
import { PixelFlower } from "@/components/PixelFlower";

const inputClass =
  "mt-1 h-9 w-full border-2 border-[#30281f] bg-[#fffaf0] px-2 py-1 text-[9px] text-ink placeholder:text-[#8b8172]";

export function AdminLoginForm() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isLoading) return;

    setError("");
    setIsLoading(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, password }),
      });
      const data: unknown = await response.json();

      if (!response.ok) {
        const message =
          typeof data === "object" &&
          data !== null &&
          "error" in data &&
          typeof data.error === "string"
            ? data.error
            : "No se pudo iniciar sesión.";
        setError(message);
        return;
      }

      router.replace("/");
      router.refresh();
    } catch {
      setError("No se pudo conectar con el servicio de acceso. Inténtalo nuevamente.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="grid min-h-screen grid-cols-1 bg-[#fbf7ed] md:grid-cols-2">
      <section className="relative hidden min-h-screen items-center justify-center overflow-hidden border-r-2 border-[#30281f] md:flex">
        <div className="absolute left-1/2 top-[43%] w-[330px] -translate-x-1/2 -translate-y-1/2 text-center">
          <div className="mx-auto flex items-end justify-center gap-7">
            <PixelFlower slug="lila" className="h-[76px] w-[76px]" />
            <PixelFlower slug="girasol" className="h-[76px] w-[76px]" />
            <PixelFlower slug="rosa" className="h-[76px] w-[76px]" />
          </div>
          <div className="mt-2 h-2 bg-[#c68b52]" />
          <h1 className="mt-4 text-[18px] font-black leading-[0.85]">INVENTARIO DE<br />RECUERDOS</h1>
          <p className="mt-4 text-[7px] text-[#6b6256]">Cuando tus recuerdos florecen, floren por flor</p>
        </div>
      </section>

      <section className="flex min-h-screen items-center justify-center px-6">
        <div className="w-full max-w-[285px] border-2 border-[#30281f] bg-[#fffaf0] p-5">
          <h1 className="text-[10px] font-black uppercase">Iniciar sesión</h1>
          <form onSubmit={handleSubmit} className="mt-4 space-y-3">
            <label className="block text-[7px] font-bold uppercase" htmlFor="identifier">
              Usuario
              <input id="identifier" name="identifier" type="text" autoComplete="username" required value={identifier} onChange={(event) => setIdentifier(event.target.value)} className={inputClass} />
            </label>
            <label className="block text-[7px] font-bold uppercase" htmlFor="password">
              Contraseña
              <input id="password" name="password" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} className={inputClass} />
            </label>
            {error && <Alert variant="error" title="Acceso">{error}</Alert>}
            <button type="submit" disabled={isLoading} className="h-9 w-full bg-[#4f9e50] text-[8px] font-black text-white disabled:opacity-60">
              {isLoading ? <><Spinner /> Verificando…</> : "ENTRAR"}
            </button>
          </form>
          <p className="mt-3 text-center text-[7px]">
            ¿Eres florista? <a href="/florist/login" className="font-bold underline">Inicia sesión</a>
          </p>
          <p className="mt-2 text-center text-[7px]">
            ¿Aún no tienes cuenta? <a href="/florist/register" className="font-bold underline">Regístrate</a>
          </p>
        </div>
      </section>
    </main>
  );
}
