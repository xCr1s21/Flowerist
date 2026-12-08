"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import type { KeepsakeClaim } from "@/types/flower";
import { Alert } from "./Alert";
import { Spinner } from "./Spinner";

export function KeepsakeQr({ keepsake }: { keepsake: KeepsakeClaim }) {
  const [image, setImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setImage(null);
    setError(null);

    QRCode.toDataURL(keepsake.claimToken, {
      errorCorrectionLevel: "H",
      margin: 2,
      width: 256,
    })
      .then((dataUrl) => {
        if (active) setImage(dataUrl);
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(cause instanceof Error ? cause.message : "No se pudo generar el código QR.");
        }
      });

    return () => {
      active = false;
    };
  }, [keepsake.claimToken]);

  return (
    <section className="mt-4 rounded-2xl bg-surface p-5 text-center ring-1 ring-line sm:p-6" aria-labelledby="keepsake-qr-title">
      <h3 id="keepsake-qr-title" className="font-display text-xl font-semibold">
        {keepsake.titleSnapshot ? `Recuerdo: ${keepsake.titleSnapshot}` : "Tu recuerdo está listo"}
      </h3>
      <p className="mt-2 text-sm text-muted">
        Comparte este código para que puedan reclamar el recuerdo.
      </p>

      <div className="mx-auto my-5 flex min-h-64 w-64 items-center justify-center rounded-xl bg-white p-2">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt="Código QR con el token para reclamar el recuerdo" width={256} height={256} />
        ) : error ? (
          <Alert variant="error" title="No se pudo generar el QR">{error}</Alert>
        ) : (
          <Spinner />
        )}
      </div>

      <p className="text-sm font-medium">Token del recuerdo</p>
      <code className="mt-1 block break-all rounded-lg bg-berry-soft p-3 text-sm text-berry">
        {keepsake.claimToken}
      </code>
      {keepsake.claimExpiresAt && (
        <p className="mt-3 text-xs text-muted">
          Válido hasta {new Date(keepsake.claimExpiresAt).toLocaleString("es", { timeZone: "UTC" })} UTC
        </p>
      )}
    </section>
  );
}
