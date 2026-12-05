import { describe, expect, it } from "vitest";
import { dayOptions, eachDay, parseDay } from "./dates";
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
    startDay: "2026-07-01",
    startTime: "10:00",
    endDay: "",
    endTime: "",
    confirmationCode: "",
    provider: "",
    url: "",
    price: "",
    notes: "",
  };

  it("ricompone giorno e ora in startAt/endAt", () => {
    const r = bookingSchema.parse({ ...base, endDay: "2026-07-03", endTime: "11:00" });
    expect(r.startAt).toBe("2026-07-01T10:00");
    expect(r.endAt).toBe("2026-07-03T11:00");
    expect(bookingSchema.parse(base).endAt).toBeNull();
  });

  it("valida il link solo se presente", () => {
    expect(bookingSchema.safeParse(base).success).toBe(true);
    expect(bookingSchema.safeParse({ ...base, url: "non un link" }).success).toBe(false);
    expect(bookingSchema.parse({ ...base, url: "https://example.com" }).url).toBe(
      "https://example.com",
    );
  });

  it("rifiuta una fine prima dell'inizio, o un'ora di fine senza giorno", () => {
    const before = bookingSchema.safeParse({ ...base, endDay: "2026-07-01", endTime: "09:00" });
    expect(before.success).toBe(false);
    expect(before.error?.issues[0]?.path).toEqual(["endDay"]);
    expect(bookingSchema.safeParse({ ...base, endTime: "12:00" }).success).toBe(false);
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

describe("dayOptions", () => {
  it("numera i giorni del viaggio", () => {
    const opts = dayOptions(parseDay("2027-01-04"), parseDay("2027-01-05"));
    expect(opts.map((o) => o.value)).toEqual(["2027-01-04", "2027-01-05"]);
    expect(opts[0]?.label).toBe("Giorno 1 · lunedì 4 gennaio");
  });
});
