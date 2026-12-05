"use client";

import { saveExpense } from "@/actions/items";
import { CATEGORY_LABELS, EXPENSE_CATEGORIES } from "@/lib/constants";
import { expenseSchema, type ExpenseInput } from "@/lib/schemas";
import { Field, Input, Select } from "../ui";
import { FormFooter } from "./form-footer";
import { useActionForm } from "./use-action-form";

export function ExpenseForm({
  tripId,
  id,
  initial,
  defaultDate,
  currency,
}: {
  tripId: string;
  id?: string;
  initial?: ExpenseInput;
  defaultDate: string;
  currency: string;
}) {
  const { form, onSubmit, serverError } = useActionForm({
    schema: expenseSchema,
    defaultValues:
      initial ??
      ({
        date: defaultDate,
        description: "",
        amount: "",
        category: "cibo",
      } satisfies ExpenseInput),
    action: (values) => saveExpense(tripId, id ?? null, values),
  });
  const { register, formState } = form;
  const e = formState.errors;

  return (
    <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-4">
      <Field label="Descrizione" error={e.description?.message} className="sm:col-span-2">
        <Input placeholder="Cena al ristorante" {...register("description")} />
      </Field>
      <Field label={`Importo (${currency})`} error={e.amount?.message}>
        <Input inputMode="decimal" placeholder="45,50" {...register("amount")} />
      </Field>
      <Field label="Categoria" error={e.category?.message}>
        <Select {...register("category")}>
          {EXPENSE_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {CATEGORY_LABELS[c]}
            </option>
          ))}
        </Select>
      </Field>
      <Field label="Data" error={e.date?.message}>
        <Input type="date" {...register("date")} />
      </Field>
      <FormFooter submitting={formState.isSubmitting} serverError={serverError} />
    </form>
  );
}
