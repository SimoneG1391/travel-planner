"use client";

import { useRef, useState, useTransition, type ReactNode } from "react";
import { ImagePlus, Link2, Maximize2, Minimize2, Trash2, X } from "lucide-react";
import { removeActivityImage, setActivityImage, setActivityImageUrl } from "@/actions/items";
import { cn } from "@/lib/cn";
import { Button, Input } from "./ui";

/**
 * Riga cliccabile che apre una modale (<dialog> nativo) con la vista completa dell'attività.
 * Il contenuto è renderizzato dal server: dopo un upload la pagina si aggiorna e la modale resta aperta.
 */
export function ActivityModal({ trigger, children }: { trigger: ReactNode; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [expanded, setExpanded] = useState(false);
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
        // Il contenuto legge lo stato con le varianti group-data-expanded/modal:…
        data-expanded={expanded || undefined}
        // Click sullo sfondo (fuori dal contenuto) = chiudi.
        onClick={(e) => e.target === ref.current && ref.current.close()}
        className={cn(
          "group/modal m-auto overflow-hidden rounded-2xl bg-white p-0 shadow-2xl transition-[width,height] backdrop:bg-slate-900/50 backdrop:backdrop-blur-sm",
          expanded ? "h-[94vh] w-[96vw] max-w-none" : "w-[min(40rem,calc(100%-2rem))]",
        )}
      >
        <div className={cn("relative overflow-y-auto", expanded ? "h-full" : "max-h-[85vh]")}>
          <div className="absolute top-3 right-3 z-10 flex gap-2">
            <Button
              variant="secondary"
              size="icon"
              aria-label={expanded ? "Riduci" : "Ingrandisci"}
              title={expanded ? "Riduci" : "Ingrandisci"}
              className="rounded-full"
              onClick={() => setExpanded((v) => !v)}
            >
              {expanded ? <Minimize2 className="size-4" /> : <Maximize2 className="size-4" />}
            </Button>
            <Button
              variant="secondary"
              size="icon"
              aria-label="Chiudi"
              className="rounded-full"
              onClick={() => ref.current?.close()}
            >
              <X className="size-4" />
            </Button>
          </div>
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
  const [linkMode, setLinkMode] = useState(false);
  const [link, setLink] = useState("");

  function applyLink() {
    setError(null);
    startTransition(async () => {
      const result = await setActivityImageUrl(tripId, activityId, link);
      if (!result.ok) return setError(result.error);
      setLink("");
      setLinkMode(false);
    });
  }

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
    <div className="flex flex-col gap-3">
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
          {pending ? "Caricamento…" : hasImage ? "Cambia immagine" : "Carica immagine"}
        </Button>
        <Button
          variant={linkMode ? "ghost" : "secondary"}
          size="sm"
          disabled={pending}
          onClick={() => setLinkMode((v) => !v)}
        >
          <Link2 className="size-4" /> Da link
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
      </div>
      {linkMode && (
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            applyLink();
          }}
        >
          <Input
            type="url"
            autoFocus
            placeholder="https://…/foto.jpg"
            value={link}
            onChange={(e) => setLink(e.target.value)}
          />
          <Button type="submit" size="sm" disabled={pending || !link.trim()}>
            Usa
          </Button>
        </form>
      )}
      {error && <span className="text-sm text-rose-600">{error}</span>}
    </div>
  );
}
