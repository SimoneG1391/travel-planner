"use client";

import { saveBooking } from "@/actions/items";
import { BOOKING_LABELS, BOOKING_TYPES } from "@/lib/constants";
import type { DayOption } from "@/lib/dates";
import { bookingSchema, type BookingInput } from "@/lib/schemas";
import { Field, Input, Select, Textarea } from "../ui";
import { DaySelect } from "./day-select";
import { FormFooter } from "./form-footer";
import { useActionForm } from "./use-action-form";

export function BookingForm({
  tripId,
  id,
  initial,
  days,
  currency,
}: {
  tripId: string;
  id?: string;
  initial?: BookingInput;
  days: DayOption[];
  currency: string;
}) {
  const { form, onSubmit, serverError } = useActionForm({
    schema: bookingSchema,
    defaultValues:
      initial ??
      ({
        type: "volo",
        title: "",
        startDay: days[0]?.value ?? "",
        startTime: "09:00",
        endDay: "",
        endTime: "",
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
      <Field label="Inizio / check-in" error={e.startDay?.message} className="sm:col-span-2">
        <DaySelect days={days} current={initial?.startDay} {...register("startDay")} />
      </Field>
      <Field label="Ora" error={e.startTime?.message}>
        <Input type="time" {...register("startTime")} />
      </Field>
      <div className="hidden sm:block" />
      <Field label="Fine / check-out" error={e.endDay?.message} className="sm:col-span-2">
        <DaySelect
          days={days}
          current={initial?.endDay || undefined}
          placeholder="— nessuna —"
          {...register("endDay")}
        />
      </Field>
      <Field label="Ora" error={e.endTime?.message}>
        <Input type="time" {...register("endTime")} />
      </Field>
      <div className="hidden sm:block" />
      <Field label="Fornitore" error={e.provider?.message}>
        <Input placeholder="ITA Airways, Booking…" {...register("provider")} />
      </Field>
      <Field label="Codice prenotazione" error={e.confirmationCode?.message}>
        <Input placeholder="ABC123" {...register("confirmationCode")} />
      </Field>
      <Field label={`Prezzo (${currency})`} error={e.price?.message}>
        <Input inputMode="decimal" placeholder="Va anche nel budget" {...register("price")} />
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
