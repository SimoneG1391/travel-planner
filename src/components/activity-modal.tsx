"use client";

import { useRef, useState, useTransition, type ReactNode } from "react";
import { ImagePlus, Trash2, X } from "lucide-react";
import { removeActivityImage, setActivityImage } from "@/actions/items";
import { Button } from "./ui";

/**
 * Riga cliccabile che apre una modale (<dialog> nativo) con la vista completa dell'attività.
 * Il contenuto è renderizzato dal server: dopo un upload la pagina si aggiorna e la modale resta aperta.
 */
export function ActivityModal({ trigger, children }: { trigger: ReactNode; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const open = () => ref.current?.showModal();

  return (
    <>
      <div
        role="button"
        tabIndex={0}
        onClick={open}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            open();
          }
        }}
        className="-m-1.5 cursor-pointer rounded-lg p-1.5 transition hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:outline-none"
      >
        {trigger}
      </div>
      <dialog
        ref={ref}
        // Click sullo sfondo (fuori dal contenuto) = chiudi.
        onClick={(e) => e.target === ref.current && ref.current.close()}
        className="m-auto w-[min(40rem,calc(100%-2rem))] overflow-hidden rounded-2xl bg-white p-0 shadow-2xl backdrop:bg-slate-900/50 backdrop:backdrop-blur-sm"
      >
        <div className="relative max-h-[85vh] overflow-y-auto">
          <Button
            variant="secondary"
            size="icon"
            aria-label="Chiudi"
            className="absolute top-3 right-3 z-10 rounded-full"
            onClick={() => ref.current?.close()}
          >
            <X className="size-4" />
          </Button>
          {children}
        </div>
      </dialog>
    </>
  );
}

/** Riduce l'immagine a max 1600px in JPEG prima dell'invio (foto da telefono = pochi MB in meno). */
async function shrink(file: File): Promise<File> {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.85));
    return blob ? new File([blob], "image.jpg", { type: "image/jpeg" }) : file;
  } catch {
    return file; // formato non decodificabile dal browser: lo invio così com'è
  }
}

export function ActivityImageControls({
  tripId,
  activityId,
  hasImage,
}: {
  tripId: string;
  activityId: string;
  hasImage: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function upload(file: File) {
    setError(null);
    startTransition(async () => {
      const data = new FormData();
      data.set("image", await shrink(file));
      const result = await setActivityImage(tripId, activityId, data);
      if (!result.ok) setError(result.error);
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <input
        ref={input}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) upload(file);
          e.target.value = "";
        }}
      />
      <Button
        variant="secondary"
        size="sm"
        disabled={pending}
        onClick={() => input.current?.click()}
      >
        <ImagePlus className="size-4" />
        {pending ? "Caricamento…" : hasImage ? "Cambia immagine" : "Aggiungi immagine"}
      </Button>
      {hasImage && (
        <Button
          variant="danger"
          size="sm"
          disabled={pending}
          onClick={() => startTransition(() => removeActivityImage(tripId, activityId))}
        >
          <Trash2 className="size-4" /> Rimuovi
        </Button>
      )}
      {error && <span className="text-sm text-rose-600">{error}</span>}
    </div>
  );
}
