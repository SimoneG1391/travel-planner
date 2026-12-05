"use server";

// Server action per gli elementi di un viaggio: attività, spese, checklist, prenotazioni.
// Ogni mutazione valida con lo schema zod condiviso e ricarica le pagine del viaggio.

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { parseDateTime, parseDay } from "@/lib/dates";
import {
  activitySchema,
  bookingSchema,
  checklistSchema,
  expenseSchema,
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
  if (id) await db.expense.update({ where: { id, tripId }, data: r.data });
  else await db.expense.create({ data: { ...r.data, tripId } });
  refresh(tripId);
  return ok(null);
}

export async function deleteExpense(tripId: string, id: string): Promise<void> {
  await db.expense.delete({ where: { id, tripId } });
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
  if (id) await db.booking.update({ where: { id, tripId }, data: r.data });
  else await db.booking.create({ data: { ...r.data, tripId } });
  refresh(tripId);
  return ok(null);
}

export async function deleteBooking(tripId: string, id: string): Promise<void> {
  await db.booking.delete({ where: { id, tripId } });
  refresh(tripId);
}
