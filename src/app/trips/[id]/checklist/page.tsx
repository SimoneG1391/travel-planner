import { ChecklistList } from "@/components/checklist";
import { Card } from "@/components/ui";
import { CHECKLIST_GROUPS, CHECKLIST_LABELS } from "@/lib/constants";
import { getTrip } from "@/lib/trips";

export const metadata = { title: "Checklist" };

export default async function ChecklistPage({ params }: PageProps<"/trips/[id]/checklist">) {
  const { id } = await params;
  const trip = await getTrip(id);

  return (
    <div className="grid gap-6 md:grid-cols-2">
      {CHECKLIST_GROUPS.map((group) => {
        const items = trip.checklist
          .filter((i) => i.group === group)
          .map(({ id, text, done }) => ({ id, text, done }));
        const done = items.filter((i) => i.done).length;
        return (
          <Card key={group}>
            <div className="mb-3 flex items-baseline justify-between">
              <h2 className="font-semibold">{CHECKLIST_LABELS[group]}</h2>
              <span className="text-xs text-slate-400">
                {done}/{items.length}
              </span>
            </div>
            <ChecklistList tripId={trip.id} group={group} items={items} />
          </Card>
        );
      })}
    </div>
  );
}
