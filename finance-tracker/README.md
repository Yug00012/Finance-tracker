# Ledger — Personal Finance Tracker

A full-stack personal finance tracker. Log income and expenses, filter your
history, and see spending broken down by category and by month.

**Stack:** React (Vite) · Node.js/Express · PostgreSQL · Prisma · JWT auth

## Features

- Email/password authentication (JWT, passwords hashed with bcrypt)
- Add, edit, filter, and delete transactions
- Dashboard with total income, total expenses, net balance
- Category breakdown pie chart and 6-month income vs. expense bar chart
- Every request is scoped to the logged-in user — no data leaks between accounts

## Project structure

```
finance-tracker/
  backend/             Express API + Prisma schema and migrations
  frontend/            React app (Vite)
  Dockerfile           Single-container build (API serves the built UI)
  docker-compose.yml   App + Postgres, for a production-style local run
```

## Prerequisites

- Node.js 18+
- A PostgreSQL database. Easiest free options: [Railway](https://railway.app),
  [Supabase](https://supabase.com), or [Neon](https://neon.tech). You can also
  run Postgres locally.

## 1. Backend setup

```bash
cd backend
npm install
cp .env.example .env
```

Open `.env` and fill in:
- `DATABASE_URL` — your Postgres connection string
- `JWT_SECRET` — any long random string (`openssl rand -base64 32` works)

Then create the database tables (applies the migration in `prisma/migrations`):

```bash
npx prisma migrate dev
```

Start the API:

```bash
npm run dev
```

The API runs at `http://localhost:4000`. Check `http://localhost:4000/api/health`
to confirm it's up.

## 2. Frontend setup

In a new terminal:

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

The app runs at `http://localhost:5173`. Register an account and start adding
transactions.

## API overview

| Method | Route                     | Auth | Description                     |
|--------|----------------------------|------|----------------------------------|
| POST   | `/api/auth/register`       | No   | Create an account                |
| POST   | `/api/auth/login`          | No   | Log in, returns a JWT            |
| GET    | `/api/transactions`        | Yes  | List transactions (filterable)   |
| GET    | `/api/transactions/summary`| Yes  | Totals + category breakdown      |
| POST   | `/api/transactions`        | Yes  | Create a transaction             |
| PUT    | `/api/transactions/:id`    | Yes  | Update a transaction             |
| DELETE | `/api/transactions/:id`    | Yes  | Delete a transaction             |

Send the JWT as `Authorization: Bearer <token>` on every protected route.

## Deploying

The repo ships a database migration (`backend/prisma/migrations`), a
`Dockerfile`, and a `docker-compose.yml`. The server refuses to start unless
`DATABASE_URL` and `JWT_SECRET` are set.

### Option A — one container (recommended)

The `Dockerfile` builds the React app and the API into a single image; Express
serves the UI and the API from the same origin, so there is no CORS or
`VITE_API_URL` to configure. On start it runs `prisma migrate deploy`
(applying any pending migrations) and then starts the server.

**Try it locally, production-style:**

```bash
cp .env.example .env        # set JWT_SECRET (openssl rand -base64 32)
docker compose up --build   # app at http://localhost:4000
```

**On a host (Railway, Render, Fly.io, ...):**

1. Create a Postgres database on the platform.
2. Create a service from this repo using the `Dockerfile`. If your repo root
   contains this project in a `finance-tracker/` subfolder, set the service's
   root directory to that folder.
3. Set environment variables: `DATABASE_URL` (the platform's Postgres
   connection string) and `JWT_SECRET`. `PORT` is normally set by the platform.
4. Deploy, then open `/api/health` to confirm it's up.

### Option B — split frontend and API

1. **API:** deploy `backend/` (Node, no Docker needed) with the same env vars
   as above plus `CLIENT_ORIGIN` set to your frontend's URL. Build command
   `npm install` (this also runs `prisma generate`), start command
   `npm run start:prod`.
2. **Frontend:** deploy `frontend/` on [Vercel](https://vercel.com) or any
   static host. Set `VITE_API_URL` to the API's `/api` URL (e.g.
   `https://your-api.example.com/api`) *at build time*. `frontend/vercel.json`
   rewrites all routes to `index.html` so refreshing `/login` works; on other
   static hosts add the equivalent SPA fallback rule.

### Changing the database schema

Edit `backend/prisma/schema.prisma`, then run `npx prisma migrate dev --name
<change>` locally and commit the generated folder under `prisma/migrations/`.
Deploys apply it automatically via `prisma migrate deploy`.

## Ideas to extend this project

- Recurring transactions (rent, subscriptions)
- Monthly budgets per category with over-budget warnings
- CSV export/import
- Multi-currency support

## Why this project is on my resume

This project demonstrates: relational data modeling, a REST API with proper
auth and per-user data isolation, protected frontend routes, and turning raw
data into a readable dashboard with charts.
