import { NextRequest, NextResponse } from "next/server";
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

async function readJson(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

export async function POST(request: NextRequest) {
  const adminToken = request.cookies.get("flower_admin_token")?.value;
  const floristToken = request.cookies.get("flower_florist_token")?.value;
  const token = adminToken ?? floristToken;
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

  if (
    !isRecord(body) ||
    (body.scope !== "global" && body.scope !== "user") ||
    typeof body.title !== "string" ||
    !body.title.trim() ||
    body.title.trim().length > 120 ||
    typeof body.body !== "string" ||
    !body.body.trim() ||
    body.body.trim().length > 2000 ||
    (body.scope === "user" &&
      (typeof body.username !== "string" || !body.username.trim()))
  ) {
    return NextResponse.json({ error: "Completa un título, un mensaje y el usuario destinatario si el aviso es individual." }, { status: 400 });
  }

  const headers = {
    Accept: "application/json",
    Authorization: `Bearer ${token}`,
  };

  try {
    let recipientId: string | null = null;
    if (body.scope === "user") {
      const username = (body.username as string).trim();
      const lookup = await fetch(
        `${getEndpoint("FLOWERS_USER_LOOKUP_URL")}/${encodeURIComponent(username)}`,
        { headers, cache: "no-store" },
      );
      const user = await readJson(lookup);

      if (!lookup.ok) {
        const response = NextResponse.json(
          { error: responseMessage(user) ?? "No se encontró el usuario destinatario." },
          { status: lookup.status >= 400 && lookup.status < 500 ? lookup.status : 502 },
        );
        if (lookup.status === 401) {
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

      if (!isRecord(user) || typeof user.id !== "string" || !/^[0-9a-f]{24}$/i.test(user.id)) {
        return NextResponse.json({ error: "El backend devolvió un identificador de usuario inválido." }, { status: 502 });
      }
      recipientId = user.id;
    }

    const notificationsEndpoint = body.scope === "global"
      ? "FLOWERS_ADMIN_GLOBAL_PUSH_URL"
      : "FLOWERS_ADMIN_NOTIFICATIONS_URL";
    const upstream = await fetch(getEndpoint(notificationsEndpoint), {
      method: "POST",
      headers: { ...headers, "Content-Type": "application/json" },
      body: JSON.stringify({
        scope: body.scope,
        recipientId,
        type: "system_announcement",
        title: body.title.trim(),
        body: body.body.trim(),
        metadata: {},
      }),
      cache: "no-store",
    });
    const data = await readJson(upstream);

    if (!upstream.ok) {
      const response = NextResponse.json(
        { error: responseMessage(data) ?? `No se pudo enviar el aviso (estado ${upstream.status}).` },
        { status: upstream.status >= 400 && upstream.status < 500 ? upstream.status : 502 },
      );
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

    if (!isRecord(data)) {
      return NextResponse.json({ error: "El backend devolvió una respuesta de aviso inválida." }, { status: 502 });
    }
    return NextResponse.json(data, { status: upstream.status });
  } catch (error) {
    const message = error instanceof ConfigError
      ? error.message
      : "No se pudo conectar con el servicio de administración.";
    return NextResponse.json({ error: message }, { status: error instanceof ConfigError ? 500 : 502 });
  }
}
