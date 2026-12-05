import Link from "next/link";
import { CalendarDays, MapPin } from "lucide-react";
import { AddPanel } from "@/components/editable";
import { TripForm } from "@/components/forms/trip-form";
import { Badge, Card, Empty } from "@/components/ui";
import { db } from "@/lib/db";
import { daysBetween, formatRange, today } from "@/lib/dates";
import { tripStatus } from "@/lib/trips";

export default async function HomePage() {
  const trips = await db.trip.findMany({
    orderBy: { startDate: "asc" },
    include: { _count: { select: { activities: true, bookings: true } } },
  });
  const now = today();
  const active = trips.filter((t) => tripStatus(t, now) !== "past");
  const past = trips.filter((t) => tripStatus(t, now) === "past").reverse();

  return (
    <div className="flex flex-col gap-10">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">I tuoi viaggi</h1>
          <p className="mt-1 text-slate-500">
            Itinerario, budget, checklist e prenotazioni in un unico posto.
          </p>
        </div>
      </section>

      <AddPanel label="Nuovo viaggio" defaultOpen={trips.length === 0}>
        <TripForm />
      </AddPanel>

      <TripGrid
        title="In programma"
        trips={active}
        now={now}
        empty="Nessun viaggio in programma."
      />
      {past.length > 0 && <TripGrid title="Passati" trips={past} now={now} />}
    </div>
  );
}

function TripGrid({
  title,
  trips,
  now,
  empty,
}: {
  title: string;
  trips: {
    id: string;
    name: string;
    destination: string;
    startDate: Date;
    endDate: Date;
    _count: { activities: number; bookings: number };
  }[];
  now: Date;
  empty?: string;
}) {
  return (
    <section>
      <h2 className="mb-3 text-sm font-semibold tracking-wide text-slate-500 uppercase">{title}</h2>
      {trips.length === 0 ? (
        <Empty>{empty}</Empty>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {trips.map((trip) => {
            const status = tripStatus(trip, now);
            const days = daysBetween(now, trip.startDate);
            return (
              <Link key={trip.id} href={`/trips/${trip.id}`} className="group">
                <Card className="h-full transition group-hover:-translate-y-0.5 group-hover:shadow-md">
                  <div className="mb-3 flex items-start justify-between gap-2">
                    <h3 className="font-semibold text-slate-900">{trip.name}</h3>
                    {status === "upcoming" && (
                      <Badge className="bg-brand-50 text-brand-700">
                        {days === 1 ? "domani" : `tra ${days} giorni`}
                      </Badge>
                    )}
                    {status === "ongoing" && (
                      <Badge className="bg-emerald-50 text-emerald-700">in corso</Badge>
                    )}
                  </div>
                  <p className="flex items-center gap-1.5 text-sm text-slate-600">
                    <MapPin className="size-3.5" /> {trip.destination}
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500">
                    <CalendarDays className="size-3.5" />{" "}
                    {formatRange(trip.startDate, trip.endDate)}
                  </p>
                  <p className="mt-3 text-xs text-slate-400">
                    {trip._count.activities} attività · {trip._count.bookings} prenotazioni
                  </p>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}
