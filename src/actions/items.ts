"use server";

// Server action per gli elementi di un viaggio: attività, spese, checklist, prenotazioni.
// Ogni mutazione valida con lo schema zod condiviso e ricarica le pagine del viaggio.

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { BOOKING_EXPENSE_CATEGORY, IMAGE_MAX_BYTES } from "@/lib/constants";
import { parseDateTime, parseDay, toDayKey } from "@/lib/dates";
import {
  activitySchema,
  bookingSchema,
  checklistSchema,
  expenseSchema,
  imageUrlSchema,
  type ActivityInput,
  type BookingInput,
  type ChecklistInput,
  type ExpenseInput,
} from "@/lib/schemas";
import { invalid, ok, type ActionResult } from "./result";

const refresh = (tripId: string) => revalidatePath(`/trips/${tripId}`, "layout");

// ---------- Attività ----------

function activityData(input: ActivityInput) {
  const p = activitySchema.safeParse(input);
  return p.success ? { data: { ...p.data, date: parseDay(p.data.date) } } : { error: p.error };
}

export async function saveActivity(
  tripId: string,
  id: string | null,
  input: ActivityInput,
): Promise<ActionResult> {
  const r = activityData(input);
  if (!r.data) return invalid(r.error);
  if (id) await db.activity.update({ where: { id, tripId }, data: r.data });
  else await db.activity.create({ data: { ...r.data, tripId } });
  refresh(tripId);
  return ok(null);
}

export async function deleteActivity(tripId: string, id: string): Promise<void> {
  await db.activity.delete({ where: { id, tripId } });
  refresh(tripId);
}

/** Salva l'immagine dell'attività (campo "image" del FormData) nel database. */
export async function setActivityImage(
  tripId: string,
  id: string,
  formData: FormData,
): Promise<ActionResult> {
  const file = formData.get("image");
  if (!(file instanceof File) || file.size === 0) return { ok: false, error: "Nessun file" };
  if (!file.type.startsWith("image/")) return { ok: false, error: "Il file non è un'immagine" };
  if (file.size > IMAGE_MAX_BYTES) return { ok: false, error: "Immagine troppo grande (max 4 MB)" };
  const image = Buffer.from(await file.arrayBuffer());
  await db.activity.update({
    where: { id, tripId },
    data: { image, imageType: file.type, imageUrl: null },
  });
  refresh(tripId);
  return ok(null);
}

/** Usa come immagine un link esterno (al posto di un file caricato). */
export async function setActivityImageUrl(
  tripId: string,
  id: string,
  url: string,
): Promise<ActionResult> {
  const p = imageUrlSchema.safeParse(url);
  if (!p.success) return invalid(p.error);
  await db.activity.update({
    where: { id, tripId },
    data: { imageUrl: p.data, image: null, imageType: null },
  });
  refresh(tripId);
  return ok(null);
}

export async function removeActivityImage(tripId: string, id: string): Promise<void> {
  await db.activity.update({
    where: { id, tripId },
    data: { image: null, imageType: null, imageUrl: null },
  });
  refresh(tripId);
}

// ---------- Spese ----------

function expenseData(input: ExpenseInput) {
  const p = expenseSchema.safeParse(input);
  return p.success ? { data: { ...p.data, date: parseDay(p.data.date) } } : { error: p.error };
}

export async function saveExpense(
  tripId: string,
  id: string | null,
  input: ExpenseInput,
): Promise<ActionResult> {
  const r = expenseData(input);
  if (!r.data) return invalid(r.error);
  // Le spese generate da una prenotazione si modificano solo dalla prenotazione.
  if (id) {
    const { count } = await db.expense.updateMany({
      where: { id, tripId, bookingId: null },
      data: r.data,
    });
    if (count === 0) return { ok: false, error: "Questa spesa si modifica dalla prenotazione" };
  } else {
    await db.expense.create({ data: { ...r.data, tripId } });
  }
  refresh(tripId);
  return ok(null);
}

export async function deleteExpense(tripId: string, id: string): Promise<void> {
  await db.expense.deleteMany({ where: { id, tripId, bookingId: null } });
  refresh(tripId);
}

// ---------- Checklist ----------

export async function addChecklistItem(
  tripId: string,
  input: ChecklistInput,
): Promise<ActionResult> {
  const p = checklistSchema.safeParse(input);
  if (!p.success) return invalid(p.error);
  await db.checklistItem.create({ data: { ...p.data, tripId } });
  refresh(tripId);
  return ok(null);
}

export async function toggleChecklistItem(tripId: string, id: string, done: boolean) {
  await db.checklistItem.update({ where: { id, tripId }, data: { done } });
  refresh(tripId);
}

export async function deleteChecklistItem(tripId: string, id: string): Promise<void> {
  await db.checklistItem.delete({ where: { id, tripId } });
  refresh(tripId);
}

// ---------- Prenotazioni ----------
// Una prenotazione con prezzo genera una spesa collegata (Expense.bookingId): viene creata,
// aggiornata o rimossa insieme alla prenotazione (eliminazione in cascata).

function bookingData(input: BookingInput) {
  const p = bookingSchema.safeParse(input);
  if (!p.success) return { error: p.error };
  const { startAt, endAt, ...rest } = p.data;
  return {
    data: { ...rest, startAt: parseDateTime(startAt), endAt: endAt ? parseDateTime(endAt) : null },
  };
}

export async function saveBooking(
  tripId: string,
  id: string | null,
  input: BookingInput,
): Promise<ActionResult> {
  const r = bookingData(input);
  if (!r.data) return invalid(r.error);
  const data = r.data;

  await db.$transaction(async (tx) => {
    const booking = id
      ? await tx.booking.update({ where: { id, tripId }, data })
      : await tx.booking.create({ data: { ...data, tripId } });

    // Il prezzo della prenotazione diventa (o aggiorna) la spesa corrispondente nel budget.
    if (data.price) {
      const expense = {
        description: data.title,
        amount: data.price,
        category: BOOKING_EXPENSE_CATEGORY[data.type],
        date: parseDay(toDayKey(data.startAt)),
      };
      await tx.expense.upsert({
        where: { bookingId: booking.id },
        create: { ...expense, tripId, bookingId: booking.id },
        update: expense,
      });
    } else {
      await tx.expense.deleteMany({ where: { bookingId: booking.id } });
    }
  });

  refresh(tripId);
  return ok(null);
}

export async function deleteBooking(tripId: string, id: string): Promise<void> {
  await db.booking.delete({ where: { id, tripId } });
  refresh(tripId);
}
