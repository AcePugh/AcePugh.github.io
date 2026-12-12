# Lab Operations

Invite-only Next.js app for Ace Pugh’s lab team: experiments, fields, drone flights, and data collection.

This folder is separate from the Hugo site at the repo root. Deploy as its own Node web service with **Root Directory** / working directory `lab-operations` (Render recommended).

## Stack

- Next.js App Router + TypeScript
- Auth.js (NextAuth v5) — email magic link + optional credentials
- Postgres via Prisma (**persistent** managed Postgres required in production)
- Resend for magic-link email

## Setup (local)

```bash
cd lab-operations
npm install
cp .env.example .env
# set DATABASE_URL, AUTH_SECRET, AUTH_URL, ADMIN_EMAIL
npm run db:generate
npm run db:push
npm run db:seed
npm run dev
```

| Variable | Required | Purpose |
|----------|----------|---------|
| `DATABASE_URL` | Yes | **Postgres** URL (never SQLite/`file:` on Render) |
| `AUTH_SECRET` | Yes | Stable secret (`openssl rand -base64 32`). Must survive redeploys |
| `AUTH_URL` | Yes | Public app URL (`https://your-service.onrender.com`) |
| `ADMIN_EMAIL` | Yes (first run) | Admin email for `/setup` and `db:seed` |
| `ADMIN_PASSWORD` | Optional | Password sign-in for that admin |
| `RESEND_API_KEY` / `EMAIL_FROM` | Optional locally | Magic-link delivery |

If the users table is empty, `/signin` redirects to `/setup`. Otherwise use magic link or password.

## Deploy on Render

### Why admins were disappearing

A **$7 Render Starter web service only pays for the app process**. It does **not** upgrade or preserve a separate free Postgres instance.

| Cause | Fits “every few days”? | What happens |
|-------|------------------------|--------------|
| **SQLite / file DB / missing `DATABASE_URL`** on Render’s ephemeral disk | **Yes** | Restarts, redeploys, and free-tier spin-downs wipe the filesystem → empty users → “create admin again” |
| **Free Render Postgres** expires and is **deleted** (~30 days / inactivity) | Periodic full wipe | New empty DB (or broken URL) → setup/seed again. Paying for the web service alone does not stop this |
| Wrong `DATABASE_URL` (internal vs external, old instance) | Intermittent | App points at empty/wrong DB |

This app’s Prisma schema is Postgres-only; seed/build **never** truncate tables. Loss of admin is environmental (datastore), not a scheduled wipe in app code.

### Recommended setup

1. Create a **persistent** Postgres (Render **paid** Postgres, or external Neon/Supabase).
2. Create a **Web Service** from this repo:
   - **Root Directory:** `lab-operations`
   - **Build command:** `npm install && npx prisma generate && npm run build`
   - **Start command:** `npm run start`
3. Set env vars on the **web service** (Environment):

| Key | Value |
|-----|--------|
| `DATABASE_URL` | Internal (or external) connection string from the **same** Postgres you intend to keep |
| `AUTH_SECRET` | Generate once; do not rotate casually |
| `AUTH_URL` | `https://<your-service>.onrender.com` |
| `ADMIN_EMAIL` | Your email |
| `ADMIN_PASSWORD` | Optional but useful if magic link email is not set up yet |
| `RESEND_API_KEY` / `EMAIL_FROM` | For magic links |

4. One-time schema + admin (from your machine with the **same** `DATABASE_URL`, or a Render shell):

```bash
npx prisma db push
npm run db:seed
```

Or open the live site `/setup` when `/api/system-status` shows `users.empty: true`.

5. Optional blueprint: see `render.yaml` (uses a **basic** paid Postgres plan — adjust as needed).

### Build/start notes

- Do **not** run `prisma migrate reset`, `db push --force-reset`, or anything with accept-data-loss on deploy.
- `npm run build` already runs `prisma generate` (client only).
- Startup logs a **database startup check** (kind/host + warnings). Also open `/api/system-status`.

## Ace checklist (Render dashboard)

1. Open the **live** site → `/api/system-status`.
2. Confirm `database.kind` is `postgres` and `database.ephemeralRisk` is `false`.
3. Note `database.host` / `database.database`.
4. **Render → Web Service → Environment:** `DATABASE_URL` host must match that status payload.
5. **Render → Databases:** open the Postgres instance that owns that host.
   - If you only have a **free** Postgres: it can be deleted after expiry — upgrade that database (or move to Neon/Supabase) even if the web service is already Starter ($7).
   - Confirm the instance still exists and still has your `User` rows.
6. Prefer the **internal** URL when the web service and DB are in the same Render region; external URL also works. Do not point at an old deleted instance.
7. Confirm `AUTH_SECRET` is set on the web service and unchanged across deploys.
8. Confirm `AUTH_URL` is the public `*.onrender.com` (or custom domain) URL.
9. Logs on deploy/start should show `[lab-operations] database startup check` — if you see `ephemeralRisk: true` or SQLite/file warnings, fix `DATABASE_URL` before creating admin again.

## Roles

| Role | Access |
|------|--------|
| Admin | People admin + full create/edit/delete |
| Editor | Create/edit/delete records |
| Viewer | Read-only |

## What’s included

- Sign-in + session protection for `/app/*`
- First-run `/setup` **only when `User` count is 0**
- `/api/system-status` + startup DB warnings (Render/ephemeral detection)
- Full CRUD for experiments, fields, flights, data collection + dashboard
- Admin People API + UI
- Additive seed (`ADMIN_EMAIL` upsert only)

## Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Local Next.js |
| `npm run build` | `prisma generate && next build` |
| `npm run start` | Production server |
| `npm run db:generate` | Prisma client |
| `npm run db:push` | Push schema |
| `npm run db:seed` | Additive admin upsert |
| `npm run db:studio` | Prisma Studio |
