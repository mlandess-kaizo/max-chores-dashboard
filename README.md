# Chore Dashboard

Family chore tracker with parent approval and points system. Built with Next.js, Auth.js, Drizzle ORM, and Neon Postgres.

## Setup (do this once)

### 1. Create a Neon database

1. Go to [neon.tech](https://neon.tech) and sign up (free)
2. Create a new project
3. Copy the **connection string** (starts with `postgres://...`)

### 2. Configure environment variables

Edit `.env.local` and fill in:

```
DATABASE_URL=postgres://...   ← paste your Neon connection string
AUTH_SECRET=...               ← generate at https://generate-secret.vercel.app/32
SETUP_DISABLED=false
```

### 3. Create the database tables

```bash
npm run db:push
```

### 4. Create family accounts

Start the dev server:
```bash
npm run dev
```

Then send this request (e.g. in a terminal or via Postman):

```bash
curl -X POST http://localhost:3000/api/setup \
  -H "Content-Type: application/json" \
  -d '{
    "parentName": "Mom",
    "parentEmail": "mom@family.com",
    "parentPassword": "choose-a-password",
    "childName": "Max",
    "childEmail": "max@family.com",
    "childPassword": "choose-a-password"
  }'
```

After this succeeds, set `SETUP_DISABLED=true` in `.env.local` to lock the endpoint.

### 5. Done locally — go to http://localhost:3000

---

## Deploy to Vercel

1. Push this repo to GitHub
2. Import the repo in [vercel.com/new](https://vercel.com/new)
3. In Vercel project settings → **Environment Variables**, add:
   - `DATABASE_URL` (same Neon string)
   - `AUTH_SECRET` (same secret)
   - `SETUP_DISABLED=true`
4. Deploy — Vercel auto-builds on every push

---

## How it works

| Role | Can do |
|------|--------|
| **Parent** | Add / edit / remove chores, approve or reject completions, see all history |
| **Child** | View chores, mark them done (goes to approval queue), see earned points |

Chore frequencies:
- **Once** — completed once ever
- **Daily** — resets each day, can be done again the next day
- **Weekly** — resets each Monday
