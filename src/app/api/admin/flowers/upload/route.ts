import { createHash } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { ConfigError, getEndpoint } from "@/lib/config";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

class CloudinaryConfigError extends Error {}

function getCloudinaryConfig() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim() || process.env.CLOUDINARY_API?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();

  if (!cloudName || !apiKey || !apiSecret) {
    throw new CloudinaryConfigError(
      "Configura CLOUDINARY_CLOUD_NAME, CLOUDINARY_API (API key) y CLOUDINARY_API_SECRET en .env.local.",
    );
  }
  if (!/^[a-zA-Z0-9_-]+$/.test(cloudName)) {
    throw new CloudinaryConfigError("CLOUDINARY_CLOUD_NAME no tiene un formato válido.");
  }
  if (!/^[a-zA-Z0-9]+$/.test(apiKey)) {
    throw new CloudinaryConfigError("La API key de Cloudinary no tiene un formato válido.");
  }

  return { cloudName, apiKey, apiSecret };
}

function getSignature(parameters: Record<string, string>, apiSecret: string) {
  const serialized = Object.entries(parameters)
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([key, value]) => `${key}=${value}`)
    .join("&");
  return createHash("sha1").update(`${serialized}${apiSecret}`).digest("hex");
}

export async function POST(request: NextRequest) {
  const adminToken = request.cookies.get("flower_admin_token")?.value;
  const token = adminToken ?? request.cookies.get("flower_florist_token")?.value;
  const tokenCookie = adminToken ? "flower_admin_token" : "flower_florist_token";
  if (!token) {
    return NextResponse.json({ error: "Tu sesión terminó. Inicia sesión nuevamente." }, { status: 401 });
  }

  try {
    // The backend validates admin authorization before rejecting this intentionally incomplete payload.
    const authorization = await fetch(getEndpoint("FLOWERS_ADMIN_FLOWERS_URL"), {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: "{}",
      cache: "no-store",
    });

    if (authorization.status !== 422) {
      const status = authorization.status === 401 || authorization.status === 403
        ? authorization.status
        : 502;
      const response = NextResponse.json(
        {
          error: status === 401
            ? "Tu sesión terminó. Inicia sesión nuevamente."
            : status === 403
              ? "Esta cuenta no tiene permisos de administrador."
              : "No se pudo verificar la sesión con el backend.",
        },
        { status },
      );
      if (status === 401) {
        response.cookies.set(tokenCookie, "", {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "strict",
          path: "/",
          maxAge: 0,
        });
      }
      return response;
    }
  } catch (error) {
    const message = error instanceof ConfigError
      ? error.message
      : "No se pudo verificar la sesión con el backend.";
    return NextResponse.json({ error: message }, { status: error instanceof ConfigError ? 500 : 502 });
  }

  const contentLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(contentLength) && contentLength > MAX_FILE_SIZE + 64 * 1024) {
    return NextResponse.json({ error: "El archivo no puede superar los 10 MB." }, { status: 413 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "No se pudo leer el archivo enviado." }, { status: 400 });
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Selecciona un archivo de imagen." }, { status: 400 });
  }
  if (!ALLOWED_TYPES.has(file.type)) {
    return NextResponse.json(
      { error: "El formato debe ser JPG, PNG, WebP o GIF." },
      { status: 415 },
    );
  }
  if (file.size === 0 || file.size > MAX_FILE_SIZE) {
    return NextResponse.json({ error: "El archivo debe tener entre 1 byte y 10 MB." }, { status: 413 });
  }

  try {
    const { cloudName, apiKey, apiSecret } = getCloudinaryConfig();
    const timestamp = Math.floor(Date.now() / 1000).toString();
    const signature = getSignature({ timestamp }, apiSecret);
    const uploadData = new FormData();
    uploadData.set("file", file);
    uploadData.set("api_key", apiKey);
    uploadData.set("timestamp", timestamp);
    uploadData.set("signature", signature);

    const upstream = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
      {
        method: "POST",
        body: uploadData,
        cache: "no-store",
        signal: AbortSignal.timeout(30_000),
      },
    );

    const text = await upstream.text();
    let data: unknown;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = null;
    }

    if (!upstream.ok) {
      const error =
        typeof data === "object" && data !== null && "error" in data
          ? data.error
          : undefined;
      const message =
        typeof error === "object" && error !== null && "message" in error
          ? String(error.message)
          : "Cloudinary no pudo subir el archivo.";
      return NextResponse.json({ error: message }, { status: 502 });
    }

    if (typeof data !== "object" || data === null || !("secure_url" in data) || typeof data.secure_url !== "string") {
      return NextResponse.json(
        { error: "Cloudinary no devolvió una URL segura para el archivo." },
        { status: 502 },
      );
    }

    let uploadedUrl: URL;
    try {
      uploadedUrl = new URL(data.secure_url);
    } catch {
      return NextResponse.json(
        { error: "Cloudinary devolvió una URL inválida para el archivo." },
        { status: 502 },
      );
    }
    if (uploadedUrl.protocol !== "https:" || !uploadedUrl.hostname.endsWith(".cloudinary.com")) {
      return NextResponse.json(
        { error: "Cloudinary no devolvió una URL segura válida." },
        { status: 502 },
      );
    }

    return NextResponse.json({ url: data.secure_url });
  } catch (error) {
    const message = error instanceof Error
      ? error.message
      : "No se pudo completar la subida a Cloudinary.";
    return NextResponse.json({ error: message }, { status: error instanceof CloudinaryConfigError ? 500 : 502 });
  }
}
