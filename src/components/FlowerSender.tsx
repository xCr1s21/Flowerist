"use client";

import { useState } from "react";
import { useFlowers } from "@/hooks/useFlowers";
import type { Flower } from "@/types/flower";
import { FlowerCatalog } from "./FlowerCatalog";
import { CreateKeepsakeForm } from "./CreateKeepsakeForm";

/** Contenedor: conecta catálogo (hook) + selección + formulario. */
export function FlowerSender({ authenticated }: { authenticated: boolean }) {
  const { flowers, loading, error, reload } = useFlowers();
  const [selected, setSelected] = useState<Flower | null>(null);

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
      <section aria-labelledby="catalog-title">
        <h2 id="catalog-title" className="mb-5 font-display text-2xl font-semibold">
          Catálogo
        </h2>
        <FlowerCatalog
          flowers={flowers}
          loading={loading}
          error={error}
          selectedId={selected?.id ?? null}
          onSelect={setSelected}
          onRetry={reload}
        />
      </section>

      <aside className="lg:sticky lg:top-6">
        {authenticated ? (
          <CreateKeepsakeForm flower={selected} />
        ) : (
          <section className="rounded-2xl bg-surface p-5 ring-1 ring-line sm:p-6">
            <h2 className="font-display text-xl font-semibold">Crear un obsequio</h2>
            <p className="mt-2 text-sm text-muted">
              Inicia sesión con tu cuenta de florería para crear un obsequio y generar su código QR.
            </p>
            <a
              href="/florist/login"
              className="mt-4 flex w-full justify-center rounded-lg bg-berry px-4 py-3 font-semibold text-white transition-colors hover:bg-berry/90"
            >
              Iniciar sesión
            </a>
          </section>
        )}
      </aside>
    </div>
  );
}
