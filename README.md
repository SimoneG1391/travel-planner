# Travel Planner

Sito per organizzare e gestire un viaggio: **itinerario** giorno per giorno, **budget e spese**,
**checklist** (bagagli e cose da fare) e **prenotazioni** (voli, alloggi, treni, auto).

Dettagli:

- ogni attività si apre in una **modale**, ingrandibile quasi a schermo intero, con immagine
  dedicata (file caricato dal browser, ridotto a max 1600px e salvato nel database, oppure link
  a un'immagine esterna), luogo con link alla mappa e note;
- nei form di attività e prenotazioni il giorno si sceglie da una **select con i giorni
  dell'itinerario** ("Giorno 2 · martedì 5 gennaio");
- una prenotazione con prezzo crea automaticamente la **spesa corrispondente nel budget** e la
  tiene allineata (modifica, rimozione del prezzo, eliminazione).

App personale a utente singolo: niente login, i dati stanno in un file SQLite locale.

## Stack

Le stesse tecnologie di `platform`, in versione minima:

- [Next.js 16](https://nextjs.org) (App Router) + React 19 + TypeScript strict
- Tailwind CSS v4, icone [lucide](https://lucide.dev)
- Form con react-hook-form + zod 4 (stesso schema nel browser e nel server)
- Backend: **Server Actions** di Next + **Prisma 5** su **SQLite**. Nessuna API REST,
  nessun servizio esterno.
- Vitest, ESLint, Prettier

## Avvio

Serve Node 20 o superiore.

```bash
npm install
cp .env.example .env        # DATABASE_URL="file:./dev.db"
npm run db:migrate          # crea prisma/dev.db
npm run db:seed             # (opzionale) viaggio demo
npm run dev                 # http://localhost:3000
```

## Script

| Comando             | Cosa fa                                        |
| ------------------- | ---------------------------------------------- |
| `npm run dev`       | server di sviluppo                             |
| `npm run build`     | build di produzione (`npm start` per servirla) |
| `npm run typecheck` | genera i tipi delle route e lancia `tsc`       |
| `npm run lint`      | ESLint                                         |
| `npm test`          | test Vitest                                    |
| `npm run db:studio` | Prisma Studio per vedere/modificare i dati     |

## Struttura

```
prisma/schema.prisma        modello dati: Trip, Activity, Expense, ChecklistItem, Booking
src/app/                    pagine (home + /trips/[id]/{itinerario,budget,checklist,prenotazioni})
src/actions/                server actions (create/update/delete), validate con zod
src/components/             UI e form client
src/lib/                    db, schemi zod, date, calcolo budget
```

Le date sono salvate "a orologio fermo" in UTC (un giorno = mezzanotte UTC, un orario = HH:mm
UTC), così il fuso del server non sposta mai i giorni del viaggio.

## Online (Vercel + Turso)

In produzione il database è [Turso](https://turso.tech) (SQLite gestito): se sono impostate
`TURSO_DATABASE_URL` e `TURSO_AUTH_TOKEN`, `src/lib/db.ts` usa l'adapter libSQL di Prisma al
posto del file locale.

1. Crea il database su Turso e un token.
2. Applica le migrazioni (da rifare a ogni nuova migrazione):
   `TURSO_DATABASE_URL=... TURSO_AUTH_TOKEN=... npm run db:migrate:turso`
3. Su Vercel importa la repo e imposta le due variabili d'ambiente: ogni push su `main` fa il
   deploy.

## Nota sulla sicurezza

Non c'è autenticazione (scelta voluta): chiunque abbia il link del sito online può leggere e
modificare i viaggi. Per proteggerlo basta aggiungere un login o una password in `src/proxy.ts`.
