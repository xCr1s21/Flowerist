"use client";

import { useEffect, useState } from "react";
import { useCreateKeepsake } from "@/hooks/useCreateKeepsake";
import { validateCreateKeepsake } from "@/lib/validation";
import type { CreateKeepsakeErrors, Flower } from "@/types/flower";
import { Alert } from "./Alert";
import { KeepsakeQr } from "./KeepsakeQr";
import { Spinner } from "./Spinner";

const inputClass =
  "mt-1 w-full rounded-lg border border-line bg-surface px-3 py-2 text-ink placeholder:text-muted/60 disabled:opacity-60";

export function CreateKeepsakeForm({ flower }: { flower: Flower | null }) {
  const [senderUsername, setSenderUsername] = useState("");
  const [senderDisplayName, setSenderDisplayName] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<CreateKeepsakeErrors>({});
  const { status, error, result, submit, reset, isLoading } = useCreateKeepsake();

  const canSubmit = flower !== null && !isLoading;

  useEffect(() => {
    reset();
    setErrors({});
  }, [flower?.id, reset]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isLoading) return;

    const found = validateCreateKeepsake({ flowerId: flower?.id, senderUsername, senderDisplayName, message });
    setErrors(found);
    if (Object.keys(found).length > 0 || !flower) return;

    await submit({
      flowerId: String(flower.id),
      senderUsername: senderUsername.trim(),
      senderDisplayName: senderDisplayName.trim(),
      message: message.trim(),
    });
  }

  function field(name: "senderUsername" | "senderDisplayName" | "message", set: (v: string) => void) {
    return {
      id: name,
      name,
      disabled: isLoading,
      "aria-invalid": Boolean(errors[name]),
      "aria-describedby": errors[name] ? `${name}-error` : undefined,
      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        set(e.target.value);
        if (status !== "idle") reset();
        if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
      },
    };
  }

  const fieldError = (name: keyof CreateKeepsakeErrors) =>
    errors[name] ? (
      <span id={`${name}-error`} className="mt-1 block text-sm text-danger">
        {errors[name]}
      </span>
    ) : null;

  return (
    <>
      <form onSubmit={handleSubmit} noValidate className="space-y-4 rounded-2xl bg-surface p-5 ring-1 ring-line sm:p-6">
        <div>
          <h2 className="font-display text-xl font-semibold">Crear un recuerdo</h2>
          <p className="mt-1 text-sm text-muted" aria-live="polite">
            {flower ? (
              <>
                Flor elegida: <strong className="text-berry">{flower.name}</strong>
              </>
            ) : (
              "Elige una flor del catálogo para crear un recuerdo."
            )}
          </p>
          {errors.flowerId && <span className="mt-1 block text-sm text-danger">{errors.flowerId}</span>}
        </div>

        <label className="block text-sm font-medium">
          Nombre de usuario
          <input type="text" autoComplete="username" minLength={3} maxLength={25} placeholder="usuario" className={inputClass} {...field("senderUsername", setSenderUsername)} value={senderUsername} />
          {fieldError("senderUsername")}
        </label>

        <label className="block text-sm font-medium">
          Nombre visible
          <input type="text" autoComplete="name" maxLength={60} placeholder="Nombre que verá quien la reciba" className={inputClass} {...field("senderDisplayName", setSenderDisplayName)} value={senderDisplayName} />
          {fieldError("senderDisplayName")}
        </label>

        <label className="block text-sm font-medium">
          Mensaje
          <textarea rows={4} maxLength={300} placeholder="Escribe unas palabras para acompañar el recuerdo" className={inputClass} {...field("message", setMessage)} value={message} />
          {fieldError("message")}
        </label>

        <button
          type="submit"
          disabled={!canSubmit}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-berry px-4 py-3 font-semibold text-white transition-colors hover:bg-berry/90 disabled:cursor-not-allowed disabled:bg-line disabled:text-muted"
        >
          {isLoading ? (
            <>
              <Spinner /> Creando recuerdo…
            </>
          ) : (
            "Crear recuerdo y generar QR"
          )}
        </button>

        {status === "error" && <Alert variant="error" title="No se pudo crear el recuerdo">{error}</Alert>}
      </form>
      {status === "success" && result && <KeepsakeQr keepsake={result} />}
    </>
  );
}
