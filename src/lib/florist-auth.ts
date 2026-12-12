import { NextResponse } from "next/server";
import { ConfigError, getEndpoint } from "@/lib/config";

type AuthAction = "login" | "register";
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

export async function handleFloristAuth(request: Request, action: AuthAction) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "El cuerpo de la solicitud no es JSON válido." }, { status: 400 });
  }

  if (
    !isRecord(body) ||
    typeof body.name !== "string" ||
    !body.name.trim() ||
    typeof body.password !== "string" ||
    !body.password ||
    (action === "register" &&
      (body.name.trim().length < 3 ||
        body.name.trim().length > 25 ||
        body.password.length < 8 ||
        body.password.length > 72))
  ) {
    return NextResponse.json(
      {
        error: action === "register"
          ? "El nombre debe tener entre 3 y 25 caracteres y la contraseña entre 8 y 72."
          : "Ingresa el nombre de la florería y tu contraseña.",
      },
      { status: 400 },
    );
  }

  try {
    const endpointName =
      action === "login" ? "FLOWERS_FLORIST_LOGIN_URL" : "FLOWERS_FLORIST_REGISTER_URL";
    const upstream = await fetch(getEndpoint(endpointName), {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify({ name: body.name.trim(), password: body.password }),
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
        { error: responseMessage(data) ?? `No se pudo ${action === "login" ? "iniciar sesión" : "crear la cuenta"}.` },
        { status: upstream.status >= 400 && upstream.status < 500 ? upstream.status : 502 },
      );
    }

    if (!isRecord(data) || typeof data.token !== "string" || !data.token.trim() || !isRecord(data.florist)) {
      return NextResponse.json(
        { error: "El backend devolvió una respuesta de florería inválida." },
        { status: 502 },
      );
    }

    const response = NextResponse.json({
      ok: true,
      florist: { name: typeof data.florist.name === "string" ? data.florist.name : body.name.trim() },
    });
    response.cookies.set("flower_florist_token", data.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    const permissions = data.florist.permissions;
    response.cookies.set(
      "flower_florist_admin_access",
      typeof permissions === "string" ? permissions : "",
      {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: typeof permissions === "string" ? 60 * 60 * 24 * 7 : 0,
      },
    );
    response.cookies.set("flower_admin_token", "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: 0,
    });
    return response;
  } catch (error) {
    const message = error instanceof ConfigError
      ? error.message
      : "No se pudo conectar con el servicio de florerías.";
    return NextResponse.json({ error: message }, { status: error instanceof ConfigError ? 500 : 502 });
  }
}
