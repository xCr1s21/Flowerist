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
    <div className="grid min-h-[calc(100vh-54px)] grid-cols-1 md:grid-cols-[minmax(0,1fr)_310px]">
      <section aria-labelledby="catalog-title" className="border-r-0 px-5 py-5 md:border-r-2 md:border-[#30281f] md:px-8">
        <h1 id="catalog-title" className="mb-1 text-[20px] font-black uppercase">
          CREAR QR
        </h1>
        <p className="mb-4 text-[9px] text-[#6b6256]">Elige una flor del catálogo y completa los datos del QR</p>
        <p className="mb-2 text-[9px] font-bold">1. ELIGE UNA FLOR</p>
        <FlowerCatalog
          flowers={flowers}
          loading={loading}
          error={error}
          selectedId={selected?.id ?? null}
          onSelect={setSelected}
          onRetry={reload}
        />
      </section>

      <aside className="px-5 py-5 lg:px-8">
        {authenticated ? (
          <CreateKeepsakeForm flower={selected} />
        ) : (
          <section className="border-2 border-[#30281f] bg-[#fffaf0] p-4">
            <h2 className="text-[9px] font-black uppercase">2. DATOS DEL QR</h2>
            <p className="mt-3 text-[8px] text-muted">
              Inicia sesión con tu cuenta de florería para crear un obsequio y generar su código QR.
            </p>
            <a
              href="/florist/login"
              className="mt-4 flex h-9 w-full items-center justify-center bg-[#4f9e50] text-[8px] font-black text-white"
            >
              INICIAR SESIÓN
            </a>
          </section>
        )}
      </aside>
    </div>
  );
}
