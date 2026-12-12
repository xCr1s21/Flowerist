"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Alert } from "./Alert";
import { Spinner } from "./Spinner";

const inputClass =
  "mt-1 h-9 w-full border-2 border-[#30281f] bg-[#fffaf0] px-2 py-1 text-[9px] text-ink placeholder:text-[#8b8172]";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function AdminNotificationForm({ isFloristSession = false }: { isFloristSession?: boolean }) {
  const router = useRouter();
  const [scope, setScope] = useState<"global" | "user">("global");
  const [username, setUsername] = useState("");
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isLoading) return;

    setError("");
    setSuccess("");
    setIsLoading(true);
    try {
      const response = await fetch("/api/admin/notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scope,
          ...(scope === "user" ? { username: username.trim() } : {}),
          title: title.trim(),
          body: message.trim(),
        }),
      });
      const data: unknown = await response.json();

      if (!response.ok) {
        if (response.status === 401) {
          router.replace(isFloristSession ? "/florist/login" : "/login");
          return;
        }
        setError(
          isRecord(data) && typeof data.error === "string"
            ? data.error
            : "No se pudo enviar el aviso.",
        );
        return;
      }

      setSuccess(scope === "global" ? "Aviso enviado a todos los usuarios." : `Aviso enviado a ${username.trim()}.`);
      setTitle("");
      setMessage("");
    } catch {
      setError("No se pudo conectar con el servicio de administración. Inténtalo nuevamente.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <>
      <header className="mb-4">
        <h1 className="text-[16px] font-black uppercase">Nueva notificación</h1>
        <p className="mt-1 text-[8px] text-muted">Envía un aviso a todos los usuarios o a uno en específico</p>
      </header>

      <div className="grid max-w-[760px] gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(220px,0.8fr)]">
        <form onSubmit={handleSubmit} className="space-y-3 border-2 border-[#30281f] bg-[#fffaf0] p-5">
          <fieldset>
            <legend className="text-[7px] font-bold uppercase">Alcance</legend>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button
                type="button"
                aria-pressed={scope === "global"}
                onClick={() => setScope("global")}
                className={`h-8 border-2 border-[#30281f] text-[7px] font-bold ${
                  scope === "global" ? "bg-[#7eae59] text-white" : ""
                }`}
              >
                GLOBAL
              </button>
              <button
                type="button"
                aria-pressed={scope === "user"}
                onClick={() => setScope("user")}
                className={`h-8 border-2 border-[#30281f] text-[7px] font-bold ${
                  scope === "user" ? "bg-[#7eae59] text-white" : ""
                }`}
              >
                USUARIO ESPECÍFICO
              </button>
            </div>
          </fieldset>

          {scope === "global" ? (
            <p className="border-2 border-[#30281f] bg-[#fbf7ed] p-3 text-[8px]">
              Se guardará en la bandeja de todos los usuarios y se enviará como push a quienes tengan notificaciones habilitadas.
            </p>
          ) : (
            <label htmlFor="recipientUsername" className="block text-[7px] font-bold uppercase">
              Usuario destino
              <input
                id="recipientUsername"
                name="recipientUsername"
                type="text"
                minLength={3}
                maxLength={25}
                required
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                className={inputClass}
                placeholder="usuario"
              />
            </label>
          )}

          <label htmlFor="notificationTitle" className="block text-[7px] font-bold uppercase">
            Título
            <input
              id="notificationTitle"
              name="title"
              type="text"
              maxLength={120}
              required
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              className={inputClass}
              placeholder="Ej. ¡Nueva flor disponible!"
            />
          </label>

          <label htmlFor="notificationMessage" className="block text-[7px] font-bold uppercase">
            Mensaje
            <textarea
              id="notificationMessage"
              name="message"
              rows={4}
              maxLength={140}
              required
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              className={`${inputClass} h-20 resize-y`}
              placeholder="Escribe el mensaje de la notificación..."
            />
            <span className="mt-1 block text-right text-[7px] text-muted">{message.length} / 140</span>
          </label>

          {error && <Alert variant="error" title="No se pudo enviar el aviso">{error}</Alert>}
          {success && <Alert variant="success" title="Notificación enviada">{success}</Alert>}

          <div className="flex justify-end gap-2 pt-1">
            <a href="/admin" className="flex h-9 min-w-28 items-center justify-center border-2 border-[#30281f] bg-[#bd3d35] px-4 text-[8px] font-black text-white">
              CANCELAR
            </a>
            <button type="submit" disabled={isLoading} className="flex h-9 min-w-28 items-center justify-center gap-2 border-2 border-[#30281f] bg-[#7eae59] px-4 text-[8px] font-black text-white disabled:opacity-60">
              {isLoading ? <><Spinner /> ENVIANDO</> : "ENVIAR"}
            </button>
          </div>
        </form>

        <section aria-live="polite">
          <h2 className="mb-2 text-[7px] font-bold uppercase">Vista previa</h2>
          <article className="flex gap-2 border-2 border-[#30281f] bg-[#fffaf0] p-3">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center border border-[#30281f] bg-[#f6b94b] text-[10px] font-black">!</span>
            <div className="min-w-0">
              <h3 className="text-[8px] font-black">{title || "¡Nueva Flor disponible!"}</h3>
              <p className="mt-1 whitespace-pre-wrap break-words text-[7px] text-muted">
                {message || "El Girasol ya está en el catálogo. ¡Ve a verlo!"}
              </p>
              <p className="mt-1 text-[7px] font-bold text-[#4f8d3f]">
                PARA: {scope === "global" ? "TODOS" : username || "USUARIO"}
              </p>
            </div>
          </article>
        </section>
      </div>
    </>
  );
}
