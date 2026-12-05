import { describe, expect, it } from "vitest";
import { summarizeBudget } from "./budget";

describe("summarizeBudget", () => {
  it("somma per categoria, ordina e calcola il residuo", () => {
    const s = summarizeBudget(
      [
        { amount: 10.1, category: "cibo" },
        { amount: 20.2, category: "cibo" },
        { amount: 100, category: "alloggio" },
        { amount: 5, category: "sconosciuta" },
      ],
      200,
    );
    expect(s.total).toBe(135.3);
    expect(s.byCategory.map((c) => c.category)).toEqual(["alloggio", "cibo", "altro"]);
    expect(s.byCategory[1]?.amount).toBe(30.3);
    expect(s.remaining).toBe(64.7);
    expect(s.usedPct).toBe(68);
  });

  it("senza budget non calcola residuo né percentuale", () => {
    const s = summarizeBudget([], null);
    expect(s).toMatchObject({ total: 0, remaining: null, usedPct: null, byCategory: [] });
  });

  it("residuo negativo quando si sfora", () => {
    expect(summarizeBudget([{ amount: 150, category: "cibo" }], 100).remaining).toBe(-50);
  });
});
