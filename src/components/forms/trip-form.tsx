"use client";

import { useRouter } from "next/navigation";
import { createTrip, updateTrip } from "@/actions/trips";
import { CURRENCIES } from "@/lib/constants";
import { tripSchema, type TripInput } from "@/lib/schemas";
import { Field, Input, Select, Textarea } from "../ui";
import { FormFooter } from "./form-footer";
import { useActionForm } from "./use-action-form";

const empty: TripInput = {
  name: "",
  destination: "",
  startDate: "",
  endDate: "",
  budget: "",
  currency: "EUR",
  notes: "",
};

export function TripForm({ id, initial }: { id?: string; initial?: TripInput }) {
  const router = useRouter();
  const { form, onSubmit, serverError } = useActionForm({
    schema: tripSchema,
    defaultValues: initial ?? empty,
    action: async (values) => {
      if (id) return updateTrip(id, values);
      return createTrip(values);
    },
    onSuccess: (data) => {
      if (data && "id" in data) router.push(`/trips/${data.id}`);
    },
  });
  const { register, formState } = form;
  const e = formState.errors;

  return (
    <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
      <Field label="Nome del viaggio" error={e.name?.message}>
        <Input placeholder="Estate in Giappone" {...register("name")} />
      </Field>
      <Field label="Destinazione" error={e.destination?.message}>
        <Input placeholder="Tokyo, Kyoto, Osaka" {...register("destination")} />
      </Field>
      <Field label="Partenza" error={e.startDate?.message}>
        <Input type="date" {...register("startDate")} />
      </Field>
      <Field label="Ritorno" error={e.endDate?.message}>
        <Input type="date" {...register("endDate")} />
      </Field>
      <Field label="Budget (opzionale)" error={e.budget?.message}>
        <Input inputMode="decimal" placeholder="2500" {...register("budget")} />
      </Field>
      <Field label="Valuta" error={e.currency?.message}>
        <Select {...register("currency")}>
          {CURRENCIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </Select>
      </Field>
      <Field label="Note" error={e.notes?.message} className="sm:col-span-2">
        <Textarea placeholder="Idee, documenti da portare, contatti…" {...register("notes")} />
      </Field>
      <FormFooter
        submitting={formState.isSubmitting}
        serverError={serverError}
        label={id ? "Salva modifiche" : "Crea viaggio"}
      />
    </form>
  );
}
