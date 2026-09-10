# Forge

Mobile-first workout tracker with accounts. Log sets, browse history, and chart PRs.

**Stack:** Next.js (App Router) + TypeScript + Tailwind CSS + Supabase + Drizzle ORM + Recharts.

## Run it locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Sign up with email or **Continue with Google**.

## Connect Supabase

Project ref: `uexppshrahzeijdolimk` (ap-southeast-2).

1. In [API settings](https://supabase.com/dashboard/project/uexppshrahzeijdolimk/settings/api), copy the **anon / publishable** key into `NEXT_PUBLIC_SUPABASE_ANON_KEY` in `.env.local`.
2. In **Project Settings → Database**, replace `[YOUR-PASSWORD]` in `DATABASE_URL` and `DIRECT_URL`.
3. In **SQL Editor**, run `supabase/schema.sql`.
4. Enable **Google** under **Authentication → Sign In / Providers**. Paste the Google Cloud Client ID and Client Secret there (not in Next.js).
5. **Authentication → URL Configuration**
   - Site URL: `http://localhost:3000`
   - Redirect URLs: `http://localhost:3000/auth/callback`
6. Google Cloud redirect URI: `https://uexppshrahzeijdolimk.supabase.co/auth/v1/callback`
7. Restart `npm run dev`.

## Drizzle

Tables live in `drizzle/schema.ts`. Server-side queries use `getDb()` from `src/lib/db/index.ts`. Auth uses `@supabase/ssr`.

```bash
npm run db:generate
npm run db:push
npm run db:studio
```

## Deploy

1. Add the same env vars on Vercel.
2. Add `https://your-app.vercel.app/auth/callback` to Supabase Redirect URLs.
3. Add `https://your-app.vercel.app` to Google authorized origins.
