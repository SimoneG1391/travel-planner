import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { BookingIcon } from "@/components/booking-icon";
import { Card, Empty, Progress } from "@/components/ui";
import { summarizeBudget } from "@/lib/budget";
import { daysBetween, eachDay, formatDateTime, today } from "@/lib/dates";
import { formatMoney } from "@/lib/money";
import { getTrip, tripStatus } from "@/lib/trips";

export default async function OverviewPage({ params }: PageProps<"/trips/[id]">) {
  const { id } = await params;
  const trip = await getTrip(id);
  const now = today();
  const status = tripStatus(trip, now);
  const totalDays = eachDay(trip.startDate, trip.endDate).length;
  const budget = summarizeBudget(trip.expenses, trip.budget);
  const done = trip.checklist.filter((i) => i.done).length;
  const checklistPct = trip.checklist.length ? Math.round((done / trip.checklist.length) * 100) : 0;
  const nextBookings = trip.bookings.filter((b) => (b.endAt ?? b.startAt) >= now).slice(0, 3);
  const base = `/trips/${trip.id}`;

  const countdown =
    status === "upcoming"
      ? { value: daysBetween(now, trip.startDate), label: "giorni alla partenza" }
      : status === "ongoing"
        ? {
            value: `${daysBetween(trip.startDate, now) + 1}/${totalDays}`,
            label: "giorno di viaggio",
          }
        : { value: totalDays, label: "giorni di viaggio" };

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label={countdown.label} href={`${base}/itinerario`}>
          {countdown.value}
        </Stat>
        <Stat
          label={
            budget.budget !== null
              ? `spesi su ${formatMoney(budget.budget, trip.currency)}`
              : "spesi finora"
          }
          href={`${base}/budget`}
          footer={budget.usedPct !== null && <Progress value={budget.usedPct} />}
        >
          {formatMoney(budget.total, trip.currency)}
        </Stat>
        <Stat
          label={`checklist (${done}/${trip.checklist.length})`}
          href={`${base}/checklist`}
          footer={<Progress value={checklistPct} />}
        >
          {checklistPct}%
        </Stat>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="mb-4 font-semibold">Prossime prenotazioni</h2>
          {nextBookings.length === 0 ? (
            <Empty>Nessuna prenotazione in arrivo.</Empty>
          ) : (
            <ul className="flex flex-col gap-3">
              {nextBookings.map((b) => (
                <li key={b.id} className="flex items-center gap-3">
                  <BookingIcon type={b.type} />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{b.title}</p>
                    <p className="text-xs text-slate-500">
                      {formatDateTime(b.startAt)}
                      {b.confirmationCode && ` · ${b.confirmationCode}`}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card>
          <h2 className="mb-4 font-semibold">Note</h2>
          {trip.notes ? (
            <p className="text-sm whitespace-pre-line text-slate-600">{trip.notes}</p>
          ) : (
            <Empty>Nessuna nota. Usa la matita accanto al titolo per aggiungerne.</Empty>
          )}
        </Card>
      </div>
    </div>
  );
}

function Stat({
  label,
  href,
  children,
  footer,
}: {
  label: string;
  href: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <Link href={href} className="group">
      <Card className="flex h-full flex-col gap-2 transition group-hover:shadow-md">
        <div className="flex items-start justify-between">
          <span className="text-3xl font-bold tracking-tight text-slate-900">{children}</span>
          <ArrowRight className="size-4 text-slate-300 transition group-hover:text-brand-600" />
        </div>
        <span className="text-sm text-slate-500">{label}</span>
        {footer}
      </Card>
    </Link>
  );
}
