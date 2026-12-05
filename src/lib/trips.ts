import { cache } from "react";
import { notFound } from "next/navigation";
import { db } from "./db";
import { daysBetween, today } from "./dates";

/** Viaggio con tutti i suoi elementi; condiviso (una query) tra layout e pagina. */
export const getTrip = cache(async (id: string) => {
  const trip = await db.trip.findUnique({
    where: { id },
    include: {
      activities: { orderBy: [{ date: "asc" }, { time: "asc" }, { createdAt: "asc" }] },
      expenses: { orderBy: [{ date: "desc" }, { createdAt: "desc" }] },
      checklist: { orderBy: { createdAt: "asc" } },
      bookings: { orderBy: { startAt: "asc" } },
    },
  });
  if (!trip) notFound();
  return trip;
});

export type FullTrip = Awaited<ReturnType<typeof getTrip>>;

export type TripStatus = "upcoming" | "ongoing" | "past";

export function tripStatus(trip: { startDate: Date; endDate: Date }, now = today()): TripStatus {
  if (daysBetween(now, trip.startDate) > 0) return "upcoming";
  if (daysBetween(now, trip.endDate) < 0) return "past";
  return "ongoing";
}
