# Forge

Mobile-first workout tracker with accounts. Log sets, browse history, and chart PRs.

**Stack:** Next.js (App Router) + TypeScript + Tailwind CSS + Supabase + Drizzle ORM + Recharts.

## Run it locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Without keys the app starts in **demo mode**.

## Connect your Supabase project

Project ref in this repo: `uexppshrahzeijdolimk` (ap-southeast-2).

1. Copy `.env.example` to `.env.local` (already created if you used this setup).
2. In Supabase **Project Settings → API**, copy the **anon / publishable** key into `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
3. In **Project Settings → Database**, copy the database password into `DATABASE_URL` and `DIRECT_URL` (replace `[YOUR-PASSWORD]`). If the password has special characters, [URL-encode](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/encodeURIComponent) it.
4. In **SQL Editor**, paste and run `supabase/schema.sql`. That creates `profiles`, `workouts`, `exercises`, `sets`, RLS, and a trigger that makes a profile on signup.
5. In **Authentication → Providers → Email**, you can turn off **Confirm email** while testing.
6. Restart `npm run dev`, then sign up from the app.

`DATABASE_URL` uses the **transaction pooler** (`:6543`) for the app. `DIRECT_URL` uses **session mode** (`:5432`) for Drizzle Kit. Prepared statements are disabled (`prepare: false`) because transaction pooling does not support them.

## Drizzle

Tables live in `drizzle/schema.ts`. Server-side queries use `getDb()` from `src/lib/db/index.ts`. Auth still uses `@supabase/ssr`.

```bash
npm run db:generate   # SQL migrations from the schema
npm run db:push       # Push schema (needs DIRECT_URL password)
npm run db:studio     # Browse tables
```

## App screens

- `/login` and `/signup` — email/password auth
- `/dashboard` — this week’s volume and recent PRs
- `/log` — log a workout (Push / Pull / Legs templates)
- `/history` — past sessions
- `/progress` — max weight and volume charts
- `/profile` — name, kg/lb, sign out

## Deploy

1. Push the repo to GitHub.
2. Import it on [Vercel](https://vercel.com) and add `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `DATABASE_URL`, and `DIRECT_URL`.
3. In Supabase Auth, add your Vercel URL to **Redirect URLs** (`https://your-app.vercel.app/auth/callback`).
