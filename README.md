# Project ADMS

The starter page is a static site in `index.html`, ready to deploy on Vercel.

## Local environment

Copy `.env.example` to `.env.local` and fill in the Supabase project values:

```text
SUPABASE_URL=
SUPABASE_ANON_KEY=
```

`.env.local` is ignored by Git. Add the same variable names and values to the
Vercel project's Environment Variables settings.

## Branch workflow

- `main` contains the starter and production-ready changes.
- `dev` is the team integration branch.
- Create feature branches from `dev`, for example `feat/catalog-customers`,
  `feat/branches-screens-shows`, and `feat/reservations-seats`.