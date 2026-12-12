import type { Flower, FlowerId } from "@/types/flower";

/**
 * AJUSTAR AQUÍ si la API usa otros nombres de campo.
 * Se toma el primer campo que exista de cada lista.
 */
const ID_KEYS = ["id", "_id", "flowerId", "uuid", "slug"];
const NAME_KEYS = ["name", "title", "nombre"];
const IMAGE_KEYS = ["image", "imageUrl", "image_url", "img", "photo", "picture", "thumbnail", "url"];
const SPRITE_KEYS = ["spriteUrl"];
const DESCRIPTION_KEYS = ["description", "descripcion", "summary", "details"];
const LIST_KEYS = ["flowers", "data", "items", "results", "catalog"];

type Raw = Record<string, unknown>;

const isRecord = (v: unknown): v is Raw => typeof v === "object" && v !== null && !Array.isArray(v);

function pick(obj: Raw, keys: string[]): { key: string; value: unknown } | undefined {
  for (const key of keys) {
    const value = obj[key];
    if (value !== undefined && value !== null && value !== "") return { key, value };
  }
  return undefined;
}

function extractList(payload: unknown): unknown[] {
  if (Array.isArray(payload)) return payload;
  if (isRecord(payload)) {
    for (const key of LIST_KEYS) {
      if (Array.isArray(payload[key])) return payload[key] as unknown[];
    }
    const firstArray = Object.values(payload).find(Array.isArray);
    if (firstArray) return firstArray as unknown[];
  }
  throw new Error("La respuesta del catálogo no contiene una lista de flores.");
}

function toImageUrl(value: unknown): string | undefined {
  if (typeof value === "string") return value;
  if (isRecord(value) && typeof value.url === "string") return value.url;
  return undefined;
}

function normalizeFlower(raw: unknown): Flower | null {
  if (!isRecord(raw)) return null;

  const idMatch = pick(raw, ID_KEYS);
  if (!idMatch || (typeof idMatch.value !== "string" && typeof idMatch.value !== "number")) return null;

  const nameMatch = pick(raw, NAME_KEYS);
  const imageMatch = pick(raw, IMAGE_KEYS);
  const spriteMatch = pick(raw, SPRITE_KEYS);
  const descMatch = pick(raw, DESCRIPTION_KEYS);

  const used = new Set([idMatch.key, nameMatch?.key, imageMatch?.key, spriteMatch?.key, descMatch?.key]);
  const attributes: Record<string, string> = {};
  for (const [key, value] of Object.entries(raw)) {
    if (used.has(key)) continue;
    if (["string", "number", "boolean"].includes(typeof value) && String(value) !== "") {
      attributes[key] = String(value);
    }
    if (Object.keys(attributes).length >= 6) break;
  }

  return {
    id: idMatch.value as FlowerId,
    name: nameMatch ? String(nameMatch.value) : `Flor ${idMatch.value}`,
    imageUrl: imageMatch ? toImageUrl(imageMatch.value) : undefined,
    spriteUrl: spriteMatch ? toImageUrl(spriteMatch.value) : undefined,
    description: descMatch ? String(descMatch.value) : undefined,
    attributes,
  };
}

export function normalizeFlowers(payload: unknown): Flower[] {
  const list = extractList(payload);
  const flowers = list.map(normalizeFlower).filter((f): f is Flower => f !== null);
  if (list.length > 0 && flowers.length === 0) {
    throw new Error("No se encontró un campo de identificador (id) en las flores de la API.");
  }
  return flowers;
}
