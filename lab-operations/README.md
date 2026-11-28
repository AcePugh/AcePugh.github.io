# Lab Operations

Invite-only Next.js app for Ace Pugh’s lab team: experiments, fields, drone flights, and data collection.

This folder is separate from the Hugo site at the repo root. On Vercel, set **Root Directory** to `lab-operations`.

## Stack

- Next.js App Router + TypeScript
- Auth.js (NextAuth v5) — email magic link + optional credentials
- Postgres via Prisma (Neon free tier recommended)
- Resend for magic-link email (free tier)

## Setup

### 1. Install

```bash
cd lab-operations
npm install
```

### 2. Environment

```bash
cp .env.example .env
```

| Variable | Required | Purpose |
|----------|----------|---------|
| `DATABASE_URL` | Yes (to run) | Postgres URL (Neon or local) |
| `AUTH_SECRET` | Yes | `openssl rand -base64 32` |
| `AUTH_URL` | Yes | `http://localhost:3000` locally; production app URL in deploy |
| `ADMIN_EMAIL` | Yes (seed) | First admin email |
| `DEV_ADMIN_PASSWORD` | Optional | Enables password sign-in for seeded admin (local/dev) |
| `RESEND_API_KEY` | Optional locally | Magic-link email; without it, links print to the server console |
| `EMAIL_FROM` | Optional | Verified Resend sender |

Free tiers: [Neon](https://neon.tech) (Postgres), [Resend](https://resend.com) (email).

You do **not** need live Neon/Resend credentials to review this PR. Schema and client generate without a DB. To run the app locally you will need a Postgres `DATABASE_URL`.

### 3. Database

```bash
npm run db:generate   # Prisma client (no live DB required)
npm run db:push       # Push schema (needs DATABASE_URL)
npm run db:seed       # Upsert ADMIN_EMAIL as admin
```

### 4. Dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Sign in with:

- **Magic link** — invited email only; check the terminal for the URL if `RESEND_API_KEY` is unset
- **Password** — if you set `DEV_ADMIN_PASSWORD` before seeding

## Roles

| Role | Access |
|------|--------|
| Admin | People admin + full create/edit/delete on all records |
| Editor | Create/edit/delete experiments, fields, flights, data collection |
| Viewer | Read-only on all shared records |

Role helpers: `requireAdmin`, `requireEditor`, `canView` in `src/lib/roles.ts`.

## What’s included

- Sign-in + session protection for `/app/*`
- Authenticated shell: Dashboard, Experiments, Fields, Flights, Data Collection, People (admin)
- Full CRUD for the four record types (viewer read-only; editor+ write)
- Flights and data collection link to experiment and/or field
- Dashboard: near-term flights + open data-collection tasks
- Admin People API + UI: list, invite, set role, revoke
- Prisma schema for users + the four record types

## Deploy (later — separate task)

1. Create Neon + Resend accounts; set env vars on Vercel
2. New Vercel project → Root Directory `lab-operations`
3. Run migrations/`db push` against Neon
4. Seed admin; smoke-test invite flows
5. Add a Hugo site link to the app URL (separate change)

## Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Local Next.js |
| `npm run build` | Production build |
| `npm run db:generate` | `prisma generate` |
| `npm run db:push` | Push schema to Postgres |
| `npm run db:seed` | Seed admin from `ADMIN_EMAIL` |
| `npm run db:studio` | Prisma Studio |
