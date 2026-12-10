"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Alert } from "@/components/Alert";
import { Spinner } from "@/components/Spinner";

const inputClass =
  "mt-1 w-full rounded-lg border border-line bg-surface px-3 py-2 text-ink placeholder:text-muted/60";

export default function LoginPage() {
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

      router.replace("/admin");
    } catch {
      setError("No se pudo conectar con el servicio de acceso. Inténtalo nuevamente.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-lg items-center px-4 py-10 sm:px-6">
      <section className="w-full rounded-2xl bg-surface p-6 shadow-sm ring-1 ring-line sm:p-8">
        <a href="/" className="text-sm font-semibold text-berry hover:underline">
          ← Volver al catálogo
        </a>
        <header className="mb-7 mt-6">
          <p className="text-sm font-semibold uppercase tracking-wide text-leaf">Acceso de administración</p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight">Iniciar sesión</h1>
          <p className="mt-2 text-muted">
            Ingresa con una cuenta administradora o una florería con permiso high para registrar flores.
          </p>
        </header>

        <form onSubmit={handleSubmit} className="space-y-5">
          <p className="rounded-lg bg-background p-3 text-sm text-muted">
            Puedes usar tu nombre de usuario/correo de administrador o el nombre y contraseña de tu florería.
          </p>

          <label className="block text-sm font-medium" htmlFor="identifier">
            Usuario, correo o nombre de florería
            <input
              id="identifier"
              name="identifier"
              type="text"
              autoComplete="username"
              required
              value={identifier}
              onChange={(event) => setIdentifier(event.target.value)}
              className={inputClass}
            />
          </label>

          <label className="block text-sm font-medium" htmlFor="password">
            Contraseña
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className={inputClass}
            />
          </label>

          <button
            type="submit"
            disabled={isLoading}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-berry px-4 py-3 font-semibold text-white transition-colors hover:bg-berry/90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading ? <><Spinner /> Verificando…</> : "Entrar"}
          </button>
          {error && <Alert variant="error" title="No se pudo iniciar sesión">{error}</Alert>}
        </form>
      </section>
    </main>
  );
}
