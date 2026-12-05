import { EXPENSE_CATEGORIES, isOneOf, type ExpenseCategory } from "./constants";

export interface BudgetSummary {
  total: number;
  byCategory: { category: ExpenseCategory; amount: number; share: number }[];
  budget: number | null;
  remaining: number | null;
  /** Percentuale del budget usata (può superare 100), null se non c'è budget. */
  usedPct: number | null;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

export function summarizeBudget(
  expenses: { amount: number; category: string }[],
  budget: number | null,
): BudgetSummary {
  const totals = new Map<ExpenseCategory, number>();
  for (const e of expenses) {
    const cat = isOneOf(EXPENSE_CATEGORIES, e.category) ? e.category : "altro";
    totals.set(cat, (totals.get(cat) ?? 0) + e.amount);
  }

  const total = round2(expenses.reduce((sum, e) => sum + e.amount, 0));
  const byCategory = [...totals.entries()]
    .map(([category, amount]) => ({
      category,
      amount: round2(amount),
      share: total > 0 ? amount / total : 0,
    }))
    .sort((a, b) => b.amount - a.amount);

  return {
    total,
    byCategory,
    budget,
    remaining: budget === null ? null : round2(budget - total),
    usedPct: budget ? Math.round((total / budget) * 100) : null,
  };
}
