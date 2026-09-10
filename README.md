# Forge

Mobile-first workout tracker with accounts. Log sets, browse history, and chart PRs.

**Stack:** Next.js (App Router) + TypeScript + Tailwind CSS + Supabase + Recharts.

## Run it locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Without Supabase keys the app starts in **demo mode** (sample workouts stored in the browser).

## Turn on real accounts

1. Create a free project at [supabase.com](https://supabase.com).
2. In **SQL Editor**, paste and run `supabase/schema.sql`. That creates `profiles`, `workouts`, `exercises`, `sets`, and row level security so users only see their own data.
3. Copy `.env.example` to `.env.local` and fill in:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. In Supabase **Authentication → Providers → Email**, you can turn off **Confirm email** while you are testing.
5. Restart `npm run dev`, then sign up from the app.

## App screens

- `/login` and `/signup` — email/password auth
- `/dashboard` — this week’s volume and recent PRs
- `/log` — log a workout (Push / Pull / Legs templates)
- `/history` — past sessions
- `/progress` — max weight and volume charts
- `/profile` — name, kg/lb, sign out

## Deploy

1. Push the repo to GitHub.
2. Import it on [Vercel](https://vercel.com) and add the same two env vars.
3. In Supabase Auth, add your Vercel URL to **Redirect URLs** (`https://your-app.vercel.app/auth/callback`).
