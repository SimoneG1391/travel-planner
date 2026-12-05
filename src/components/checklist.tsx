"use client";

import { useOptimistic, useTransition } from "react";
import { Plus, Trash2 } from "lucide-react";
import { addChecklistItem, deleteChecklistItem, toggleChecklistItem } from "@/actions/items";
import type { ChecklistGroup } from "@/lib/constants";
import { checklistSchema } from "@/lib/schemas";
import { cn } from "@/lib/cn";
import { useActionForm } from "./forms/use-action-form";
import { Button, Input } from "./ui";

interface Item {
  id: string;
  text: string;
  done: boolean;
}

export function ChecklistList({
  tripId,
  group,
  items,
}: {
  tripId: string;
  group: ChecklistGroup;
  items: Item[];
}) {
  const [, startTransition] = useTransition();
  const [optimistic, setOptimistic] = useOptimistic(
    items,
    (state, change: { id: string; done?: boolean; removed?: boolean }) =>
      change.removed
        ? state.filter((i) => i.id !== change.id)
        : state.map((i) => (i.id === change.id ? { ...i, done: !!change.done } : i)),
  );

  const { form, onSubmit } = useActionForm({
    schema: checklistSchema,
    defaultValues: { text: "", group },
    action: (values) => addChecklistItem(tripId, values),
  });

  return (
    <div className="flex flex-col gap-3">
      <ul className="flex flex-col">
        {optimistic.map((item) => (
          <li
            key={item.id}
            className="group flex items-center gap-3 rounded-lg px-2 py-1.5 hover:bg-slate-50"
          >
            <input
              type="checkbox"
              checked={item.done}
              className="size-4 cursor-pointer accent-brand-600"
              onChange={(ev) => {
                const done = ev.target.checked;
                startTransition(async () => {
                  setOptimistic({ id: item.id, done });
                  await toggleChecklistItem(tripId, item.id, done);
                });
              }}
              aria-label={item.text}
            />
            <span className={cn("flex-1 text-sm", item.done && "text-slate-400 line-through")}>
              {item.text}
            </span>
            <button
              type="button"
              aria-label="Elimina"
              className="cursor-pointer text-slate-300 opacity-0 transition group-hover:opacity-100 hover:text-rose-500"
              onClick={() =>
                startTransition(async () => {
                  setOptimistic({ id: item.id, removed: true });
                  await deleteChecklistItem(tripId, item.id);
                })
              }
            >
              <Trash2 className="size-4" />
            </button>
          </li>
        ))}
      </ul>
      <form onSubmit={onSubmit} className="flex gap-2">
        <Input placeholder="Aggiungi voce…" {...form.register("text")} />
        <Button type="submit" size="icon" className="size-9 shrink-0" aria-label="Aggiungi">
          <Plus className="size-4" />
        </Button>
      </form>
    </div>
  );
}
