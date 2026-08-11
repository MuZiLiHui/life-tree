# Life Tree

Life Tree is a personal growth application built with Next.js, TypeScript, Prisma, and PostgreSQL. Daily sleep, exercise, reading, and financial actions are converted into controlled tree growth without allowing repeated same-day farming.

## Run Locally With Docker PostgreSQL

Create `.env` from the example:

```bash
cp .env.example .env
```

Start PostgreSQL:

```bash
npm run db:up
```

Install dependencies and generate Prisma Client:

```bash
npm install
npx prisma generate
```

Apply all existing migrations without clearing local data:

```bash
npx prisma migrate deploy
```

Build and start the app:

```bash
npm install
npm run build
npm run start -- --port 3000
```

Open:

```txt
http://localhost:3000
```

## Current MVP Behavior

- Shows an onboarding flow when no profile exists.
- Binds a user profile before tree creation.
- Initializes one main Life Tree after profile binding.
- Renders the tree from `/api/v1/tree/render`.
- Submits daily growth through `/api/v1/daily-growth`.
- Allows today's growth record to be edited; updates apply only the delta.
- Stores MVP data in PostgreSQL through Prisma.
- Shows logs from `/api/v1/tree/logs`.
- Tracks weekly goals, life events, growth history, and Tree Spirit diary entries.
- Renders a data-driven virtual pine tree with seasonal states.

## API Routes

```txt
POST /api/v1/me/profile
GET  /api/v1/me
POST /api/v1/tree/init
PATCH /api/v1/tree
GET  /api/v1/tree/render
GET  /api/v1/health
GET  /api/v1/export
GET  /api/v1/daily-growth
POST /api/v1/daily-growth
GET  /api/v1/life-events
POST /api/v1/life-events
PATCH /api/v1/life-events
DELETE /api/v1/life-events
GET  /api/v1/weekly-goal
PATCH /api/v1/weekly-goal
GET  /api/v1/tree/logs
```

## Verify A Running Instance

The smoke test is read-only and does not change growth data:

```bash
npm run smoke
```

For a server running on another port:

```bash
LIFE_TREE_URL=http://localhost:3001 npm run smoke
```

## Important Files

```txt
app/page.tsx
components/life-tree-app.tsx
components/tree/life-tree-scene.tsx
components/daily-growth/daily-growth-form.tsx
lib/life-tree/tree-service.ts
lib/life-tree/growth.ts
lib/life-tree/state-machine.ts
lib/life-tree/assets.ts
lib/life-tree/render.ts
lib/store/file-store.ts
prisma/schema.prisma
```

## Data Safety

Use `npx prisma migrate deploy` for normal upgrades. Do not run `prisma migrate reset` or delete the Docker volume unless you intentionally want to erase all Life Tree data.

## Next Engineering Step

The app currently uses a fixed demo user ID while the product remains single-user. The next step is adding authentication and replacing the fixed user ID in `lib/life-tree/tree-service.ts` with the logged-in user.

Prisma is pinned to 6.x. If the local installation was previously upgraded to Prisma 7, run `npm install` again before applying migrations.
# life-tree
