import { ExternalLink } from "lucide-react";
import { deleteBooking } from "@/actions/items";
import { BookingIcon } from "@/components/booking-icon";
import { AddPanel, Editable } from "@/components/editable";
import { BookingForm } from "@/components/forms/booking-form";
import { Badge, Card, Empty } from "@/components/ui";
import { BOOKING_LABELS, BOOKING_TYPES, isOneOf } from "@/lib/constants";
import { formatDateTime, toDayKey } from "@/lib/dates";
import { formatMoney } from "@/lib/money";
import { bookingToInput } from "@/lib/to-input";
import { getTrip } from "@/lib/trips";

export const metadata = { title: "Prenotazioni" };

export default async function BookingsPage({ params }: PageProps<"/trips/[id]/prenotazioni">) {
  const { id } = await params;
  const trip = await getTrip(id);
  const defaultStart = `${toDayKey(trip.startDate)}T09:00`;
  const total = trip.bookings.reduce((sum, b) => sum + (b.price ?? 0), 0);

  return (
    <div className="flex flex-col gap-6">
      <AddPanel label="Aggiungi prenotazione">
        <BookingForm tripId={trip.id} defaultStart={defaultStart} currency={trip.currency} />
      </AddPanel>

      <Card>
        <div className="mb-4 flex items-baseline justify-between">
          <h2 className="font-semibold">Prenotazioni</h2>
          {total > 0 && (
            <span className="text-sm text-slate-500">
              Totale {formatMoney(total, trip.currency)}
            </span>
          )}
        </div>
        {trip.bookings.length === 0 ? (
          <Empty>Voli, alloggi, treni e noleggi: tieni qui codici e orari.</Empty>
        ) : (
          <ul className="flex flex-col divide-y divide-slate-100">
            {trip.bookings.map((b) => (
              <li key={b.id} className="py-3">
                <Editable
                  onDelete={deleteBooking.bind(null, trip.id, b.id)}
                  form={
                    <BookingForm
                      tripId={trip.id}
                      id={b.id}
                      initial={bookingToInput(b)}
                      defaultStart={defaultStart}
                      currency={trip.currency}
                    />
                  }
                  view={
                    <div className="flex gap-3">
                      <BookingIcon type={b.type} />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-medium">{b.title}</p>
                          <Badge>
                            {isOneOf(BOOKING_TYPES, b.type) ? BOOKING_LABELS[b.type] : b.type}
                          </Badge>
                        </div>
                        <p className="mt-0.5 text-sm text-slate-500">
                          {formatDateTime(b.startAt)}
                          {b.endAt && ` → ${formatDateTime(b.endAt)}`}
                        </p>
                        <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                          {b.provider && <span>{b.provider}</span>}
                          {b.confirmationCode && (
                            <span>
                              Codice{" "}
                              <span className="font-mono font-semibold text-slate-700">
                                {b.confirmationCode}
                              </span>
                            </span>
                          )}
                          {b.price !== null && <span>{formatMoney(b.price, trip.currency)}</span>}
                          {b.url && (
                            <a
                              href={b.url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-brand-700 hover:underline"
                            >
                              Apri <ExternalLink className="size-3" />
                            </a>
                          )}
                        </div>
                        {b.notes && (
                          <p className="mt-1 text-xs whitespace-pre-line text-slate-500">
                            {b.notes}
                          </p>
                        )}
                      </div>
                    </div>
                  }
                />
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
