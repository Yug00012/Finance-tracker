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
  backend/     Express API + Prisma schema
  frontend/    React app (Vite)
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

Then create the database tables:

```bash
npx prisma migrate dev --name init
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

## Deploying (free tier friendly)

1. **Database + API:** push `backend/` to a GitHub repo, then deploy on
   [Railway](https://railway.app) — add a Postgres plugin, set `DATABASE_URL`,
   `JWT_SECRET`, and `CLIENT_ORIGIN` (your deployed frontend URL) as env vars,
   and set the start command to `npm start`. Run
   `npx prisma migrate deploy` once against the production database.
2. **Frontend:** push `frontend/` to GitHub and deploy on
   [Vercel](https://vercel.com). Set `VITE_API_URL` to your deployed API's
   `/api` URL in Vercel's environment variables.

## Ideas to extend this project

- Recurring transactions (rent, subscriptions)
- Monthly budgets per category with over-budget warnings
- CSV export/import
- Multi-currency support

## Why this project is on my resume

This project demonstrates: relational data modeling, a REST API with proper
auth and per-user data isolation, protected frontend routes, and turning raw
data into a readable dashboard with charts.
