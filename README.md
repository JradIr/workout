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
2. In **Project Settings → Database**, replace `[YOUR-PASSWORD]` in `DATABASE_URL` and `DIRECT_URL` if you use Drizzle locally.
3. In **SQL Editor**, run `supabase/schema.sql`. If the app already had tables, run `supabase/schedule.sql`, then `supabase/routines.sql`, then `supabase/profile.sql`.
4. Enable **Google** under **Authentication → Sign In / Providers**. Paste the Google Cloud Client ID and Client Secret there (not in Next.js).
5. **Authentication → URL Configuration**
   - Site URL: `http://localhost:3000` while developing
   - Redirect URLs: `http://localhost:3000/auth/callback` and `http://localhost:3000/**`
6. Google Cloud redirect URI: `https://uexppshrahzeijdolimk.supabase.co/auth/v1/callback`
7. Restart `npm run dev`.

## Deploy on Vercel

The app talks to Supabase from the browser and the Next.js server. You do **not** need `DATABASE_URL` on Vercel.

1. Push this repo to GitHub, then [Import](https://vercel.com/new) it in Vercel. Framework: Next.js. Region is Sydney (`syd1`) via `vercel.json`.
2. Add these **Environment Variables** for Production (and Preview if you use preview deploys):

   | Name | Value |
   |---|---|
   | `NEXT_PUBLIC_SUPABASE_URL` | `https://uexppshrahzeijdolimk.supabase.co` |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | anon / publishable key from API settings |
   | `NEXT_PUBLIC_SITE_URL` | your production URL, e.g. `https://your-app.vercel.app` |

   `NEXT_PUBLIC_*` vars are baked in at **build** time. After changing them, redeploy.

3. In Supabase **Authentication → URL Configuration**:
   - **Site URL:** `https://your-app.vercel.app` (production)
   - **Redirect URLs:**
     - `https://your-app.vercel.app/auth/callback`
     - `https://your-app.vercel.app/**`
     - `http://localhost:3000/auth/callback`
     - `http://localhost:3000/**`
     - `https://*-.vercel.app/**` (preview deploys)

4. In Google Cloud **Authorized JavaScript origins**, add `https://your-app.vercel.app`. The OAuth **Authorized redirect URI** stays `https://uexppshrahzeijdolimk.supabase.co/auth/v1/callback`.

5. Deploy. After the first URL is assigned, set `NEXT_PUBLIC_SITE_URL` to that URL if you used a placeholder, then redeploy.

## Drizzle

Tables live in `drizzle/schema.ts`. Auth and app data use `@supabase/ssr`. Drizzle is for schema and optional server scripts.

```bash
npm run db:generate
npm run db:push
npm run db:studio
```
