"use client";

import { useEffect, useState } from "react";
import { useCreateKeepsake } from "@/hooks/useCreateKeepsake";
import { validateCreateKeepsake } from "@/lib/validation";
import type { CreateKeepsakeErrors, Flower } from "@/types/flower";
import { Alert } from "./Alert";
import { KeepsakeQr } from "./KeepsakeQr";
import { Spinner } from "./Spinner";

const inputClass =
  "mt-1 h-9 w-full border-2 border-[#30281f] bg-[#fffaf0] px-2 py-1 text-[9px] text-ink placeholder:text-[#8b8172] disabled:opacity-60";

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
      <form onSubmit={handleSubmit} noValidate className="border-2 border-[#30281f] bg-[#fffaf0] p-4">
        <div>
          <h2 className="text-[9px] font-black uppercase">2. DATOS DEL QR</h2>
          <p className="mt-1 text-[7px] text-muted" aria-live="polite">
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

        <label className="block text-[7px] font-bold uppercase">
          Nombre de usuario
          <input type="text" autoComplete="username" minLength={3} maxLength={25} placeholder="usuario" className={inputClass} {...field("senderUsername", setSenderUsername)} value={senderUsername} />
          {fieldError("senderUsername")}
        </label>

        <label className="block text-[7px] font-bold uppercase">
          Nombre visible
          <input type="text" autoComplete="name" maxLength={60} placeholder="Nombre que verá quien la reciba" className={inputClass} {...field("senderDisplayName", setSenderDisplayName)} value={senderDisplayName} />
          {fieldError("senderDisplayName")}
        </label>

        <label className="block text-[7px] font-bold uppercase">
          Mensaje
          <textarea rows={4} maxLength={300} placeholder="Escribe unas palabras para acompañar el recuerdo" className={inputClass} {...field("message", setMessage)} value={message} />
          {fieldError("message")}
        </label>

        <button
          type="submit"
          disabled={!canSubmit}
          className="flex h-9 w-full items-center justify-center gap-2 border-0 bg-[#4f9e50] px-4 text-[8px] font-black text-white disabled:cursor-not-allowed disabled:bg-[#c9c3b7] disabled:text-[#77716a]"
        >
          {isLoading ? (
            <>
              <Spinner /> Creando recuerdo…
            </>
          ) : (
            "CREAR QR"
          )}
        </button>

        {status === "error" && <Alert variant="error" title="No se pudo crear el recuerdo">{error}</Alert>}
      </form>
      {status === "success" && result && <KeepsakeQr keepsake={result} />}
    </>
  );
}
