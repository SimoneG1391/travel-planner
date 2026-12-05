import Link from "next/link";
import { Ticket } from "lucide-react";
import { deleteExpense } from "@/actions/items";
import { AddPanel, Editable } from "@/components/editable";
import { ExpenseForm } from "@/components/forms/expense-form";
import { Badge, Card, Empty, Progress } from "@/components/ui";
import { summarizeBudget } from "@/lib/budget";
import { CATEGORY_COLORS, CATEGORY_LABELS, EXPENSE_CATEGORIES, isOneOf } from "@/lib/constants";
import { formatShort, toDayKey, today } from "@/lib/dates";
import { formatMoney } from "@/lib/money";
import { expenseToInput } from "@/lib/to-input";
import { getTrip } from "@/lib/trips";
import { cn } from "@/lib/cn";

export const metadata = { title: "Budget" };

export default async function BudgetPage({ params }: PageProps<"/trips/[id]/budget">) {
  const { id } = await params;
  const trip = await getTrip(id);
  const summary = summarizeBudget(trip.expenses, trip.budget);
  const money = (n: number) => formatMoney(n, trip.currency);
  const defaultDate = toDayKey(today());
  const over = summary.remaining !== null && summary.remaining < 0;

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 md:grid-cols-[1fr_1.4fr]">
        <Card className="flex flex-col gap-3">
          <span className="text-sm text-slate-500">Totale speso</span>
          <span className="text-3xl font-bold tracking-tight">{money(summary.total)}</span>
          {summary.budget !== null ? (
            <>
              <Progress value={summary.usedPct ?? 0} className={cn(over && "bg-rose-500")} />
              <p className={cn("text-sm", over ? "text-rose-600" : "text-slate-500")}>
                {over
                  ? `Budget superato di ${money(-(summary.remaining ?? 0))}`
                  : `Restano ${money(summary.remaining ?? 0)} su ${money(summary.budget)}`}
              </p>
            </>
          ) : (
            <p className="text-sm text-slate-400">
              Nessun budget impostato: aggiungilo modificando il viaggio.
            </p>
          )}
        </Card>

        <Card>
          <h2 className="mb-4 font-semibold">Per categoria</h2>
          {summary.byCategory.length === 0 ? (
            <Empty>Ancora nessuna spesa.</Empty>
          ) : (
            <ul className="flex flex-col gap-3">
              {summary.byCategory.map(({ category, amount, share }) => (
                <li key={category} className="flex flex-col gap-1">
                  <div className="flex justify-between text-sm">
                    <span>{CATEGORY_LABELS[category]}</span>
                    <span className="font-medium">{money(amount)}</span>
                  </div>
                  <Progress value={share * 100} className={CATEGORY_COLORS[category]} />
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <AddPanel label="Aggiungi spesa">
        <ExpenseForm tripId={trip.id} defaultDate={defaultDate} currency={trip.currency} />
      </AddPanel>

      <Card>
        <h2 className="mb-4 font-semibold">Spese</h2>
        {trip.expenses.length === 0 ? (
          <Empty>Registra qui le spese man mano che le fai.</Empty>
        ) : (
          <ul className="flex flex-col divide-y divide-slate-100">
            {trip.expenses.map((e) => {
              const cat = isOneOf(EXPENSE_CATEGORIES, e.category) ? e.category : "altro";
              return (
                <li key={e.id} className="py-2.5">
                  <Editable
                    // Le spese nate da una prenotazione si gestiscono dalla prenotazione.
                    onDelete={e.bookingId ? undefined : deleteExpense.bind(null, trip.id, e.id)}
                    actions={
                      e.bookingId && (
                        <Link
                          href={`/trips/${trip.id}/prenotazioni`}
                          title="Gestita dalla prenotazione"
                          aria-label="Vai alla prenotazione"
                          className="flex h-8 w-[4.125rem] items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-brand-700"
                        >
                          <Ticket className="size-4" />
                        </Link>
                      )
                    }
                    form={
                      !e.bookingId && (
                        <ExpenseForm
                          tripId={trip.id}
                          id={e.id}
                          initial={expenseToInput(e)}
                          defaultDate={defaultDate}
                          currency={trip.currency}
                        />
                      )
                    }
                    view={
                      <div className="flex items-center gap-3">
                        <span
                          className={cn("size-2.5 shrink-0 rounded-full", CATEGORY_COLORS[cat])}
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium">{e.description}</p>
                          <p className="text-xs text-slate-500">
                            {formatShort(e.date)}
                            {e.bookingId && " · da prenotazione"}
                          </p>
                        </div>
                        <Badge className="hidden sm:inline-flex">{CATEGORY_LABELS[cat]}</Badge>
                        <span className="w-24 text-right text-sm font-semibold">
                          {money(e.amount)}
                        </span>
                      </div>
                    }
                  />
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </div>
  );
}
