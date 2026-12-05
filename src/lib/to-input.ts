// Converte i record del DB nei valori (stringhe) attesi dai form di modifica.
import type { Activity, Booking, Expense, Trip } from "@prisma/client";
import { CURRENCIES, isOneOf, type BookingType, type ExpenseCategory } from "./constants";
import { toDateTimeInput, toDayKey } from "./dates";
import type { ActivityInput, BookingInput, ExpenseInput, TripInput } from "./schemas";

const str = (v: string | number | null) => (v === null ? "" : String(v));

export const tripToInput = (t: Trip): TripInput => ({
  name: t.name,
  destination: t.destination,
  startDate: toDayKey(t.startDate),
  endDate: toDayKey(t.endDate),
  budget: str(t.budget),
  currency: isOneOf(CURRENCIES, t.currency) ? t.currency : "EUR",
  notes: str(t.notes),
});

export const activityToInput = (a: Activity): ActivityInput => ({
  date: toDayKey(a.date),
  time: str(a.time),
  title: a.title,
  location: str(a.location),
  notes: str(a.notes),
});

export const expenseToInput = (e: Expense): ExpenseInput => ({
  date: toDayKey(e.date),
  description: e.description,
  amount: String(e.amount),
  category: e.category as ExpenseCategory,
});

export const bookingToInput = (b: Booking): BookingInput => ({
  type: b.type as BookingType,
  title: b.title,
  startAt: toDateTimeInput(b.startAt),
  endAt: b.endAt ? toDateTimeInput(b.endAt) : "",
  confirmationCode: str(b.confirmationCode),
  provider: str(b.provider),
  url: str(b.url),
  price: str(b.price),
  notes: str(b.notes),
});
