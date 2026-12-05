import { cache } from "react";
import { notFound } from "next/navigation";
import { db } from "./db";
import { daysBetween, today } from "./dates";

/** Viaggio con tutti i suoi elementi; condiviso (una query) tra layout e pagina. */
export const getTrip = cache(async (id: string) => {
  const trip = await db.trip.findUnique({
    where: { id },
    include: {
      // Tutto tranne i byte dell'immagine, serviti a parte da /api/activities/[id]/image.
      activities: {
        orderBy: [{ date: "asc" }, { time: "asc" }, { createdAt: "asc" }],
        select: {
          id: true,
          date: true,
          time: true,
          title: true,
          location: true,
          notes: true,
          imageType: true,
          imageUrl: true,
          updatedAt: true,
        },
      },
      expenses: { orderBy: [{ date: "desc" }, { createdAt: "desc" }] },
      checklist: { orderBy: { createdAt: "asc" } },
      bookings: { orderBy: { startAt: "asc" } },
    },
  });
  if (!trip) notFound();
  return trip;
});

export type FullTrip = Awaited<ReturnType<typeof getTrip>>;
export type TripActivity = FullTrip["activities"][number];

/**
 * URL dell'immagine di un'attività: il file caricato (servito dal DB, con versione per evitare
 * la cache dopo un cambio) oppure il link esterno.
 */
export function activityImageUrl(a: {
  id: string;
  imageType: string | null;
  imageUrl: string | null;
  updatedAt: Date;
}) {
  if (a.imageType) return `/api/activities/${a.id}/image?v=${a.updatedAt.getTime()}`;
  return a.imageUrl;
}

export type TripStatus = "upcoming" | "ongoing" | "past";

export function tripStatus(trip: { startDate: Date; endDate: Date }, now = today()): TripStatus {
  if (daysBetween(now, trip.startDate) > 0) return "upcoming";
  if (daysBetween(now, trip.endDate) < 0) return "past";
  return "ongoing";
}
