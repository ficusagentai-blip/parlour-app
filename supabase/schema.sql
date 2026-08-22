-- ============================================================
-- Premium Parlour Booking App — Supabase Schema
-- Single-admin, single-parlour setup
-- ============================================================

-- Enable UUID generation
create extension if not exists "pgcrypto";

-- ------------------------------------------------------------
-- 1. SERVICES
-- ------------------------------------------------------------
create table if not exists services (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null default 'General', -- Hair, Skin, Nails, Makeup, etc.
  duration_minutes int not null default 30,
  price numeric(10,2) not null default 0,
  is_active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- ------------------------------------------------------------
-- 2. BUSINESS HOURS (per weekday, single parlour)
-- ------------------------------------------------------------
create table if not exists business_hours (
  id uuid primary key default gen_random_uuid(),
  weekday int not null check (weekday between 0 and 6), -- 0=Sunday ... 6=Saturday
  open_time time not null default '10:00',
  close_time time not null default '20:00',
  is_closed boolean not null default false,
  slot_interval_minutes int not null default 30,
  unique (weekday)
);

-- ------------------------------------------------------------
-- 3. BLOCKED SLOTS (admin manual block — holiday, lunch break, etc.)
-- ------------------------------------------------------------
create table if not exists blocked_slots (
  id uuid primary key default gen_random_uuid(),
  blocked_date date not null,
  start_time time,          -- null = whole day blocked
  end_time time,
  reason text,
  created_at timestamptz not null default now()
);

-- ------------------------------------------------------------
-- 4. BOOKINGS
-- ------------------------------------------------------------
create table if not exists bookings (
  id uuid primary key default gen_random_uuid(),
  service_id uuid not null references services(id) on delete restrict,
  customer_name text not null,
  customer_phone text not null,
  customer_email text,
  booking_date date not null,
  start_time time not null,
  end_time time not null,      -- derived from service duration
  status text not null default 'confirmed'
    check (status in ('confirmed','completed','cancelled','no_show')),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_bookings_date on bookings(booking_date);
create index if not exists idx_bookings_status on bookings(status);

-- Prevent double-booking of the exact same start slot on the same date
create unique index if not exists uniq_active_slot
  on bookings(booking_date, start_time)
  where status = 'confirmed';

-- ------------------------------------------------------------
-- 5. ADMIN (single admin — auth handled via Supabase Auth email/password)
--    No custom table needed; Supabase `auth.users` handles login.
--    Optional profile table if display name needed later:
-- ------------------------------------------------------------
create table if not exists admin_profile (
  id uuid primary key references auth.users(id) on delete cascade,
  parlour_name text not null default 'My Parlour',
  phone text,
  address text,
  updated_at timestamptz not null default now()
);

-- ------------------------------------------------------------
-- 6. updated_at auto-touch trigger for bookings
-- ------------------------------------------------------------
create or replace function touch_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_bookings_updated_at on bookings;
create trigger trg_bookings_updated_at
  before update on bookings
  for each row execute function touch_updated_at();

-- ------------------------------------------------------------
-- 7. ROW LEVEL SECURITY
-- ------------------------------------------------------------
alter table services enable row level security;
alter table business_hours enable row level security;
alter table blocked_slots enable row level security;
alter table bookings enable row level security;
alter table admin_profile enable row level security;

-- Public (anon) can READ active services + hours + blocked slots (to build booking UI)
create policy "public read active services" on services
  for select using (is_active = true);

create policy "public read business hours" on business_hours
  for select using (true);

create policy "public read blocked slots" on blocked_slots
  for select using (true);

-- Public (anon) can INSERT a booking (customer books a slot) but not read/update/delete others'
create policy "public can create booking" on bookings
  for insert with check (true);

-- Public can read only their own booking lookup is not supported without auth,
-- so booking confirmation is returned directly from the insert response (handled in app).

-- Admin (authenticated) has full access to everything
create policy "admin full access services" on services
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

create policy "admin full access business_hours" on business_hours
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

create policy "admin full access blocked_slots" on blocked_slots
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

create policy "admin full access bookings" on bookings
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

create policy "admin manage own profile" on admin_profile
  for all using (auth.uid() = id) with check (auth.uid() = id);

-- ------------------------------------------------------------
-- 8. SEED DATA — default services (India-standard parlour menu)
-- ------------------------------------------------------------
insert into services (name, category, duration_minutes, price, sort_order) values
  ('Haircut (Men)', 'Hair', 30, 200, 1),
  ('Haircut (Women)', 'Hair', 45, 400, 2),
  ('Hair Spa', 'Hair', 60, 800, 3),
  ('Facial (Basic)', 'Skin', 45, 600, 4),
  ('Facial (Gold/Premium)', 'Skin', 60, 1200, 5),
  ('Waxing (Full Arms)', 'Skin', 30, 300, 6),
  ('Waxing (Full Legs)', 'Skin', 45, 500, 7),
  ('Threading (Eyebrow)', 'Skin', 10, 50, 8),
  ('Manicure', 'Nails', 30, 300, 9),
  ('Pedicure', 'Nails', 45, 400, 10),
  ('Bridal Makeup', 'Makeup', 120, 5000, 11),
  ('Party Makeup', 'Makeup', 90, 2500, 12)
on conflict do nothing;

-- Seed default business hours: Mon-Sat 10am-8pm, Sunday closed
insert into business_hours (weekday, open_time, close_time, is_closed, slot_interval_minutes) values
  (0, '10:00', '20:00', true, 30),  -- Sunday closed
  (1, '10:00', '20:00', false, 30),
  (2, '10:00', '20:00', false, 30),
  (3, '10:00', '20:00', false, 30),
  (4, '10:00', '20:00', false, 30),
  (5, '10:00', '20:00', false, 30),
  (6, '10:00', '20:00', false, 30)
on conflict (weekday) do nothing;
