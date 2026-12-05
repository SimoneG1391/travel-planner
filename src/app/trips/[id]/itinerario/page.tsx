/* eslint-disable @next/next/no-img-element -- immagini servite dal nostro DB, niente next/image */
import { CalendarDays, Clock, ExternalLink, ImageIcon, MapPin } from "lucide-react";
import { deleteActivity } from "@/actions/items";
import { ActivityImageControls, ActivityModal } from "@/components/activity-modal";
import { BookingIcon } from "@/components/booking-icon";
import { AddPanel, Editable } from "@/components/editable";
import { ActivityForm } from "@/components/forms/activity-form";
import { Card } from "@/components/ui";
import {
  dayOptions,
  formatDay,
  formatTime,
  parseDay,
  toDayKey,
  today,
  type DayOption,
} from "@/lib/dates";
import { activityToInput } from "@/lib/to-input";
import { activityImageUrl, getTrip, type TripActivity } from "@/lib/trips";
import { cn } from "@/lib/cn";

export const metadata = { title: "Itinerario" };

export default async function ItineraryPage({ params }: PageProps<"/trips/[id]/itinerario">) {
  const { id } = await params;
  const trip = await getTrip(id);
  const days = dayOptions(trip.startDate, trip.endDate);
  const todayKey = toDayKey(today());
  const defaultDay = days.some((d) => d.value === todayKey)
    ? todayKey
    : (days[0]?.value ?? toDayKey(trip.startDate));

  // Attività fuori dalle date del viaggio (es. dopo aver accorciato il viaggio) restano visibili.
  const outside = trip.activities.filter((a) => !days.some((d) => d.value === toDayKey(a.date)));

  return (
    <div className="flex flex-col gap-6">
      <AddPanel label="Aggiungi attività">
        <ActivityForm tripId={trip.id} days={days} defaultDay={defaultDay} />
      </AddPanel>

      <ol className="flex flex-col gap-4">
        {days.map((day, index) => {
          const activities = trip.activities.filter((a) => toDayKey(a.date) === day.value);
          const bookings = trip.bookings.filter((b) => toDayKey(b.startAt) === day.value);
          return (
            <li key={day.value}>
              <Card className={cn(day.value === todayKey && "ring-2 ring-brand-500")}>
                <div className="mb-3 flex items-baseline gap-3">
                  <span className="text-xs font-semibold tracking-wide text-brand-700 uppercase">
                    Giorno {index + 1}
                  </span>
                  <span className="inline-block font-semibold first-letter:uppercase">
                    {formatDay(parseDay(day.value))}
                  </span>
                  {day.value === todayKey && <span className="text-xs text-brand-700">· oggi</span>}
                </div>

                {bookings.length === 0 && activities.length === 0 && (
                  <p className="text-sm text-slate-400">Giornata libera.</p>
                )}

                <ul className="flex flex-col gap-3">
                  {bookings.map((b) => (
                    <li key={b.id} className="flex items-center gap-3">
                      <BookingIcon type={b.type} className="size-7 rounded-lg" />
                      <span className="text-sm">
                        <span className="font-mono text-xs text-slate-500">
                          {formatTime(b.startAt)}
                        </span>{" "}
                        {b.title}
                      </span>
                    </li>
                  ))}
                  {activities.map((a) => (
                    <li key={a.id}>
                      <ActivityItem tripId={trip.id} activity={a} days={days} />
                    </li>
                  ))}
                </ul>
              </Card>
            </li>
          );
        })}
      </ol>

      {outside.length > 0 && (
        <Card>
          <h2 className="mb-3 font-semibold">Fuori dalle date del viaggio</h2>
          <ul className="flex flex-col gap-3">
            {outside.map((a) => (
              <li key={a.id}>
                <ActivityItem tripId={trip.id} activity={a} days={days} showDate />
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}

/** Riga dell'itinerario: click = modale di dettaglio, matita = modifica, cestino = elimina. */
function ActivityItem({
  tripId,
  activity: a,
  days,
  showDate,
}: {
  tripId: string;
  activity: TripActivity;
  days: DayOption[];
  showDate?: boolean;
}) {
  const dayKey = toDayKey(a.date);
  return (
    <Editable
      onDelete={deleteActivity.bind(null, tripId, a.id)}
      form={
        <ActivityForm
          tripId={tripId}
          id={a.id}
          initial={activityToInput(a)}
          days={days}
          defaultDay={dayKey}
        />
      }
      view={
        <ActivityModal trigger={<ActivityRow activity={a} showDate={showDate} />}>
          <ActivityDetail
            tripId={tripId}
            activity={a}
            dayLabel={days.find((d) => d.value === dayKey)?.label ?? formatDay(a.date)}
          />
        </ActivityModal>
      }
    />
  );
}

function ActivityRow({ activity: a, showDate }: { activity: TripActivity; showDate?: boolean }) {
  const image = activityImageUrl(a);
  return (
    <div className="flex gap-3">
      <span className="w-12 shrink-0 pt-0.5 font-mono text-xs text-slate-500">
        {a.time ?? <Clock className="size-3.5 text-slate-300" />}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium">
          {a.title}
          {showDate && <span className="ml-2 text-xs text-slate-400">{formatDay(a.date)}</span>}
        </p>
        {a.location && (
          <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
            <MapPin className="size-3" /> {a.location}
          </p>
        )}
        {a.notes && (
          <p className="mt-1 line-clamp-1 text-xs whitespace-pre-line text-slate-500">{a.notes}</p>
        )}
      </div>
      {image && (
        <img
          src={image}
          alt=""
          referrerPolicy="no-referrer"
          className="size-12 shrink-0 rounded-lg object-cover"
        />
      )}
    </div>
  );
}

function ActivityDetail({
  tripId,
  activity: a,
  dayLabel,
}: {
  tripId: string;
  activity: TripActivity;
  dayLabel: string;
}) {
  const image = activityImageUrl(a);
  const mapsUrl = a.location
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(a.location)}`
    : null;

  return (
    <article>
      {image ? (
        <img
          src={image}
          alt={a.title}
          referrerPolicy="no-referrer"
          // Modale ingrandita: immagine intera su fondo scuro, alta quasi quanto lo schermo.
          className="aspect-video w-full bg-slate-100 object-cover group-data-expanded/modal:aspect-auto group-data-expanded/modal:h-[65vh] group-data-expanded/modal:bg-slate-900 group-data-expanded/modal:object-contain"
        />
      ) : (
        <div className="flex aspect-[3/1] w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-brand-50 to-brand-100 text-brand-700">
          <ImageIcon className="size-8 opacity-60" />
          <span className="text-sm opacity-80">Nessuna immagine</span>
        </div>
      )}
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 p-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">{a.title}</h2>
          <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-500">
            <span className="flex items-center gap-1.5 first-letter:uppercase">
              <CalendarDays className="size-4" /> {dayLabel}
            </span>
            {a.time && (
              <span className="flex items-center gap-1.5">
                <Clock className="size-4" /> {a.time}
              </span>
            )}
          </div>
        </div>

        {a.location && (
          <div className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-4 py-3">
            <span className="flex items-center gap-2 text-sm text-slate-700">
              <MapPin className="size-4 text-brand-700" /> {a.location}
            </span>
            {mapsUrl && (
              <a
                href={mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="flex shrink-0 items-center gap-1 text-sm text-brand-700 hover:underline"
              >
                Mappa <ExternalLink className="size-3" />
              </a>
            )}
          </div>
        )}

        {a.notes ? (
          <p className="text-sm whitespace-pre-line text-slate-600">{a.notes}</p>
        ) : (
          <p className="text-sm text-slate-400">Nessuna nota.</p>
        )}

        <div className="border-t border-slate-100 pt-4">
          <ActivityImageControls tripId={tripId} activityId={a.id} hasImage={!!image} />
        </div>
      </div>
    </article>
  );
}
