export type Service = {
  id: string;
  name: string;
  category: string;
  duration_minutes: number;
  price: number;
  is_active: boolean;
  sort_order: number;
};

export type BusinessHours = {
  id: string;
  weekday: number; // 0=Sunday ... 6=Saturday
  open_time: string; // "10:00:00"
  close_time: string;
  is_closed: boolean;
  slot_interval_minutes: number;
};

export type BlockedSlot = {
  id: string;
  blocked_date: string; // "YYYY-MM-DD"
  start_time: string | null;
  end_time: string | null;
  reason: string | null;
};

export type BookingStatus = "confirmed" | "completed" | "cancelled" | "no_show";

export type Booking = {
  id: string;
  service_id: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string | null;
  booking_date: string;
  start_time: string;
  end_time: string;
  status: BookingStatus;
  notes: string | null;
  created_at: string;
};
// ============================================================
// ADD THIS to your existing lib/types.ts file (at the bottom).
// Do NOT replace the whole file — just append this block.
// ============================================================

export type Staff = {
  id: string;
  name: string;
  phone: string | null;
  role: string | null;
  is_active: boolean;
  sort_order: number;
};
