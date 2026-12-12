# Lab Operations

Invite-only Next.js app for Ace Pugh’s lab team: experiments, fields, drone flights, and data collection.

This folder is separate from the Hugo site at the repo root. On Vercel, set **Root Directory** to `lab-operations`.

## Stack

- Next.js App Router + TypeScript
- Auth.js (NextAuth v5) — email magic link + optional credentials
- Postgres via Prisma (Neon recommended)
- Resend for magic-link email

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
| `DATABASE_URL` | Yes | Postgres URL (prefer Neon **pooled** host in production) |
| `DIRECT_URL` | Optional | Neon direct (non-pooler) URL for `db push`; can match `DATABASE_URL` locally |
| `AUTH_SECRET` | Yes | Stable secret (`openssl rand -base64 32`). Must not change between deploys |
| `AUTH_URL` | Yes | Public app URL for this environment |
| `ADMIN_EMAIL` | Yes (first run) | Admin email for `/setup` and `db:seed` |
| `ADMIN_PASSWORD` | Optional | Password sign-in for that admin |
| `DEV_ADMIN_PASSWORD` | Optional | Alias of `ADMIN_PASSWORD` for local/dev |
| `RESEND_API_KEY` / `EMAIL_FROM` | Optional locally | Magic-link delivery |

### 3. Database

```bash
npm run db:generate   # Prisma client (no live DB required)
npm run db:push       # Push schema (needs DATABASE_URL)
npm run db:seed       # Additive upsert of ADMIN_EMAIL as admin (never truncates)
```

### 4. Dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). If the users table is empty, you are redirected to `/setup`. Otherwise use magic link or password.

## Roles

| Role | Access |
|------|--------|
| Admin | People admin + full create/edit/delete on all records |
| Editor | Create/edit/delete experiments, fields, flights, data collection |
| Viewer | Read-only on all shared records |

## What’s included

- Sign-in + session protection for `/app/*`
- First-run `/setup` **only when `User` count is 0** (expired sessions never trigger create-admin)
- `/api/system-status` — redacted DB host + user/admin counts (no secrets)
- Full CRUD for the four record types; dashboard for near-term flights + open tasks
- Admin People API + UI
- Vercel `buildCommand` is `prisma generate && next build` (no `db push` / seed / reset)

## If the admin “disappears”

This app does **not** delete users on a timer and does **not** reset the DB on deploy. When access is lost for a few days, check:

1. Open **`/api/system-status` on the Production URL** (not a Preview URL).
2. Note `database.host` / `database.database` and `users.total` / `users.activeAdmins`.
3. In **Vercel → Project → Settings → Environment Variables**, confirm **Production** `DATABASE_URL` host matches that status payload (Preview often points at a different Neon branch/DB).
4. In the **DB host dashboard** (Neon/etc.), open that same host/project/branch and verify the `User` rows are still there.
5. Confirm **Production** `AUTH_SECRET` is set and unchanged (rotating it only signs people out; it does not delete users).
6. If `users.total` is `0` on Production, the admin was created against a **different** database — run `/setup` or `db:seed` against the Production `DATABASE_URL` once.
7. If `users.total > 0` but you cannot sign in, use magic link / password — do **not** use `/setup` (it redirects away when users exist).

### Dashboard checklist for Ace

| Where | What to verify |
|-------|----------------|
| Vercel → Deployments | You are looking at **Production**, not Preview |
| Vercel → Settings → Env | `DATABASE_URL`, `AUTH_SECRET`, `AUTH_URL`, `ADMIN_EMAIL` scoped to **Production** |
| Vercel → Settings → Env | Preview `DATABASE_URL` (if any) is not the one you seeded by mistake |
| Neon (or other PG) | Project/branch hostname equals `database.host` from `/api/system-status` |
| Neon | `User` table row for your email still exists |
| Vercel build settings | Build is `prisma generate && next build` (see `vercel.json`); no `db push --force-reset` / `migrate reset` |

## Deploy

1. Set env vars on Vercel **Production** (and Preview separately if used).
2. Root Directory `lab-operations`.
3. Deploy; open `/api/system-status`; if `users.empty`, open `/setup` once.
4. Smoke-test invite flows; add Hugo link when ready.

## Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Local Next.js |
| `npm run build` | Production build |
| `npm run db:generate` | `prisma generate` |
| `npm run db:push` | Push schema to Postgres |
| `npm run db:seed` | Additive admin upsert from `ADMIN_EMAIL` |
| `npm run db:studio` | Prisma Studio |
