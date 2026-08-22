"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import { Booking, BookingStatus, Service } from "@/lib/types";
import { BookingRow } from "@/components/BookingRow";

function dateKey(d: Date) {
  return d.toISOString().slice(0, 10);
}
function formatDisplayDate(dateStr: string) {
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" });
}

type Tab = "today" | "upcoming" | "all";

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<Tab>("today");
  const [search, setSearch] = useState("");

  async function loadData() {
    setLoading(true);
    const [bookingsRes, servicesRes] = await Promise.all([
      supabase.from("bookings").select("*").order("booking_date").order("start_time"),
      supabase.from("services").select("*"),
    ]);
    if (bookingsRes.data) setBookings(bookingsRes.data as Booking[]);
    if (servicesRes.data) setServices(servicesRes.data as Service[]);
    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, []);

  const servicesById = useMemo(() => {
    const map: Record<string, Service> = {};
    services.forEach((s) => (map[s.id] = s));
    return map;
  }, [services]);

  const today = dateKey(new Date());

  const filtered = useMemo(() => {
    let list = bookings;

    if (tab === "today") {
      list = list.filter((b) => b.booking_date === today);
    } else if (tab === "upcoming") {
      list = list.filter((b) => b.booking_date > today && b.status === "confirmed");
    }
    // tab === "all" -> no date filter

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (b) => b.customer_phone.includes(q) || b.customer_name.toLowerCase().includes(q)
      );
    }

    return list;
  }, [bookings, tab, search, today]);

  const groupedByDate = useMemo(() => {
    const groups: Record<string, Booking[]> = {};
    filtered.forEach((b) => {
      if (!groups[b.booking_date]) groups[b.booking_date] = [];
      groups[b.booking_date].push(b);
    });
    return Object.entries(groups).sort(([a], [b]) => a.localeCompare(b));
  }, [filtered]);

  async function handleStatusChange(id: string, status: BookingStatus) {
    setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status } : b)));
    const { error } = await supabase.from("bookings").update({ status }).eq("id", id);
    if (error) loadData(); // revert on failure by refetching
  }

  const todayCount = bookings.filter((b) => b.booking_date === today && b.status === "confirmed").length;
  const todayRevenue = bookings
    .filter((b) => b.booking_date === today && b.status !== "cancelled")
    .reduce((sum, b) => sum + Number(servicesById[b.service_id]?.price || 0), 0);

  return (
    <main>
      {/* Stats strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 border-b border-line">
        <div className="px-6 md:px-8 py-6 border-r border-line">
          <p className="text-xs uppercase tracking-widest2 text-muted mb-1">Today</p>
          <p className="font-serif text-3xl">{todayCount}</p>
        </div>
        <div className="px-6 md:px-8 py-6 border-r border-line">
          <p className="text-xs uppercase tracking-widest2 text-muted mb-1">Today's revenue</p>
          <p className="font-serif text-3xl">₹{todayRevenue.toLocaleString("en-IN")}</p>
        </div>
      </div>

      {/* Tabs + search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 px-6 md:px-12 py-6 border-b border-line">
        <div className="flex gap-6">
          {(["today", "upcoming", "all"] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`text-xs uppercase tracking-widest2 pb-2 border-b-2 transition-colors ${
                tab === t ? "border-ink text-ink" : "border-transparent text-muted hover:text-ink"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name or phone"
          className="border-b border-line focus:border-ink outline-none py-2 bg-transparent text-sm w-full md:w-64"
        />
      </div>

      {/* List */}
      {loading && <p className="px-8 py-12 text-muted text-sm">Loading…</p>}

      {!loading && filtered.length === 0 && (
        <p className="px-8 py-12 text-muted text-sm font-serif italic">No bookings here.</p>
      )}

      {!loading &&
        groupedByDate.map(([date, dateBookings]) => (
          <div key={date}>
            {tab === "all" && (
              <p className="px-6 md:px-12 pt-6 pb-2 text-xs uppercase tracking-widest2 text-muted">
                {formatDisplayDate(date)}
              </p>
            )}
            <div>
              {dateBookings.map((b) => (
                <BookingRow
                  key={b.id}
                  booking={b}
                  service={servicesById[b.service_id]}
                  onStatusChange={handleStatusChange}
                />
              ))}
            </div>
          </div>
        ))}
    </main>
  );
}
