"use client";

import { createContext, useContext, useState, useTransition, type ReactNode } from "react";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import { Button, Card } from "./ui";
import { cn } from "@/lib/cn";

// Un form dentro <Editable> o <AddPanel> chiama useCloseForm() per chiudersi dopo il salvataggio.
const CloseContext = createContext<(() => void) | undefined>(undefined);
export const useCloseForm = () => useContext(CloseContext);

/** Riga di lista con modifica in linea ed eliminazione. */
export function Editable({
  view,
  form,
  onDelete,
  confirmText = "Eliminare questo elemento?",
  className,
  actions,
}: {
  view: ReactNode;
  /** Azioni alternative (es. link) mostrate al posto di modifica/elimina. */
  actions?: ReactNode;
  form?: ReactNode;
  onDelete?: () => Promise<void>;
  confirmText?: string;
  className?: string;
}) {
  const [editing, setEditing] = useState(false);
  const [pending, startTransition] = useTransition();

  if (editing && form) {
    return (
      <div className="rounded-xl bg-slate-50 p-4 ring-1 ring-slate-200">
        <CloseContext.Provider value={() => setEditing(false)}>{form}</CloseContext.Provider>
        <div className="mt-2 flex justify-end">
          <Button variant="ghost" size="sm" onClick={() => setEditing(false)}>
            Annulla
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("group flex items-start gap-3", pending && "opacity-40", className)}>
      <div className="min-w-0 flex-1">{view}</div>
      <div className="flex shrink-0 gap-0.5 opacity-60 transition group-hover:opacity-100">
        {actions}
        {form && (
          <Button
            variant="ghost"
            size="icon"
            aria-label="Modifica"
            onClick={() => setEditing(true)}
          >
            <Pencil className="size-4" />
          </Button>
        )}
        {onDelete && (
          <Button
            variant="danger"
            size="icon"
            aria-label="Elimina"
            disabled={pending}
            onClick={() => {
              if (confirm(confirmText)) startTransition(() => onDelete());
            }}
          >
            <Trash2 className="size-4" />
          </Button>
        )}
      </div>
    </div>
  );
}

/** Pulsante "Aggiungi …" che apre un form in una card. */
export function AddPanel({
  label,
  children,
  defaultOpen = false,
}: {
  label: string;
  children: ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);

  if (!open) {
    return (
      <Button className="self-start" onClick={() => setOpen(true)}>
        <Plus className="size-4" /> {label}
      </Button>
    );
  }

  return (
    <Card className="relative">
      <Button
        variant="ghost"
        size="icon"
        aria-label="Chiudi"
        className="absolute top-3 right-3"
        onClick={() => setOpen(false)}
      >
        <X className="size-4" />
      </Button>
      <h3 className="mb-4 font-semibold text-slate-900">{label}</h3>
      <CloseContext.Provider value={() => setOpen(false)}>{children}</CloseContext.Provider>
    </Card>
  );
}
