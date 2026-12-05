import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, CalendarDays, MapPin } from "lucide-react";
import { deleteTrip } from "@/actions/trips";
import { Editable } from "@/components/editable";
import { TripForm } from "@/components/forms/trip-form";
import { TripTabs } from "@/components/trip-tabs";
import { formatRange } from "@/lib/dates";
import { tripToInput } from "@/lib/to-input";
import { getTrip } from "@/lib/trips";

export async function generateMetadata({ params }: LayoutProps<"/trips/[id]">): Promise<Metadata> {
  const { id } = await params;
  const trip = await getTrip(id);
  return { title: { default: trip.name, template: `%s · ${trip.name}` } };
}

export default async function TripLayout({ params, children }: LayoutProps<"/trips/[id]">) {
  const { id } = await params;
  const trip = await getTrip(id);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link
          href="/"
          className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800"
        >
          <ArrowLeft className="size-4" /> Tutti i viaggi
        </Link>
        <Editable
          confirmText={`Eliminare il viaggio "${trip.name}" e tutti i suoi dati?`}
          onDelete={deleteTrip.bind(null, trip.id)}
          form={<TripForm id={trip.id} initial={tripToInput(trip)} />}
          view={
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-slate-900">{trip.name}</h1>
              <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-500">
                <span className="flex items-center gap-1.5">
                  <MapPin className="size-4" /> {trip.destination}
                </span>
                <span className="flex items-center gap-1.5">
                  <CalendarDays className="size-4" /> {formatRange(trip.startDate, trip.endDate)}
                </span>
              </div>
            </div>
          }
        />
      </div>
      <TripTabs tripId={trip.id} />
      {children}
    </div>
  );
}
