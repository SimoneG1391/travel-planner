import { describe, expect, it } from "vitest";
import { eachDay, parseDay } from "./dates";
import { bookingSchema, expenseSchema, tripSchema } from "./schemas";

const trip = {
  name: "Giappone",
  destination: "Tokyo",
  startDate: "2026-07-01",
  endDate: "2026-07-10",
  budget: "",
  currency: "EUR" as const,
  notes: "  ",
};

describe("tripSchema", () => {
  it("converte i campi vuoti in null", () => {
    const r = tripSchema.parse(trip);
    expect(r.budget).toBeNull();
    expect(r.notes).toBeNull();
  });

  it("rifiuta un ritorno prima della partenza", () => {
    const r = tripSchema.safeParse({ ...trip, endDate: "2026-06-30" });
    expect(r.success).toBe(false);
    expect(r.error?.issues[0]?.path).toEqual(["endDate"]);
  });
});

describe("expenseSchema", () => {
  it("accetta la virgola decimale", () => {
    const r = expenseSchema.parse({
      date: "2026-07-02",
      description: "Ramen",
      amount: "12,50",
      category: "cibo",
    });
    expect(r.amount).toBe(12.5);
  });

  it("rifiuta importi nulli o non numerici", () => {
    for (const amount of ["", "0", "abc", "-3"]) {
      const r = expenseSchema.safeParse({
        date: "2026-07-02",
        description: "x",
        amount,
        category: "cibo",
      });
      expect(r.success).toBe(false);
    }
  });
});

describe("bookingSchema", () => {
  const base = {
    type: "volo" as const,
    title: "Volo",
    startAt: "2026-07-01T10:00",
    endAt: "",
    confirmationCode: "",
    provider: "",
    url: "",
    price: "",
    notes: "",
  };

  it("valida il link solo se presente", () => {
    expect(bookingSchema.safeParse(base).success).toBe(true);
    expect(bookingSchema.safeParse({ ...base, url: "non un link" }).success).toBe(false);
    expect(bookingSchema.parse({ ...base, url: "https://example.com" }).url).toBe(
      "https://example.com",
    );
  });

  it("rifiuta una fine prima dell'inizio", () => {
    expect(bookingSchema.safeParse({ ...base, endAt: "2026-07-01T09:00" }).success).toBe(false);
  });
});

describe("eachDay", () => {
  it("include primo e ultimo giorno", () => {
    expect(eachDay(parseDay("2026-02-27"), parseDay("2026-03-02"))).toEqual([
      "2026-02-27",
      "2026-02-28",
      "2026-03-01",
      "2026-03-02",
    ]);
  });
});
