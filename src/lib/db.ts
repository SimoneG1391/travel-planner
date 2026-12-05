import { createClient } from "@libsql/client";
import { PrismaLibSQL } from "@prisma/adapter-libsql";
import { PrismaClient } from "@prisma/client";

// In locale: file SQLite (DATABASE_URL="file:./dev.db").
// Online: Turso, se ci sono TURSO_DATABASE_URL e TURSO_AUTH_TOKEN.
function createPrisma() {
  const url = process.env.TURSO_DATABASE_URL;
  if (!url) return new PrismaClient();
  const libsql = createClient({ url, authToken: process.env.TURSO_AUTH_TOKEN });
  return new PrismaClient({ adapter: new PrismaLibSQL(libsql) });
}

// Singleton: in dev l'hot reload ricrea i moduli, evitiamo di aprire troppe connessioni.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const db = globalForPrisma.prisma ?? createPrisma();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
