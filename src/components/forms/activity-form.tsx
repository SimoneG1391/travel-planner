"use client";

import { saveActivity } from "@/actions/items";
import type { DayOption } from "@/lib/dates";
import { activitySchema, type ActivityInput } from "@/lib/schemas";
import { Field, Input, Textarea } from "../ui";
import { DaySelect } from "./day-select";
import { FormFooter } from "./form-footer";
import { useActionForm } from "./use-action-form";

export function ActivityForm({
  tripId,
  id,
  initial,
  days,
  defaultDay,
}: {
  tripId: string;
  id?: string;
  initial?: ActivityInput;
  days: DayOption[];
  defaultDay: string;
}) {
  const { form, onSubmit, serverError } = useActionForm({
    schema: activitySchema,
    defaultValues:
      initial ??
      ({ date: defaultDay, time: "", title: "", location: "", notes: "" } satisfies ActivityInput),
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
        <DaySelect days={days} current={initial?.date} {...register("date")} />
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
