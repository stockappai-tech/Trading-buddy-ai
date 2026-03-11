# Trading Buddy AI

Starter foundation for a trading journal app built with Next.js, TypeScript, Tailwind CSS, Prisma, PostgreSQL, and Zod.

## Run locally

1. Copy `.env.example` to `.env` and set `DATABASE_URL`.
2. Install dependencies with `npm install`.
3. Generate the Prisma client with `npm run prisma:generate`.
4. Run the app with `npm run dev`.

## MVP scope

- Dashboard, journal, and analytics routes
- App Router structure
- Prisma schema for core trading journal tables
- API route starters for health, trades, journal intake, and daily analytics
- Shared UI and starter mock data

## Next steps

- Add Prisma migrations
- Connect API routes to authenticated users
- Replace mock dashboard data with server queries
- Add AI extraction and voice capture flows
