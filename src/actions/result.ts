import type { z } from "zod";

/** Risultato di una server action: niente eccezioni verso il client, solo un messaggio. */
export type ActionResult<T = null> = { ok: true; data: T } | { ok: false; error: string };

export function invalid(error: z.ZodError): { ok: false; error: string } {
  return { ok: false, error: error.issues[0]?.message ?? "Dati non validi" };
}

export function ok<T>(data: T): { ok: true; data: T } {
  return { ok: true, data };
}
