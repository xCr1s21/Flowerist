import type { CreateKeepsakePayload, Flower, KeepsakeClaim } from "@/types/flower";

/** Capa de consumo de API (sin UI). Los componentes solo usan estas funciones vía hooks. */
export class ApiError extends Error {}

async function readError(res: Response, fallback: string): Promise<string> {
  try {
    const data = await res.json();
    if (data && typeof data.error === "string") return data.error;
  } catch {
    /* sin cuerpo JSON */
  }
  return fallback;
}

export async function fetchFlowers(signal?: AbortSignal): Promise<Flower[]> {
  const res = await fetch("/api/flowers", { signal, cache: "no-store" });
  if (!res.ok) throw new ApiError(await readError(res, "No se pudo cargar el catálogo."));
  const data = (await res.json()) as { flowers: Flower[] };
  return data.flowers;
}

export async function createKeepsake(payload: CreateKeepsakePayload): Promise<KeepsakeClaim> {
  const res = await fetch("/api/keepsakes", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new ApiError(await readError(res, "No se pudo crear el recuerdo."));
  const result = (await res.json()) as KeepsakeClaim;
  if (typeof result.claimToken !== "string" || !result.claimToken) {
    throw new ApiError("El backend creó el recuerdo, pero no devolvió el token para el QR.");
  }
  return result;
}
