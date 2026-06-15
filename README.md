# Last-Mile Dispatch Dashboard

A prototype for managing packages going from the warehouse to drivers. You create packages, scan them into the warehouse, and they get assigned to drivers based on the postcode. The dashboard shows what's ready to go in real time.

**Stack:**
- Backend: NestJS + TypeScript + TypeORM + PostgreSQL
- Frontend: Next.js (Pages Router) + TypeScript + HeroUI v3 + Tailwind
- Real-time: native WebSockets to push updates to the dashboard
- Tooling: Bun for packages, Docker Compose for running everything, nginx as the reverse proxy

---

## Running it

Everything runs through Docker Compose. From the repo root:

```bash
docker compose up --build -d
```

This spins up four containers: PostgreSQL, the NestJS backend, the Next.js frontend, and nginx. Everything goes through nginx so it's all on one URL:

- App: `http://localhost`
- API: `http://localhost/api`
- API docs (Swagger): `http://localhost/api/docs`
- WebSocket: `ws://localhost/ws`

DB credentials come from a `.env` file in the root (there's a `.env.example` to copy). The same file is used by both the Postgres container (`POSTGRES_*` vars) and the backend (`DATABASE_*` vars).

### Database setup

You don't need to run any migrations. TypeORM creates the schema automatically on startup (`synchronize: true`), and on first boot it seeds the three drivers and clusters if the `drivers` table is empty. So a fresh `docker compose up --build` gives you a working database with no extra steps. To reset everything, use the reset button on the Settings page, or run `docker compose down -v` to drop the Postgres volume.

---

## Notes on decisions I made

The brief left some things open, so here's what I did and why.

### Data model

**Clusters are their own table.** I could have just hardcoded a map of postcode prefix to driver since it's all derivable, but the brief lists Clusters as something to store, so I made it a real table. It also felt more realistic, since routes might get rebalanced later and a table handles that without changing code.

**Drivers and clusters are read-only.** The brief says the three drivers and clusters are fixed and can't be edited through the API, so they're just seeded once on startup and there are no create/update/delete endpoints for them. When you reset, "initial state" means these seeded rows with no packages.

**Clusters are matched by the first two digits of the postcode.** I take the first two characters of the five-digit postcode and match them against the cluster prefixes (`10`, `11`, `16`). Postcodes have to be exactly five digits, checked at the API.

**If a postcode doesn't match any cluster, the package is rejected** with a `404` instead of creating a package with no driver. The package/driver columns are nullable though, so an unassigned package could exist if that's needed later.

**Scan state is a timestamp, not a true/false.** Packages have a `scannedAt` field that's null until scanned. This way I know both if and when it was scanned, and I can still get a yes/no from it (`scannedAt` is not null).

### Assignment

**Packages go to the driver with the fewest packages.** In practice each prefix only has one driver in the seed data, so it's basically deterministic. But the brief mentions the case where more than one driver serves a prefix, so I find all drivers for that prefix, count their packages, and pick the one with the least. That spreads the load.

**The count and assign aren't locked in a transaction.** If two requests came in at the exact same time they could read the same counts and pick the same driver. For a single-user prototype this isn't a problem. In production I'd wrap it in a transaction with row locking or do it in one SQL statement.

### API

**Pagination and sorting happen on the database.** The packages list takes `page`, `limit`, `sortBy`, and `order` and returns `{ data, meta }`. The sortable fields are a fixed whitelist so a random string from the client can't end up in the ORDER BY. The drivers list isn't paginated since it's just a few rows.

**Error messages come straight from the backend.** The frontend just shows whatever message the API returns (validation errors, not found, etc.) instead of having its own copy of all the messages. The backend is the source of truth for error text. The only messages the frontend has on its own are for things the API can't tell it, like a network failure or a bad response.

**No authentication.** It's an internal single-user warehouse tool and the brief doesn't mention users or login, so I left auth out to focus on the actual dispatch logic.

### Real-time

**There's a WebSocket gateway that sends three small events** (`package.scanned`, `package.created`, `system.reset`). I went with native WebSockets instead of Socket.IO to keep dependencies down and because the brief mentioned WebSockets. The events are thin, they just say "something changed" and include an id, and the client refetches the data instead of getting the full object in the message. This keeps the dashboard from getting out of sync with the database and reuses the fetch code I already have. The frontend shows a toast for each event and refreshes the page you're on.

**Events go to everyone connected.** Native WebSockets don't have rooms, and for a single-user dashboard it's fine to just send every change to everyone. The frontend keeps one shared socket and reconnects automatically if it drops.

### Reset

**Reset only deletes packages, it keeps the seed data.** Since drivers and clusters are fixed, reset clears all the packages and leaves the seeded rows alone, then sends a `system.reset` event so any open page refreshes.

### Infrastructure

**Everything goes through nginx on one URL.** nginx sends `/` to the frontend, `/api` to the backend, and upgrades `/ws` to the WebSocket gateway. This avoids cross-origin setup and is closer to how it'd actually be deployed.

**The schema auto-syncs instead of using migrations.** `synchronize: true` is fine for a prototype and saves the migration step. For production I'd switch to proper migrations, and the seeding would still work the same, just running after the migrations.

---

## Project structure

```
.
├── lastmile-backend/     NestJS API (drivers, packages, system, notifications modules)
├── lastmile-frontend/    Next.js dashboard (pages, lib/api client, hooks, components)
├── nginx/                Reverse proxy config
├── docker-compose.yml
└── .env.example
```

The backend is split by feature. Drivers and clusters are together since they're closely related and both seed data. Packages are separate, there's a small system module for reset, and a notifications module for the WebSocket gateway. On the frontend, all the backend calls go through one typed API client (`lib/api`) so components never deal with fetch or URLs directly.