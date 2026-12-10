import { NextRequest, NextResponse } from "next/server";
import { ConfigError, getEndpoint } from "@/lib/config";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const adminToken = request.cookies.get("flower_admin_token")?.value;
  const token = adminToken ?? request.cookies.get("flower_florist_token")?.value;
  const tokenCookie = adminToken ? "flower_admin_token" : "flower_florist_token";
  if (!token) {
    return NextResponse.json({ error: "Tu sesión terminó. Inicia sesión nuevamente." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "El cuerpo de la solicitud no es JSON válido." }, { status: 400 });
  }

  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return NextResponse.json({ error: "El cuerpo de la solicitud debe ser un objeto JSON." }, { status: 400 });
  }

  try {
    const upstream = await fetch(getEndpoint("FLOWERS_ADMIN_FLOWERS_URL"), {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(body),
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
      const error = typeof data === "object" && data !== null && "error" in data
        ? data.error
        : undefined;
      const message = typeof error === "object" && error !== null && "message" in error
        ? String(error.message)
        : typeof error === "string"
          ? error
          : typeof data === "object" && data !== null && "message" in data
            ? String(data.message)
            : `No se pudo registrar la flor (estado ${upstream.status}).`;

      const response = NextResponse.json({ error: message }, {
        status: upstream.status >= 400 && upstream.status < 500 ? upstream.status : 502,
      });
      if (upstream.status === 401) {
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

    if (data === null) {
      return NextResponse.json(
        { error: "El backend devolvió una respuesta de creación inválida." },
        { status: 502 },
      );
    }
    return NextResponse.json(data, { status: upstream.status });
  } catch (error) {
    const message = error instanceof ConfigError
      ? error.message
      : "No se pudo conectar con el servicio de administración.";
    return NextResponse.json({ error: message }, { status: error instanceof ConfigError ? 500 : 502 });
  }
}
