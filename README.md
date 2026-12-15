# Marquee – Multi-Branch Cinema Management System

Next.js 14 (App Router) + TypeScript + Tailwind CSS + `@supabase/supabase-js`.

## Setup
1. `npm install`
2. Copy `.env.example` to `.env.local` and fill in `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
3. `npm run dev` (http://localhost:3000)

## Supabase notes
- Uses your 8 existing tables unchanged. No tables are created or altered.
- If Row Level Security is ON for any table, add policies that let the `anon` role select / insert / update / delete,
  otherwise queries return empty results or permission errors.
- Customer passwords are hashed with SHA-256 in the browser before insert (demo only; there is no real login).

## Deploy to Vercel
Import the repo, add the two env vars above in Project Settings, deploy.

## Code layout (for a 3-person team)
- `lib/supabase.ts` – client
- `lib/queries/*.ts` – one file per table/module (customers, branches, screens, seats, movies, shows, reservations)
- `components/admin/*Tab.tsx` – one file per admin tab
- `app/page.tsx`, `app/book/[showId]`, `app/my-bookings`, `app/admin` – pages
