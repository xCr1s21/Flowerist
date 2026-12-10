import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { ConfigError, getEndpoint, upstreamHeaders } from "@/lib/config";
import { validateCreateKeepsake } from "@/lib/validation";
import type { CreateKeepsakePayload, KeepsakeClaim } from "@/types/flower";

export const dynamic = "force-dynamic";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Crea un recuerdo en FlowersBackend sin exponer credenciales al navegador. */
export async function POST(request: Request) {
  const token = (await cookies()).get("flower_florist_token")?.value;
  if (!token) {
    return NextResponse.json(
      { error: "Inicia sesión con tu cuenta de florería para crear un obsequio." },
      { status: 401 },
    );
  }

  let body: Record<string, unknown>;
  try {
    const parsed: unknown = await request.json();
    if (!isRecord(parsed)) {
      return NextResponse.json({ error: "El cuerpo de la solicitud debe ser un objeto JSON." }, { status: 400 });
    }
    body = parsed;
  } catch {
    return NextResponse.json({ error: "El cuerpo de la solicitud no es JSON válido." }, { status: 400 });
  }

  const errors = validateCreateKeepsake({
    flowerId: body.flowerId,
    senderUsername: body.senderUsername ?? "",
    senderDisplayName: body.senderDisplayName ?? "",
    message: body.message ?? "",
  });
  if (Object.keys(errors).length > 0) {
    return NextResponse.json({ error: "Hay campos incompletos.", fields: errors }, { status: 422 });
  }

  const payload: CreateKeepsakePayload = {
    flowerId: typeof body.flowerId === "string" ? body.flowerId.trim() : "",
    senderUsername: typeof body.senderUsername === "string" ? body.senderUsername.trim() : "",
    senderDisplayName: typeof body.senderDisplayName === "string" ? body.senderDisplayName.trim() : "",
    message: typeof body.message === "string" ? body.message.trim() : "",
  };

  try {
    const headers = upstreamHeaders();
    headers.Authorization = `Bearer ${token}`;
    const res = await fetch(getEndpoint("FLOWERS_POST_URL"), {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
      cache: "no-store",
    });

    const text = await res.text();
    let data: unknown = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = text || null;
    }

    if (!res.ok) {
      const error = typeof data === "object" && data !== null && "error" in data
        ? (data as { error: unknown }).error
        : undefined;
      const upstreamMessage =
        typeof error === "object" && error !== null && "message" in error
          ? String((error as { message: unknown }).message)
          : typeof data === "object" && data !== null && "message" in data
            ? String((data as { message: unknown }).message)
            : undefined;
      const response = NextResponse.json(
        { error: upstreamMessage ?? `La API rechazó la creación del recuerdo (estado ${res.status}).` },
        { status: res.status >= 400 && res.status < 500 ? res.status : 502 },
      );
      if (res.status === 401) {
        response.cookies.set("flower_florist_token", "", {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "strict",
          path: "/",
          maxAge: 0,
        });
      }
      return response;
    }

    if (!isRecord(data) || typeof data.claimToken !== "string" || !data.claimToken.trim()) {
      return NextResponse.json(
        { error: "El backend no devolvió el token del recuerdo." },
        { status: 502 },
      );
    }

    const response: KeepsakeClaim = {
      claimToken: data.claimToken,
      ...(typeof data.claimExpiresAt === "string"
        ? { claimExpiresAt: data.claimExpiresAt }
        : {}),
      ...(typeof data.titleSnapshot === "string"
        ? { titleSnapshot: data.titleSnapshot }
        : {}),
    };
    return NextResponse.json(response, { status: 201 });
  } catch (err) {
    const status = err instanceof ConfigError ? 500 : 502;
    const error = err instanceof Error ? err.message : "No se pudo crear el recuerdo.";
    return NextResponse.json({ error }, { status });
  }
}
