// Crea un viaggio di esempio. Uso: npm run db:seed
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();
const day = (offset: number, time = "00:00") => {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  d.setUTCDate(d.getUTCDate() + offset);
  const [h, m] = time.split(":").map(Number);
  d.setUTCHours(h ?? 0, m ?? 0);
  return d;
};

async function main() {
  await db.trip.deleteMany({ where: { name: "Weekend a Lisbona (demo)" } });

  await db.trip.create({
    data: {
      name: "Weekend a Lisbona (demo)",
      destination: "Lisbona, Portogallo",
      startDate: day(30),
      endDate: day(33),
      budget: 900,
      currency: "EUR",
      notes: "Portare scarpe comode: Lisbona è tutta salite!",
      activities: {
        create: [
          { date: day(30), time: "15:00", title: "Check-in e giro all'Alfama", location: "Alfama" },
          { date: day(31), time: "10:00", title: "Torre di Belém", location: "Belém" },
          { date: day(31), time: "13:00", title: "Pastéis de Belém", location: "Rua de Belém 84" },
          { date: day(32), title: "Gita a Sintra", location: "Sintra", notes: "Treno da Rossio" },
        ],
      },
      bookings: {
        create: [
          {
            type: "volo",
            title: "Volo MXP → LIS",
            startAt: day(30, "08:40"),
            endAt: day(30, "10:35"),
            provider: "TAP",
            confirmationCode: "X7K2PQ",
            price: 180,
          },
          {
            type: "hotel",
            title: "Hotel Baixa",
            startAt: day(30, "14:00"),
            endAt: day(33, "11:00"),
            provider: "Booking.com",
            confirmationCode: "4471829",
            price: 420,
          },
        ],
      },
      expenses: {
        create: [
          { date: day(0), description: "Volo A/R", amount: 180, category: "trasporti" },
          { date: day(0), description: "Hotel (acconto)", amount: 120, category: "alloggio" },
        ],
      },
      checklist: {
        create: [
          { text: "Carta d'identità", group: "bagagli", done: true },
          { text: "Caricabatterie", group: "bagagli" },
          { text: "Scarpe comode", group: "bagagli" },
          { text: "Check-in online", group: "todo" },
          { text: "Comprare Lisboa Card", group: "todo" },
        ],
      },
    },
  });
  console.log("Viaggio demo creato.");
}

main().finally(() => db.$disconnect());
