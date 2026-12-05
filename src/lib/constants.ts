export const EXPENSE_CATEGORIES = ["trasporti", "alloggio", "cibo", "attivita", "altro"] as const;
export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];

export const CATEGORY_LABELS: Record<ExpenseCategory, string> = {
  trasporti: "Trasporti",
  alloggio: "Alloggio",
  cibo: "Cibo",
  attivita: "Attività",
  altro: "Altro",
};

export const CATEGORY_COLORS: Record<ExpenseCategory, string> = {
  trasporti: "bg-sky-500",
  alloggio: "bg-violet-500",
  cibo: "bg-amber-500",
  attivita: "bg-emerald-500",
  altro: "bg-slate-400",
};

export const BOOKING_TYPES = ["volo", "hotel", "treno", "auto", "altro"] as const;
export type BookingType = (typeof BOOKING_TYPES)[number];

export const BOOKING_LABELS: Record<BookingType, string> = {
  volo: "Volo",
  hotel: "Alloggio",
  treno: "Treno",
  auto: "Auto",
  altro: "Altro",
};

export const CHECKLIST_GROUPS = ["bagagli", "todo"] as const;
export type ChecklistGroup = (typeof CHECKLIST_GROUPS)[number];

export const CHECKLIST_LABELS: Record<ChecklistGroup, string> = {
  bagagli: "Bagagli",
  todo: "Da fare prima di partire",
};

export const CURRENCIES = ["EUR", "USD", "GBP", "CHF", "JPY"] as const;

export function isOneOf<T extends string>(list: readonly T[], value: string): value is T {
  return (list as readonly string[]).includes(value);
}
