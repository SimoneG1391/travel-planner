"use client";

import { saveActivity } from "@/actions/items";
import { activitySchema, type ActivityInput } from "@/lib/schemas";
import { Field, Input, Textarea } from "../ui";
import { FormFooter } from "./form-footer";
import { useActionForm } from "./use-action-form";

export function ActivityForm({
  tripId,
  id,
  initial,
  minDate,
  maxDate,
}: {
  tripId: string;
  id?: string;
  initial?: ActivityInput;
  minDate: string;
  maxDate: string;
}) {
  const { form, onSubmit, serverError } = useActionForm({
    schema: activitySchema,
    defaultValues:
      initial ??
      ({ date: minDate, time: "", title: "", location: "", notes: "" } satisfies ActivityInput),
    action: (values) => saveActivity(tripId, id ?? null, values),
  });
  const { register, formState } = form;
  const e = formState.errors;

  return (
    <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-4">
      <Field label="Attività" error={e.title?.message} className="sm:col-span-2">
        <Input placeholder="Visita al tempio" {...register("title")} />
      </Field>
      <Field label="Giorno" error={e.date?.message}>
        <Input type="date" min={minDate} max={maxDate} {...register("date")} />
      </Field>
      <Field label="Ora (opzionale)" error={e.time?.message}>
        <Input type="time" {...register("time")} />
      </Field>
      <Field label="Luogo" error={e.location?.message} className="sm:col-span-2">
        <Input placeholder="Indirizzo o nome del posto" {...register("location")} />
      </Field>
      <Field label="Note" error={e.notes?.message} className="sm:col-span-2">
        <Textarea rows={1} {...register("notes")} />
      </Field>
      <FormFooter submitting={formState.isSubmitting} serverError={serverError} />
    </form>
  );
}
