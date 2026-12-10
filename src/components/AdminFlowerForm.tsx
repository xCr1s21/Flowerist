"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Alert } from "./Alert";
import { Spinner } from "./Spinner";

const inputClass =
  "mt-1 w-full rounded-lg border border-line bg-surface px-3 py-2 text-ink placeholder:text-muted/60 disabled:opacity-60";

type ImageResizeMode = "cover" | "contain" | "stretch" | "center" | "repeat";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function AdminFlowerForm({ isFloristSession = false }: { isFloristSession?: boolean }) {
  const router = useRouter();
  const [slug, setSlug] = useState("");
  const [name, setName] = useState("");
  const [accentColor, setAccentColor] = useState("#F4B99A");
  const [imageUrl, setImageUrl] = useState("");
  const [spriteUrl, setSpriteUrl] = useState("");
  const [assetVersion, setAssetVersion] = useState("1");
  const [imageResizeMode, setImageResizeMode] = useState<ImageResizeMode>("contain");
  const [active, setActive] = useState(true);
  const [error, setError] = useState("");
  const [createdFlower, setCreatedFlower] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [uploading, setUploading] = useState<"image" | "sprite" | null>(null);
  const [imageFileName, setImageFileName] = useState("");
  const [spriteFileName, setSpriteFileName] = useState("");

  async function uploadImage(file: File, kind: "image" | "sprite") {
    setError("");
    setCreatedFlower("");
    if (kind === "image") {
      setImageUrl("");
      setImageFileName("");
    } else {
      setSpriteUrl("");
      setSpriteFileName("");
    }
    setUploading(kind);
    try {
      const formData = new FormData();
      formData.set("file", file);
      const response = await fetch("/api/admin/flowers/upload", {
        method: "POST",
        body: formData,
      });
      const data: unknown = await response.json();

      if (!response.ok) {
        if (response.status === 401) {
          router.replace(isFloristSession ? "/florist/login" : "/login");
          return;
        }
        const message = isRecord(data) && typeof data.error === "string"
          ? data.error
          : "No se pudo subir la imagen.";
        setError(message);
        return;
      }

      if (!isRecord(data) || typeof data.url !== "string") {
        setError("Cloudinary no devolvió una URL válida.");
        return;
      }

      if (kind === "image") {
        setImageUrl(data.url);
        setImageFileName(file.name);
      } else {
        setSpriteUrl(data.url);
        setSpriteFileName(file.name);
      }
    } catch {
      setError("No se pudo conectar con Cloudinary. Inténtalo nuevamente.");
    } finally {
      setUploading(null);
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isLoading || uploading) return;

    setError("");
    setCreatedFlower("");
    setIsLoading(true);
    try {
      const response = await fetch("/api/admin/flowers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug,
          name,
          accentColor,
          imageUrl,
          spriteUrl,
          assetVersion: Number(assetVersion),
          imageResizeMode,
          active,
        }),
      });

      const data: unknown = await response.json();
      if (!response.ok) {
        if (response.status === 401) {
          router.replace(isFloristSession ? "/florist/login" : "/login");
          return;
        }
        const message =
          isRecord(data) && typeof data.error === "string"
            ? data.error
            : "No se pudo registrar la flor.";
        setError(message);
        return;
      }

      const message = isRecord(data) && typeof data.name === "string"
        ? `Se registró ${data.name}.`
        : "La flor se registró correctamente.";
      setCreatedFlower(message);
      setSlug("");
      setName("");
      setImageUrl("");
      setSpriteUrl("");
    } catch {
      setError("No se pudo conectar con el servicio de administración. Inténtalo nuevamente.");
    } finally {
      setIsLoading(false);
    }
  }

  async function handleLogout() {
    try {
      const response = await fetch(
        isFloristSession ? "/api/auth/florist/logout" : "/api/auth/logout",
        { method: "POST" },
      );
      if (!response.ok) {
        setError("No se pudo cerrar la sesión. Inténtalo nuevamente.");
        return;
      }
      router.replace(isFloristSession ? "/" : "/login");
    } catch {
      setError("No se pudo cerrar la sesión. Inténtalo nuevamente.");
    }
  }

  return (
    <>
      <div className="mb-8 flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-leaf">
            {isFloristSession ? "Florería · rango high" : "Administración"}
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight">Registrar una flor</h1>
          <p className="mt-2 text-muted">Completa los datos de la flor para agregarla al catálogo.</p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          disabled={isLoading || uploading !== null}
          className="shrink-0 rounded-lg border border-line px-3 py-2 text-sm font-medium hover:bg-surface"
        >
          Cerrar sesión
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl bg-surface p-5 ring-1 ring-line sm:p-7">
        <label className="block text-sm font-medium" htmlFor="name">
          Nombre
          <input
            id="name"
            name="name"
            type="text"
            minLength={2}
            maxLength={50}
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
            className={inputClass}
            disabled={isLoading}
          />
        </label>

        <label className="block text-sm font-medium" htmlFor="slug">
          Slug
          <input
            id="slug"
            name="slug"
            type="text"
            maxLength={50}
            pattern="[a-zA-Z0-9]+(-[a-zA-Z0-9]+)*"
            placeholder="rosa-roja"
            required
            value={slug}
            onChange={(event) => setSlug(event.target.value)}
            className={inputClass}
            disabled={isLoading}
          />
          <span className="mt-1 block text-xs text-muted">Solo letras, números y guiones entre palabras.</span>
        </label>

        <label className="block text-sm font-medium" htmlFor="accentColor">
          Color de acento
          <input
            id="accentColor"
            name="accentColor"
            type="color"
            required
            value={accentColor}
            onChange={(event) => setAccentColor(event.target.value)}
            className="mt-2 block h-11 w-20 cursor-pointer rounded-lg border border-line bg-surface p-1"
            disabled={isLoading}
          />
        </label>

        <div>
          <label htmlFor="imageFile" className="block text-sm font-medium">Imagen de la flor</label>
          <label
            htmlFor="imageFile"
            className="relative mt-2 flex min-h-32 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-line bg-paper/60 px-5 py-6 text-center transition-colors hover:border-berry hover:bg-berry-soft/40 has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-60"
          >
            <input
              id="imageFile"
              name="imageFile"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) void uploadImage(file, "image");
                event.target.value = "";
              }}
              className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
              disabled={isLoading || uploading !== null}
            />
            <span className="font-semibold text-berry">
              {uploading === "image" ? "Subiendo imagen…" : imageFileName || "Elegir archivo de imagen"}
            </span>
            <span className="mt-1 text-sm text-muted">Haz clic aquí · JPG, PNG, WebP o GIF · máximo 10 MB</span>
            {uploading === "image" && <span className="mt-2"><Spinner /></span>}
          </label>
        </div>

        <label className="block text-sm font-medium" htmlFor="imageUrl">
          URL de imagen en Cloudinary
          <input
            id="imageUrl"
            name="imageUrl"
            type="url"
            placeholder="Se completa al subir la imagen"
            required
            value={imageUrl}
            onChange={(event) => setImageUrl(event.target.value)}
            className={inputClass}
            disabled={isLoading || uploading !== null}
            readOnly
          />
        </label>

        <div>
          <label htmlFor="spriteFile" className="block text-sm font-medium">Sprite de la flor</label>
          <label
            htmlFor="spriteFile"
            className="relative mt-2 flex min-h-32 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-line bg-paper/60 px-5 py-6 text-center transition-colors hover:border-berry hover:bg-berry-soft/40 has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-60"
          >
            <input
              id="spriteFile"
              name="spriteFile"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) void uploadImage(file, "sprite");
                event.target.value = "";
              }}
              className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
              disabled={isLoading || uploading !== null}
            />
            <span className="font-semibold text-berry">
              {uploading === "sprite" ? "Subiendo sprite…" : spriteFileName || "Elegir archivo de sprite"}
            </span>
            <span className="mt-1 text-sm text-muted">Haz clic aquí · JPG, PNG, WebP o GIF · máximo 10 MB</span>
            {uploading === "sprite" && <span className="mt-2"><Spinner /></span>}
          </label>
        </div>

        <label className="block text-sm font-medium" htmlFor="spriteUrl">
          URL del sprite en Cloudinary
          <input
            id="spriteUrl"
            name="spriteUrl"
            type="url"
            placeholder="Se completa al subir el sprite"
            required
            value={spriteUrl}
            onChange={(event) => setSpriteUrl(event.target.value)}
            className={inputClass}
            disabled={isLoading || uploading !== null}
            readOnly
          />
        </label>

        <div className="grid gap-5 sm:grid-cols-2">
          <label className="block text-sm font-medium" htmlFor="assetVersion">
            Versión de recursos
            <input
              id="assetVersion"
              name="assetVersion"
              type="number"
              min={1}
              step={1}
              required
              value={assetVersion}
              onChange={(event) => setAssetVersion(event.target.value)}
              className={inputClass}
              disabled={isLoading}
            />
          </label>

          <label className="block text-sm font-medium" htmlFor="imageResizeMode">
            Ajuste de imagen
            <select
              id="imageResizeMode"
              name="imageResizeMode"
              value={imageResizeMode}
              onChange={(event) => setImageResizeMode(event.target.value as ImageResizeMode)}
              className={inputClass}
              disabled={isLoading}
            >
              <option value="contain">Contain</option>
              <option value="cover">Cover</option>
              <option value="stretch">Stretch</option>
              <option value="center">Center</option>
              <option value="repeat">Repeat</option>
            </select>
          </label>
        </div>

        <label className="flex items-center gap-3 text-sm font-medium">
          <input
            type="checkbox"
            name="active"
            checked={active}
            onChange={(event) => setActive(event.target.checked)}
            className="size-4 accent-berry"
            disabled={isLoading}
          />
          Flor activa en el catálogo
        </label>

        <button
          type="submit"
          disabled={isLoading || uploading !== null}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-berry px-4 py-3 font-semibold text-white transition-colors hover:bg-berry/90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLoading ? <><Spinner /> Registrando…</> : uploading ? "Subiendo archivo…" : "Registrar flor"}
        </button>
      </form>

      {createdFlower && (
        <div className="mt-5">
          <Alert variant="success" title="Registro completado">{createdFlower}</Alert>
        </div>
      )}
      {error && (
        <div className="mt-5">
          <Alert variant="error" title="No se pudo registrar la flor">{error}</Alert>
        </div>
      )}
    </>
  );
}
