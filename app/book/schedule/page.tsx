"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase/client";
import { BlockedSlot, Booking, BusinessHours, Service } from "@/lib/types";

function toMinutes(t: string) {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}
function toTimeStr(mins: number) {
  const h = Math.floor(mins / 60)
    .toString()
    .padStart(2, "0");
  const m = (mins % 60).toString().padStart(2, "0");
  return `${h}:${m}`;
}
function formatDisplayTime(mins: number) {
  const h24 = Math.floor(mins / 60);
  const m = mins % 60;
  const period = h24 >= 12 ? "PM" : "AM";
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${m.toString().padStart(2, "0")} ${period}`;
}
function dateKey(d: Date) {
  return d.toISOString().slice(0, 10);
}
function weekdayShort(d: Date) {
  return d.toLocaleDateString("en-IN", { weekday: "short" });
}
function dayNum(d: Date) {
  return d.getDate();
}
function monthShort(d: Date) {
  return d.toLocaleDateString("en-IN", { month: "short" });
}

const NUM_DAYS_AHEAD = 14;

export default function SchedulePage() {
  const router = useRouter();
  const [services, setServices] = useState<Service[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [hours, setHours] = useState<BusinessHours[]>([]);
  const [dayBookings, setDayBookings] = useState<Booking[]>([]);
  const [dayBlocks, setDayBlocks] = useState<BlockedSlot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);

  const dateOptions = useMemo(() => {
    const arr: Date[] = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    for (let i = 0; i < NUM_DAYS_AHEAD; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      arr.push(d);
    }
    return arr;
  }, []);

  useEffect(() => {
    const raw = sessionStorage.getItem("selectedServiceIds");
    if (!raw) {
      router.replace("/book");
      return;
    }
    const ids: string[] = JSON.parse(raw);
    supabase
      .from("services")
      .select("*")
      .in("id", ids)
      .then(({ data }) => {
        if (data) setServices(data as Service[]);
      });

    supabase
      .from("business_hours")
      .select("*")
      .then(({ data }) => {
        if (data) setHours(data as BusinessHours[]);
      });
  }, [router]);

  const totalMinutes = services.reduce((sum, s) => sum + s.duration_minutes, 0);

  useEffect(() => {
    if (!selectedDate) return;
    setLoadingSlots(true);
    setSelectedSlot(null);
    const key = dateKey(selectedDate);

    Promise.all([
      supabase
        .from("bookings")
        .select("*")
        .eq("booking_date", key)
        .eq("status", "confirmed"),
      supabase.from("blocked_slots").select("*").eq("blocked_date", key),
    ]).then(([bookingsRes, blocksRes]) => {
      setDayBookings((bookingsRes.data as Booking[]) || []);
      setDayBlocks((blocksRes.data as BlockedSlot[]) || []);
      setLoadingSlots(false);
    });
  }, [selectedDate]);

  const dayHours = useMemo(() => {
    if (!selectedDate) return null;
    return hours.find((h) => h.weekday === selectedDate.getDay()) || null;
  }, [selectedDate, hours]);

  const slots = useMemo(() => {
    if (!selectedDate || !dayHours || dayHours.is_closed || totalMinutes === 0) return [];

    const openMin = toMinutes(dayHours.open_time.slice(0, 5));
    const closeMin = toMinutes(dayHours.close_time.slice(0, 5));
    const interval = dayHours.slot_interval_minutes;

    const now = new Date();
    const isToday = dateKey(selectedDate) === dateKey(now);
    const nowMin = now.getHours() * 60 + now.getMinutes();

    const wholeDayBlocked = dayBlocks.some((b) => !b.start_time && !b.end_time);
    if (wholeDayBlocked) return [];

    const result: { time: string; label: string; disabled: boolean }[] = [];

    for (let t = openMin; t + totalMinutes <= closeMin; t += interval) {
      const slotEnd = t + totalMinutes;
      let disabled = false;

      if (isToday && t <= nowMin) disabled = true;

      // overlap check vs existing bookings
      for (const b of dayBookings) {
        const bStart = toMinutes(b.start_time.slice(0, 5));
        const bEnd = toMinutes(b.end_time.slice(0, 5));
        if (t < bEnd && slotEnd > bStart) {
          disabled = true;
          break;
        }
      }

      // overlap check vs partial-day blocks
      if (!disabled) {
        for (const b of dayBlocks) {
          if (!b.start_time || !b.end_time) continue;
          const blStart = toMinutes(b.start_time.slice(0, 5));
          const blEnd = toMinutes(b.end_time.slice(0, 5));
          if (t < blEnd && slotEnd > blStart) {
            disabled = true;
            break;
          }
        }
      }

      result.push({ time: toTimeStr(t), label: formatDisplayTime(t), disabled });
    }

    return result;
  }, [selectedDate, dayHours, dayBookings, dayBlocks, totalMinutes]);

  function proceed() {
    if (!selectedDate || !selectedSlot) return;
    sessionStorage.setItem("selectedDate", dateKey(selectedDate));
    sessionStorage.setItem("selectedStartTime", selectedSlot);
    router.push("/book/confirm");
  }

  return (
    <main className="min-h-screen">
      <header className="border-b border-line px-6 md:px-12 py-8">
        <p className="text-xs uppercase tracking-widest2 text-muted mb-2">Step 2 of 3</p>
        <h1 className="font-serif text-4xl md:text-5xl italic">Pick a time</h1>
        {services.length > 0 && (
          <p className="text-sm text-muted mt-2">
            {services.map((s) => s.name).join(", ")} · {totalMinutes} min total
          </p>
        )}
      </header>

      {/* Date strip */}
      <div className="flex gap-3 px-6 md:px-12 py-6 overflow-x-auto border-b border-line">
        {dateOptions.map((d) => {
          const isSelected = selectedDate && dateKey(d) === dateKey(selectedDate);
          const isSunday = d.getDay() === 0;
          const closedThisDay = hours.find((h) => h.weekday === d.getDay())?.is_closed;
          return (
            <button
              key={dateKey(d)}
              onClick={() => setSelectedDate(d)}
              disabled={closedThisDay}
              className={`shrink-0 w-16 py-3 border rounded-sm flex flex-col items-center transition-colors ${
                isSelected
                  ? "bg-ink text-paper border-ink"
                  : closedThisDay
                  ? "border-line text-muted/40 cursor-not-allowed"
                  : "border-line hover:border-ink"
              }`}
            >
              <span className="text-[10px] uppercase tracking-widest2">{weekdayShort(d)}</span>
              <span className="font-serif text-xl">{dayNum(d)}</span>
              <span className="text-[10px] uppercase text-muted">{monthShort(d)}</span>
            </button>
          );
        })}
      </div>

      {/* Slot grid */}
      <div className="px-6 md:px-12 py-8">
        {!selectedDate && (
          <p className="text-sm text-muted font-serif italic">Choose a date to see available times.</p>
        )}

        {selectedDate && loadingSlots && <p className="text-sm text-muted">Checking availability…</p>}

        {selectedDate && !loadingSlots && dayHours?.is_closed && (
          <p className="text-sm text-muted font-serif italic">Closed on this day.</p>
        )}

        {selectedDate && !loadingSlots && !dayHours?.is_closed && slots.length === 0 && (
          <p className="text-sm text-muted font-serif italic">No slots available for this date.</p>
        )}

        {selectedDate && !loadingSlots && slots.length > 0 && (
          <div className="grid grid-cols-3 md:grid-cols-5 gap-3">
            {slots.map((s) => (
              <button
                key={s.time}
                disabled={s.disabled}
                onClick={() => setSelectedSlot(s.time)}
                className={`py-3 text-sm border rounded-sm transition-colors ${
                  selectedSlot === s.time
                    ? "bg-ink text-paper border-ink"
                    : s.disabled
                    ? "border-line text-muted/40 line-through cursor-not-allowed"
                    : "border-line hover:border-ink"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Footer CTA */}
      <div className="px-6 md:px-12 py-6 border-t border-line">
        <button
          onClick={proceed}
          disabled={!selectedDate || !selectedSlot}
          className="w-full md:w-auto md:px-12 bg-ink text-paper py-4 text-xs uppercase tracking-widest2 disabled:opacity-30 disabled:cursor-not-allowed hover:opacity-90 transition-opacity"
        >
          Review booking →
        </button>
      </div>
    </main>
  );
}
