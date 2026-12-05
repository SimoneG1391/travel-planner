import { Clock, MapPin } from "lucide-react";
import { deleteActivity } from "@/actions/items";
import { BookingIcon } from "@/components/booking-icon";
import { AddPanel, Editable } from "@/components/editable";
import { ActivityForm } from "@/components/forms/activity-form";
import { Card } from "@/components/ui";
import { eachDay, formatDay, formatTime, parseDay, toDayKey, today } from "@/lib/dates";
import { activityToInput } from "@/lib/to-input";
import { getTrip } from "@/lib/trips";
import { cn } from "@/lib/cn";

export const metadata = { title: "Itinerario" };

export default async function ItineraryPage({ params }: PageProps<"/trips/[id]/itinerario">) {
  const { id } = await params;
  const trip = await getTrip(id);
  const days = eachDay(trip.startDate, trip.endDate);
  const first = days[0] ?? toDayKey(trip.startDate);
  const last = days.at(-1) ?? first;
  const todayKey = toDayKey(today());

  // Attività fuori dalle date del viaggio (es. dopo aver accorciato il viaggio) restano visibili.
  const outside = trip.activities.filter((a) => !days.includes(toDayKey(a.date)));

  return (
    <div className="flex flex-col gap-6">
      <AddPanel label="Aggiungi attività">
        <ActivityForm tripId={trip.id} minDate={first} maxDate={last} />
      </AddPanel>

      <ol className="flex flex-col gap-4">
        {days.map((day, index) => {
          const activities = trip.activities.filter((a) => toDayKey(a.date) === day);
          const bookings = trip.bookings.filter((b) => toDayKey(b.startAt) === day);
          return (
            <li key={day}>
              <Card className={cn(day === todayKey && "ring-2 ring-brand-500")}>
                <div className="mb-3 flex items-baseline gap-3">
                  <span className="text-xs font-semibold tracking-wide text-brand-700 uppercase">
                    Giorno {index + 1}
                  </span>
                  <span className="inline-block font-semibold first-letter:uppercase">
                    {formatDay(parseDay(day))}
                  </span>
                  {day === todayKey && <span className="text-xs text-brand-700">· oggi</span>}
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
                      <Editable
                        onDelete={deleteActivity.bind(null, trip.id, a.id)}
                        form={
                          <ActivityForm
                            tripId={trip.id}
                            id={a.id}
                            initial={activityToInput(a)}
                            minDate={first}
                            maxDate={last}
                          />
                        }
                        view={<ActivityView activity={a} />}
                      />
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
                <Editable
                  onDelete={deleteActivity.bind(null, trip.id, a.id)}
                  form={
                    <ActivityForm
                      tripId={trip.id}
                      id={a.id}
                      initial={activityToInput(a)}
                      minDate={first}
                      maxDate={last}
                    />
                  }
                  view={<ActivityView activity={a} showDate />}
                />
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}

function ActivityView({
  activity: a,
  showDate,
}: {
  activity: {
    date: Date;
    time: string | null;
    title: string;
    location: string | null;
    notes: string | null;
  };
  showDate?: boolean;
}) {
  return (
    <div className="flex gap-3">
      <span className="w-12 shrink-0 pt-0.5 font-mono text-xs text-slate-500">
        {a.time ?? <Clock className="size-3.5 text-slate-300" />}
      </span>
      <div className="min-w-0">
        <p className="text-sm font-medium">
          {a.title}
          {showDate && <span className="ml-2 text-xs text-slate-400">{formatDay(a.date)}</span>}
        </p>
        {a.location && (
          <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
            <MapPin className="size-3" /> {a.location}
          </p>
        )}
        {a.notes && <p className="mt-1 text-xs whitespace-pre-line text-slate-500">{a.notes}</p>}
      </div>
    </div>
  );
}
