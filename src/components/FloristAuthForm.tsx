"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Alert } from "@/components/Alert";
import { Spinner } from "@/components/Spinner";

const inputClass =
  "mt-1 w-full rounded-lg border border-line bg-surface px-3 py-2 text-ink placeholder:text-muted/60";

export function FloristAuthForm({ action }: { action: "login" | "register" }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const isRegister = action === "register";

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isLoading) return;

    setError("");
    setIsLoading(true);
    try {
      const response = await fetch(`/api/auth/florist/${action}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, password }),
      });
      const data: unknown = await response.json();

      if (!response.ok) {
        const message =
          typeof data === "object" &&
          data !== null &&
          "error" in data &&
          typeof data.error === "string"
            ? data.error
            : isRegister
              ? "No se pudo crear la cuenta."
              : "No se pudo iniciar sesión.";
        setError(message);
        return;
      }

      router.replace("/");
      router.refresh();
    } catch {
      setError("No se pudo conectar con el servicio de florerías. Inténtalo nuevamente.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-lg items-center px-4 py-10 sm:px-6">
      <section className="w-full rounded-2xl bg-surface p-6 shadow-sm ring-1 ring-line sm:p-8">
        <Link href="/" className="text-sm font-semibold text-berry hover:underline">
          ← Volver al catálogo
        </Link>
        <header className="mb-7 mt-6">
          <p className="text-sm font-semibold uppercase tracking-wide text-leaf">Cuenta de florería</p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight">
            {isRegister ? "Crear cuenta" : "Iniciar sesión"}
          </h1>
          <p className="mt-2 text-muted">
            {isRegister
              ? "Registra tu florería para preparar obsequios."
              : "Ingresa para preparar obsequios desde el catálogo."}
          </p>
        </header>

        <form onSubmit={handleSubmit} className="space-y-5">
          <label className="block text-sm font-medium" htmlFor="florist-name">
            Nombre de la florería
            <input
              id="florist-name"
              name="name"
              type="text"
              autoComplete="organization"
              minLength={isRegister ? 3 : undefined}
              maxLength={25}
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
              className={inputClass}
            />
          </label>

          <label className="block text-sm font-medium" htmlFor="florist-password">
            Contraseña
            <input
              id="florist-password"
              name="password"
              type="password"
              autoComplete={isRegister ? "new-password" : "current-password"}
              minLength={isRegister ? 8 : undefined}
              maxLength={72}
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
            {isLoading ? (
              <><Spinner /> {isRegister ? "Creando cuenta…" : "Verificando…"}</>
            ) : isRegister ? (
              "Crear cuenta"
            ) : (
              "Entrar"
            )}
          </button>
          {error && (
            <Alert variant="error" title={isRegister ? "No se pudo crear la cuenta" : "No se pudo iniciar sesión"}>
              {error}
            </Alert>
          )}
        </form>

        <p className="mt-6 text-center text-sm text-muted">
          {isRegister ? "¿Ya tienes una cuenta?" : "¿Aún no tienes cuenta?"}{" "}
          <Link
            href={isRegister ? "/florist/login" : "/florist/register"}
            className="font-semibold text-berry hover:underline"
          >
            {isRegister ? "Inicia sesión" : "Registra tu florería"}
          </Link>
        </p>
      </section>
    </main>
  );
}
