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
    const credentials = {
      identifier: body.identifier.trim(),
      password: body.password,
    };
    const adminResponse = await fetch(getEndpoint("FLOWERS_LOGIN_URL"), {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify(credentials),
      cache: "no-store",
    });

    const adminText = await adminResponse.text();
    let adminData: unknown;
    try {
      adminData = adminText ? JSON.parse(adminText) : null;
    } catch {
      adminData = null;
    }

    if (!adminResponse.ok && adminResponse.status !== 401) {
      return NextResponse.json(
        { error: responseMessage(adminData) ?? "No se pudo iniciar sesión." },
        { status: adminResponse.status >= 400 && adminResponse.status < 500 ? adminResponse.status : 502 },
      );
    }

    if (
      adminResponse.ok &&
      (!isRecord(adminData) || typeof adminData.token !== "string" || !adminData.token.trim() || !isRecord(adminData.user))
    ) {
      return NextResponse.json(
        { error: "El backend devolvió una respuesta de acceso inválida." },
        { status: 502 },
      );
    }

    if (
      adminResponse.ok &&
      isRecord(adminData) &&
      typeof adminData.token === "string" &&
      isRecord(adminData.user) &&
      adminData.user.role === "admin"
    ) {
      const response = NextResponse.json({ ok: true, role: "admin" });
      response.cookies.set("flower_admin_token", adminData.token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        path: "/",
        maxAge: 60 * 60,
      });
      response.cookies.set("flower_florist_admin_access", "", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        path: "/",
        maxAge: 0,
      });
      response.cookies.set("flower_florist_token", "", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        path: "/",
        maxAge: 0,
      });
      return response;
    }

    const floristResponse = await fetch(getEndpoint("FLOWERS_FLORIST_LOGIN_URL"), {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify({ name: credentials.identifier, password: credentials.password }),
      cache: "no-store",
    });
    const floristText = await floristResponse.text();
    let floristData: unknown;
    try {
      floristData = floristText ? JSON.parse(floristText) : null;
    } catch {
      floristData = null;
    }

    if (!floristResponse.ok) {
      return NextResponse.json(
        { error: responseMessage(floristData) ?? "Credenciales inválidas." },
        { status: floristResponse.status >= 400 && floristResponse.status < 500 ? floristResponse.status : 502 },
      );
    }

    if (
      !isRecord(floristData) ||
      typeof floristData.token !== "string" ||
      !floristData.token.trim() ||
      !isRecord(floristData.florist)
    ) {
      return NextResponse.json(
        { error: "El backend devolvió una respuesta de florería inválida." },
        { status: 502 },
      );
    }

    if (floristData.florist.permissions !== "high") {
      return NextResponse.json(
        { error: "Tu florería necesita permiso high para registrar flores. Solicita que un administrador actualice tu permiso." },
        { status: 403 },
      );
    }

    const response = NextResponse.json({ ok: true, role: "florist" });
    response.cookies.set("flower_florist_token", floristData.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    response.cookies.set("flower_florist_admin_access", "high", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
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
      : "No se pudo conectar con el servicio de acceso.";
    return NextResponse.json({ error: message }, { status: error instanceof ConfigError ? 500 : 502 });
  }
}
