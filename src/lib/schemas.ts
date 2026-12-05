import { z } from "zod";
import { BOOKING_TYPES, CHECKLIST_GROUPS, CURRENCIES, EXPENSE_CATEGORIES } from "./constants";

// Gli schemi descrivono i valori dei form (tutte stringhe) e li trasformano nei tipi da
// salvare. Lo stesso schema valida nel browser (react-hook-form) e nella server action.

const required = (label: string) => z.string().trim().min(1, `${label}: campo obbligatorio`);

const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data non valida");

const optionalText = z
  .string()
  .trim()
  .transform((v) => (v === "" ? null : v));

const time = z.string().regex(/^\d{2}:\d{2}$/, "Orario non valido");
const optionalTime = z
  .string()
  .refine((v) => v === "" || /^\d{2}:\d{2}$/.test(v), "Orario non valido");

const parseAmount = (v: string) => Number(v.trim().replace(",", "."));

const optionalAmount = z
  .string()
  .refine((v) => {
    if (v.trim() === "") return true;
    const n = parseAmount(v);
    return Number.isFinite(n) && n >= 0;
  }, "Importo non valido")
  .transform((v) => (v.trim() === "" ? null : parseAmount(v)));

const amount = z
  .string()
  .refine((v) => {
    const n = parseAmount(v);
    return v.trim() !== "" && Number.isFinite(n) && n > 0;
  }, "Inserisci un importo maggiore di zero")
  .transform(parseAmount);

export const tripSchema = z
  .object({
    name: required("Nome"),
    destination: required("Destinazione"),
    startDate: day,
    endDate: day,
    budget: optionalAmount,
    currency: z.enum(CURRENCIES),
    notes: optionalText,
  })
  .refine((t) => t.endDate >= t.startDate, {
    message: "Il ritorno deve essere uguale o successivo alla partenza",
    path: ["endDate"],
  });

export const activitySchema = z.object({
  date: day,
  time: optionalTime.transform((v) => (v === "" ? null : v)),
  title: required("Titolo"),
  location: optionalText,
  notes: optionalText,
});

export const expenseSchema = z.object({
  date: day,
  description: required("Descrizione"),
  amount,
  category: z.enum(EXPENSE_CATEGORIES),
});

export const checklistSchema = z.object({
  text: required("Testo"),
  group: z.enum(CHECKLIST_GROUPS),
});

// Nel form inizio e fine sono divisi in giorno (select dei giorni del viaggio) e ora;
// la trasformazione li ricompone in "YYYY-MM-DDTHH:mm".
export const bookingSchema = z
  .object({
    type: z.enum(BOOKING_TYPES),
    title: required("Titolo"),
    startDay: day,
    startTime: time,
    endDay: z.string().refine((v) => v === "" || day.safeParse(v).success, "Data non valida"),
    endTime: optionalTime,
    confirmationCode: optionalText,
    provider: optionalText,
    url: z
      .string()
      .trim()
      .refine((v) => v === "" || z.url().safeParse(v).success, "Link non valido")
      .transform((v) => (v === "" ? null : v)),
    price: optionalAmount,
    notes: optionalText,
  })
  .refine((b) => b.endDay !== "" || b.endTime === "", {
    message: "Scegli anche il giorno di fine",
    path: ["endDay"],
  })
  .transform(({ startDay, startTime, endDay, endTime, ...rest }) => ({
    ...rest,
    startAt: `${startDay}T${startTime}`,
    endAt: endDay ? `${endDay}T${endTime || "23:59"}` : null,
  }))
  .refine((b) => !b.endAt || b.endAt >= b.startAt, {
    message: "La fine deve essere successiva all'inizio",
    path: ["endDay"],
  });

export const imageUrlSchema = z
  .string()
  .trim()
  .refine(
    (v) => /^https?:\/\//i.test(v) && z.url().safeParse(v).success,
    "Link non valido (serve http/https)",
  );

export type TripInput = z.input<typeof tripSchema>;
export type ActivityInput = z.input<typeof activitySchema>;
export type ExpenseInput = z.input<typeof expenseSchema>;
export type ChecklistInput = z.input<typeof checklistSchema>;
export type BookingInput = z.input<typeof bookingSchema>;
