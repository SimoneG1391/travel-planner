// Le date sono salvate come "ora locale del viaggio" in UTC: un giorno è la mezzanotte UTC,
// un orario è HH:mm UTC. Così il fuso del server non sposta mai i giorni.

const DAY_MS = 24 * 60 * 60 * 1000;

/** "2026-07-01" -> Date a mezzanotte UTC */
export function parseDay(day: string): Date {
  return new Date(`${day}T00:00:00.000Z`);
}

/** "2026-07-01T14:30" -> Date UTC */
export function parseDateTime(value: string): Date {
  return new Date(`${value}:00.000Z`);
}

/** Date -> "2026-07-01" */
export function toDayKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** Tutti i giorni tra start ed end inclusi, come "YYYY-MM-DD". */
export function eachDay(start: Date, end: Date): string[] {
  const days: string[] = [];
  const last = parseDay(toDayKey(end)).getTime();
  for (let t = parseDay(toDayKey(start)).getTime(); t <= last; t += DAY_MS) {
    days.push(toDayKey(new Date(t)));
  }
  return days;
}

/** Giorni interi da `from` a `to` (negativo se `to` è nel passato). */
export function daysBetween(from: Date, to: Date): number {
  const a = parseDay(toDayKey(from)).getTime();
  const b = parseDay(toDayKey(to)).getTime();
  return Math.round((b - a) / DAY_MS);
}

/** Oggi (giorno locale del server) come mezzanotte UTC. */
export function today(): Date {
  const now = new Date();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  return parseDay(`${now.getFullYear()}-${mm}-${dd}`);
}

const dayFmt = new Intl.DateTimeFormat("it-IT", {
  weekday: "long",
  day: "numeric",
  month: "long",
  timeZone: "UTC",
});
const shortFmt = new Intl.DateTimeFormat("it-IT", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});
const longFmt = new Intl.DateTimeFormat("it-IT", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
const timeFmt = new Intl.DateTimeFormat("it-IT", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "UTC",
});

export const formatDay = (d: Date) => dayFmt.format(d);
export const formatShort = (d: Date) => shortFmt.format(d);
export const formatLong = (d: Date) => longFmt.format(d);
export const formatTime = (d: Date) => timeFmt.format(d);
export const formatDateTime = (d: Date) => `${formatShort(d)}, ${formatTime(d)}`;

export function formatRange(start: Date, end: Date): string {
  return `${formatShort(start)} – ${formatLong(end)}`;
}

export interface DayOption {
  value: string;
  label: string;
}

/** Giorni dell'itinerario per le select dei form: "Giorno 1 · lunedì 4 gennaio". */
export function dayOptions(start: Date, end: Date): DayOption[] {
  return eachDay(start, end).map((value, i) => ({
    value,
    label: `Giorno ${i + 1} · ${formatDay(parseDay(value))}`,
  }));
}
