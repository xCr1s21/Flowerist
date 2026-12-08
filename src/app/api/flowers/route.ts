import { NextResponse } from "next/server";
import { ConfigError, getEndpoint, upstreamHeaders } from "@/lib/config";
import { normalizeFlowers } from "@/lib/normalize";

export const dynamic = "force-dynamic";

/** Proxy del GET del catálogo hacia la API existente. */
export async function GET() {
  try {
    const res = await fetch(getEndpoint("FLOWERS_GET_URL"), {
      headers: upstreamHeaders(),
      cache: "no-store",
    });
    if (!res.ok) {
      return NextResponse.json(
        { error: `La API del catálogo respondió con estado ${res.status}.` },
        { status: 502 },
      );
    }
    const flowers = normalizeFlowers(await res.json());
    return NextResponse.json({ flowers });
  } catch (err) {
    const status = err instanceof ConfigError ? 500 : 502;
    const error = err instanceof Error ? err.message : "No se pudo obtener el catálogo.";
    return NextResponse.json({ error }, { status });
  }
}
