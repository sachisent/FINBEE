# 💰 MyFinance — Personal Accounts App

A personal finance web app built with **Next.js 16**, with a **switchable storage
backend**: run on **SQLite** locally (zero setup) or **Firebase Firestore** in the
cloud. Track your accounts, record income/expenses/transfers, and see where your
money goes with a dashboard and category breakdowns.

## Features

- **Accounts** — bank, cash, credit card, savings, investment, with colors & currency
- **Transactions** — income, expense, and transfers between accounts; tags, notes, dates
- **Dashboard** — net worth, monthly income/expense, spending trend & category pie
- **Categories** — spending/earning breakdown with percentages
- Balances update automatically (and atomically) when you add or delete transactions
- **Switchable backend** — `DATA_BACKEND=sqlite` (default) or `firebase`

## Architecture

All data access goes through Next.js API routes (`app/api/*`). The route handlers
call a `DataStore` (`lib/db/`) chosen at runtime by the `DATA_BACKEND` env var:

```
Client (pages) → lib/api.ts → /api/* route handlers → lib/db/getStore()
                                                         ├─ lib/db/sqlite.ts   (better-sqlite3)
                                                         └─ lib/db/firebase.ts (Firestore)
```

Because everything is server-side, the same UI works unchanged on either backend.

## Tech stack

- Next.js 16 (App Router) + React 19 · Tailwind CSS v4
- **SQLite** via better-sqlite3 (local) · **Firebase Firestore** (cloud)
- Recharts (charts) · lucide-react (icons)

## Run locally (SQLite — no accounts needed)

```bash
npm install
cp .env.example .env.local   # DATA_BACKEND=sqlite is the default
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). A SQLite file is created at
`./data/accounts.db` (override with `SQLITE_PATH`). That's it — no cloud signup.

## Use Firebase instead

1. Create a project in the [Firebase console](https://console.firebase.google.com/).
2. **Build → Firestore Database → Create database** (start in test mode).
3. **Project settings → Your apps → Web app (`</>`)** and copy the config.
4. In `.env.local`, set `DATA_BACKEND=firebase` and fill in the six
   `NEXT_PUBLIC_FIREBASE_*` values, then restart `npm run dev`.

If `DATA_BACKEND=firebase` but the keys are missing, the app shows a
"Firebase not configured" notice instead of crashing.

## Deploy to Vercel (free)

Vercel is serverless, so its filesystem is **ephemeral** — SQLite data would be
wiped on every redeploy. **Use the Firebase backend in production.**

1. Push this folder to a GitHub repo.
2. On [vercel.com](https://vercel.com) → **Add New → Project** → import the repo.
   - If the repo root isn't this app, set **Root Directory** to `accounts-app`.
3. Under **Environment Variables**, add:
   - `DATA_BACKEND` = `firebase`
   - the six `NEXT_PUBLIC_FIREBASE_*` values
4. **Deploy.**

Or with the CLI (from this folder):

```bash
npm i -g vercel
vercel            # link & preview deploy
vercel --prod     # production deploy
```

> `better-sqlite3` stays installed but is never loaded when `DATA_BACKEND=firebase`
> (it's listed in `serverExternalPackages` and imported only by the SQLite adapter).

### Want SQLite in production too?

You need a host with a **persistent disk** — Vercel/Netlify won't work. Options:
Fly.io (attach a volume, set `SQLITE_PATH` to the mounted path), Railway, or any
VPS. Set `DATA_BACKEND=sqlite` and point `SQLITE_PATH` at the persistent volume.

## Data model

- **accounts** — `{ id, name, type, balance, currency, color, createdAt }`
- **transactions** — `{ id, accountId, accountName, toAccountId?, toAccountName?, type, amount, category, tags[], note, date, createdAt }`

## Firestore security rules (personal use)

Test-mode rules expire after 30 days. For a single-user app, the simplest safe
setup is to add Firebase Authentication and scope rules to your UID. A bare
starting point (open — local/personal only):

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true; // ⚠️ open — replace before exposing publicly
    }
  }
}
```
