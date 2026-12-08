"use client";

import { useCallback, useRef, useState } from "react";
import { createKeepsake } from "@/lib/api/client";
import type { CreateKeepsakePayload, KeepsakeClaim } from "@/types/flower";

type Status = "idle" | "loading" | "success" | "error";

export function useCreateKeepsake() {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<KeepsakeClaim | null>(null);
  const inFlight = useRef(false);

  const submit = useCallback(async (payload: CreateKeepsakePayload) => {
    if (inFlight.current) return false;
    inFlight.current = true;
    setStatus("loading");
    setError(null);
    setResult(null);
    try {
      setResult(await createKeepsake(payload));
      setStatus("success");
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo crear el recuerdo.");
      setStatus("error");
      return false;
    } finally {
      inFlight.current = false;
    }
  }, []);

  const reset = useCallback(() => {
    setStatus("idle");
    setError(null);
    setResult(null);
  }, []);

  return { status, error, result, submit, reset, isLoading: status === "loading" };
}
