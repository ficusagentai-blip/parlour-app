# Premium Parlour Booking App

Single-admin appointment booking system. Next.js 14 + Supabase + Tailwind.

## Stack
- Next.js 14 (App Router)
- Supabase (Postgres + Auth)
- Tailwind CSS
- Deploy target: Vercel

## Local setup

```bash
npm install
cp .env.local.example .env.local
# fill in NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY
npm run dev
```

## Supabase setup

1. Create a new Supabase project.
2. Open the SQL editor, paste and run `supabase/schema.sql`. This creates all tables, RLS policies, and seeds 12 default services + Mon–Sat 10am–8pm hours (Sunday closed).
3. Go to **Authentication → Users → Add user**. Create the single admin login (email + password). This is the only login the app supports — no signup flow, by design.
4. Go to **Project Settings → API**, copy the Project URL and `anon` public key into `.env.local`.

## App structure

```
app/
  book/              customer booking flow (public)
    page.tsx           step 1: select services ("The Menu")
    schedule/page.tsx  step 2: pick date + time slot
    confirm/page.tsx   step 3: enter details, confirm, see success screen
  admin/             admin panel (protected by middleware.ts)
    login/page.tsx     sign-in
    page.tsx           bookings dashboard (today/upcoming/all, status actions)
    services/page.tsx  services CRUD
    hours/page.tsx     weekly hours + holiday/break blocking
middleware.ts        redirects unauthenticated users away from /admin/*
supabase/schema.sql  full DB schema, RLS policies, seed data
```

## Deploy to Vercel

1. Push this repo to GitHub.
2. Import the repo in Vercel.
3. Add environment variables in Vercel project settings:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Deploy. Customer booking lives at `/book`, admin panel at `/admin`.
5. Point your domain's root (`/`) to `/book` via a redirect in `next.config.js` if you want the booking page as the homepage — currently there is no `app/page.tsx`, so add one or a redirect based on preference.

## Notes on design decisions

- **Multi-service bookings** are stored as one row per service, with sequential start/end times inside the same appointment window, so each service's duration is tracked individually while still reading as one visit.
- **Double-booking is prevented at the database level** (unique index on `booking_date + start_time` for confirmed bookings), not just in the UI — so even concurrent booking attempts can't collide.
- **RLS policies**: the public (anon) role can only read active services/hours and insert new bookings — it cannot read, edit, or cancel existing bookings. All admin actions require an authenticated Supabase session.

## Pending / not built yet
- SMS/WhatsApp reminders
- Razorpay advance payment on booking
- Customer reviews
- Photo gallery upload
