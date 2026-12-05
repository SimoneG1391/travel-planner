"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { parseDay } from "@/lib/dates";
import { tripSchema, type TripInput } from "@/lib/schemas";
import { invalid, ok, type ActionResult } from "./result";

function toData(input: TripInput) {
  const parsed = tripSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error };
  const { startDate, endDate, ...rest } = parsed.data;
  return { data: { ...rest, startDate: parseDay(startDate), endDate: parseDay(endDate) } };
}

export async function createTrip(input: TripInput): Promise<ActionResult<{ id: string }>> {
  const result = toData(input);
  if (!result.data) return invalid(result.error);
  const trip = await db.trip.create({ data: result.data, select: { id: true } });
  revalidatePath("/");
  return ok(trip);
}

export async function updateTrip(id: string, input: TripInput): Promise<ActionResult> {
  const result = toData(input);
  if (!result.data) return invalid(result.error);
  await db.trip.update({ where: { id }, data: result.data });
  revalidatePath("/", "layout");
  return ok(null);
}

export async function deleteTrip(id: string): Promise<void> {
  await db.trip.delete({ where: { id } });
  revalidatePath("/");
  redirect("/");
}
