// Applica a Turso le migrazioni di prisma/migrations (prisma migrate non supporta Turso).
// Uso: TURSO_DATABASE_URL=... TURSO_AUTH_TOKEN=... npm run db:migrate:turso
// Tiene traccia delle migrazioni applicate nella tabella _turso_migrations.
import { createClient } from "@libsql/client";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";

const url = process.env.TURSO_DATABASE_URL;
if (!url) {
  console.error("Manca TURSO_DATABASE_URL");
  process.exit(1);
}

const db = createClient({ url, authToken: process.env.TURSO_AUTH_TOKEN });
const dir = join(import.meta.dirname, "..", "prisma", "migrations");

await db.execute(
  "CREATE TABLE IF NOT EXISTS _turso_migrations (name TEXT PRIMARY KEY, applied_at TEXT NOT NULL)",
);
const done = new Set(
  (await db.execute("SELECT name FROM _turso_migrations")).rows.map((r) => r.name),
);

const names = (await readdir(dir, { withFileTypes: true }))
  .filter((d) => d.isDirectory())
  .map((d) => d.name)
  .sort();

for (const name of names) {
  if (done.has(name)) continue;
  const sql = await readFile(join(dir, name, "migration.sql"), "utf8");
  await db.executeMultiple(sql);
  await db.execute({
    sql: "INSERT INTO _turso_migrations (name, applied_at) VALUES (?, ?)",
    args: [name, new Date().toISOString()],
  });
  console.log(`applicata ${name}`);
}
console.log("Database Turso aggiornato.");
