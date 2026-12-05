import { PrismaClient } from "@prisma/client";

// Singleton: in dev l'hot reload ricrea i moduli, evitiamo di aprire troppe connessioni.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const db = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
