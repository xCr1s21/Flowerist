"use client";

import { useState } from "react";
import { useFlowers } from "@/hooks/useFlowers";
import type { Flower } from "@/types/flower";
import { FlowerCatalog } from "./FlowerCatalog";
import { CreateKeepsakeForm } from "./CreateKeepsakeForm";

/** Contenedor: conecta catálogo (hook) + selección + formulario. */
export function FlowerSender() {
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
        <CreateKeepsakeForm flower={selected} />
      </aside>
    </div>
  );
}
