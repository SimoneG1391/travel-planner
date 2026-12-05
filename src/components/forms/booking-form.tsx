"use client";

import { saveBooking } from "@/actions/items";
import { BOOKING_LABELS, BOOKING_TYPES } from "@/lib/constants";
import { bookingSchema, type BookingInput } from "@/lib/schemas";
import { Field, Input, Select, Textarea } from "../ui";
import { FormFooter } from "./form-footer";
import { useActionForm } from "./use-action-form";

export function BookingForm({
  tripId,
  id,
  initial,
  defaultStart,
  currency,
}: {
  tripId: string;
  id?: string;
  initial?: BookingInput;
  defaultStart: string;
  currency: string;
}) {
  const { form, onSubmit, serverError } = useActionForm({
    schema: bookingSchema,
    defaultValues:
      initial ??
      ({
        type: "volo",
        title: "",
        startAt: defaultStart,
        endAt: "",
        confirmationCode: "",
        provider: "",
        url: "",
        price: "",
        notes: "",
      } satisfies BookingInput),
    action: (values) => saveBooking(tripId, id ?? null, values),
  });
  const { register, formState } = form;
  const e = formState.errors;

  return (
    <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-4">
      <Field label="Tipo" error={e.type?.message}>
        <Select {...register("type")}>
          {BOOKING_TYPES.map((t) => (
            <option key={t} value={t}>
              {BOOKING_LABELS[t]}
            </option>
          ))}
        </Select>
      </Field>
      <Field label="Titolo" error={e.title?.message} className="sm:col-span-3">
        <Input placeholder="Volo MXP → NRT, Hotel Shinjuku…" {...register("title")} />
      </Field>
      <Field label="Inizio / check-in" error={e.startAt?.message} className="sm:col-span-2">
        <Input type="datetime-local" {...register("startAt")} />
      </Field>
      <Field label="Fine / check-out" error={e.endAt?.message} className="sm:col-span-2">
        <Input type="datetime-local" {...register("endAt")} />
      </Field>
      <Field label="Fornitore" error={e.provider?.message}>
        <Input placeholder="ITA Airways, Booking…" {...register("provider")} />
      </Field>
      <Field label="Codice prenotazione" error={e.confirmationCode?.message}>
        <Input placeholder="ABC123" {...register("confirmationCode")} />
      </Field>
      <Field label={`Prezzo (${currency})`} error={e.price?.message}>
        <Input inputMode="decimal" {...register("price")} />
      </Field>
      <Field label="Link" error={e.url?.message}>
        <Input type="url" placeholder="https://…" {...register("url")} />
      </Field>
      <Field label="Note" error={e.notes?.message} className="sm:col-span-4">
        <Textarea rows={1} {...register("notes")} />
      </Field>
      <FormFooter submitting={formState.isSubmitting} serverError={serverError} />
    </form>
  );
}
