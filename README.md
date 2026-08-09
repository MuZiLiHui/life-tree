# Life Tree MVP

This is the first formal Life Tree application.

It is a Next.js + TypeScript MVP that turns the earlier single-file demo into a real app structure with API routes, service-layer logic, render protocol, daily growth rules, logs, and a Prisma schema ready for PostgreSQL migration.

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

Run the first migration:

```bash
npm run db:migrate -- --name init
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

## API Routes

```txt
POST /api/v1/me/profile
POST /api/v1/tree/init
GET  /api/v1/tree/render
POST /api/v1/daily-growth
GET  /api/v1/tree/logs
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

## Reset Local MVP Data

Reset the local Docker database:

```bash
npm run db:down
docker volume rm life-tree_life-tree-postgres-data
npm run db:up
npm run db:migrate -- --name init
```

For a quicker development reset while PostgreSQL is running:

```bash
npx prisma migrate reset
```

This clears local data and reruns migrations. The next page load will show the profile binding flow.

## Next Engineering Step

The app currently uses a fixed demo user ID while the product remains single-user. The next step is adding authentication and replacing the fixed user ID in `lib/life-tree/tree-service.ts` with the logged-in user.

## Environment Note

The current Codex execution environment does not have the `docker` command available, so the PostgreSQL container could not be started here. Prisma is pinned to 6.x in `package.json`; if your local `node_modules` still has Prisma 7 from an earlier install, run `npm install` again after network access is stable.
