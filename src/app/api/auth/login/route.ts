import { NextResponse } from "next/server";
import { ConfigError, getEndpoint } from "@/lib/config";

export const dynamic = "force-dynamic";

type JsonRecord = Record<string, unknown>;

function isRecord(value: unknown): value is JsonRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function responseMessage(value: unknown): string | undefined {
  if (!isRecord(value)) return undefined;
  const error = value.error;
  if (isRecord(error) && typeof error.message === "string") return error.message;
  if (typeof error === "string") return error;
  return typeof value.message === "string" ? value.message : undefined;
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "El cuerpo de la solicitud no es JSON válido." }, { status: 400 });
  }

  if (
    !isRecord(body) ||
    typeof body.identifier !== "string" ||
    !body.identifier.trim() ||
    typeof body.password !== "string" ||
    !body.password
  ) {
    return NextResponse.json(
      { error: "Ingresa tu usuario o correo y tu contraseña." },
      { status: 400 },
    );
  }

  try {
    const upstream = await fetch(getEndpoint("FLOWERS_LOGIN_URL"), {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify({
        identifier: body.identifier.trim(),
        password: body.password,
      }),
      cache: "no-store",
    });

    const text = await upstream.text();
    let data: unknown;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = null;
    }

    if (!upstream.ok) {
      return NextResponse.json(
        { error: responseMessage(data) ?? "No se pudo iniciar sesión." },
        { status: upstream.status >= 400 && upstream.status < 500 ? upstream.status : 502 },
      );
    }

    if (!isRecord(data) || typeof data.token !== "string" || !data.token.trim() || !isRecord(data.user)) {
      return NextResponse.json(
        { error: "El backend devolvió una respuesta de acceso inválida." },
        { status: 502 },
      );
    }

    if (data.user.role !== "admin") {
      return NextResponse.json(
        { error: "Esta cuenta no tiene permisos de administrador." },
        { status: 403 },
      );
    }

    const response = NextResponse.json({ ok: true });
    response.cookies.set("flower_admin_token", data.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: 60 * 60,
    });
    return response;
  } catch (error) {
    const message = error instanceof ConfigError
      ? error.message
      : "No se pudo conectar con el servicio de acceso.";
    return NextResponse.json({ error: message }, { status: error instanceof ConfigError ? 500 : 502 });
  }
}
