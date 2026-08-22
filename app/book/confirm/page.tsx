"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase/client";
import { Service } from "@/lib/types";

function toMinutes(t: string) {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}
function toTimeStr(mins: number) {
  const h = Math.floor(mins / 60).toString().padStart(2, "0");
  const m = (mins % 60).toString().padStart(2, "0");
  return `${h}:${m}:00`;
}
function formatDisplayTime(t: string) {
  const mins = toMinutes(t.slice(0, 5));
  const h24 = Math.floor(mins / 60);
  const m = mins % 60;
  const period = h24 >= 12 ? "PM" : "AM";
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${m.toString().padStart(2, "0")} ${period}`;
}
function formatDisplayDate(dateStr: string) {
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" });
}

export default function ConfirmPage() {
  const router = useRouter();
  const [services, setServices] = useState<Service[]>([]);
  const [date, setDate] = useState<string | null>(null);
  const [startTime, setStartTime] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");

  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmedBookingId, setConfirmedBookingId] = useState<string | null>(null);

  useEffect(() => {
    const ids = sessionStorage.getItem("selectedServiceIds");
    const d = sessionStorage.getItem("selectedDate");
    const t = sessionStorage.getItem("selectedStartTime");

    if (!ids || !d || !t) {
      router.replace("/book");
      return;
    }
    setDate(d);
    setStartTime(t);

    supabase
      .from("services")
      .select("*")
      .in("id", JSON.parse(ids))
      .then(({ data }) => {
        if (data) setServices(data as Service[]);
      });
  }, [router]);

  const totalMinutes = services.reduce((sum, s) => sum + s.duration_minutes, 0);
  const totalPrice = services.reduce((sum, s) => sum + Number(s.price), 0);

  function validate() {
    const next: { name?: string; phone?: string } = {};
    if (!name.trim()) next.name = "Enter your name";
    if (!phone.trim() || !/^\d{10}$/.test(phone.trim())) next.phone = "Enter a valid 10-digit phone number";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function submitBooking() {
    if (!validate() || !date || !startTime || services.length === 0) return;
    setSubmitting(true);
    setSubmitError(null);

    const endMin = toMinutes(startTime.slice(0, 5)) + totalMinutes;
    const endTime = toTimeStr(endMin);

    // Insert one booking row per selected service, all sharing the same slot window start,
    // sequential end times so each service occupies its own duration within the block.
    let cursor = toMinutes(startTime.slice(0, 5));
    const rows = services.map((s) => {
      const rowStart = toTimeStr(cursor);
      cursor += s.duration_minutes;
      const rowEnd = toTimeStr(cursor);
      return {
        service_id: s.id,
        customer_name: name.trim(),
        customer_phone: phone.trim(),
        customer_email: email.trim() || null,
        booking_date: date,
        start_time: rowStart,
        end_time: rowEnd,
        notes: notes.trim() || null,
      };
    });

    const { data, error } = await supabase.from("bookings").insert(rows).select();

    setSubmitting(false);

    if (error) {
      setSubmitError(
        error.code === "23505"
          ? "That time was just booked by someone else. Please pick another slot."
          : "Something went wrong. Please try again."
      );
      return;
    }

    setConfirmedBookingId(data?.[0]?.id || "confirmed");
    sessionStorage.removeItem("selectedServiceIds");
    sessionStorage.removeItem("selectedDate");
    sessionStorage.removeItem("selectedStartTime");
  }

  if (confirmedBookingId) {
    return (
      <main className="min-h-screen flex items-center justify-center px-6">
        <div className="max-w-md w-full text-center">
          <span className="w-16 h-16 rounded-full border border-ink flex items-center justify-center mx-auto mb-6">
            <svg width="24" height="20" viewBox="0 0 24 20" fill="none">
              <path d="M2 10L9 17L22 2" stroke="#0A0A0A" strokeWidth="2" />
            </svg>
          </span>
          <p className="text-xs uppercase tracking-widest2 text-muted mb-2">Booking confirmed</p>
          <h1 className="font-serif text-3xl italic mb-6">See you soon, {name.split(" ")[0]}.</h1>

          <div className="border-t border-b border-line py-6 text-left space-y-2 mb-8">
            {date && (
              <p className="text-sm">
                <span className="text-muted">Date</span>{" "}
                <span className="float-right">{formatDisplayDate(date)}</span>
              </p>
            )}
            {startTime && (
              <p className="text-sm">
                <span className="text-muted">Time</span>{" "}
                <span className="float-right">{formatDisplayTime(startTime)}</span>
              </p>
            )}
            <p className="text-sm">
              <span className="text-muted">Services</span>{" "}
              <span className="float-right text-right">{services.map((s) => s.name).join(", ")}</span>
            </p>
            <p className="text-sm pt-2">
              <span className="font-serif text-lg">Total</span>{" "}
              <span className="float-right font-serif text-lg">₹{totalPrice.toLocaleString("en-IN")}</span>
            </p>
          </div>

          <button
            onClick={() => router.push("/book")}
            className="text-xs uppercase tracking-widest2 border-b border-ink pb-1 hover:opacity-60 transition-opacity"
          >
            Book another appointment
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen">
      <header className="border-b border-line px-6 md:px-12 py-8">
        <p className="text-xs uppercase tracking-widest2 text-muted mb-2">Step 3 of 3</p>
        <h1 className="font-serif text-4xl md:text-5xl italic">Your details</h1>
      </header>

      <div className="md:flex">
        {/* Form */}
        <div className="flex-1 px-6 md:px-12 py-8 space-y-6 max-w-lg">
          <div>
            <label className="block text-xs uppercase tracking-widest2 text-muted mb-2">Full name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Priya Sharma"
              className="w-full border-b border-line focus:border-ink outline-none py-2 bg-transparent font-serif text-lg"
            />
            {errors.name && <p className="text-xs text-red-600 mt-1">{errors.name}</p>}
          </div>

          <div>
            <label className="block text-xs uppercase tracking-widest2 text-muted mb-2">Phone number</label>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
              placeholder="9876543210"
              inputMode="numeric"
              className="w-full border-b border-line focus:border-ink outline-none py-2 bg-transparent font-serif text-lg"
            />
            {errors.phone && <p className="text-xs text-red-600 mt-1">{errors.phone}</p>}
          </div>

          <div>
            <label className="block text-xs uppercase tracking-widest2 text-muted mb-2">
              Email <span className="normal-case text-muted/70">(optional)</span>
            </label>
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="priya@email.com"
              className="w-full border-b border-line focus:border-ink outline-none py-2 bg-transparent font-serif text-lg"
            />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-widest2 text-muted mb-2">
              Notes <span className="normal-case text-muted/70">(optional)</span>
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any preferences or requests"
              rows={3}
              className="w-full border-b border-line focus:border-ink outline-none py-2 bg-transparent resize-none"
            />
          </div>

          {submitError && <p className="text-sm text-red-600">{submitError}</p>}

          <button
            onClick={submitBooking}
            disabled={submitting}
            className="w-full bg-ink text-paper py-4 text-xs uppercase tracking-widest2 disabled:opacity-50 hover:opacity-90 transition-opacity"
          >
            {submitting ? "Booking…" : "Confirm booking"}
          </button>
        </div>

        {/* Summary */}
        <aside className="md:w-80 shrink-0 px-6 md:px-8 py-8 border-t md:border-t-0 md:border-l border-line">
          <p className="text-xs uppercase tracking-widest2 text-muted mb-4">Summary</p>
          {date && (
            <p className="text-sm mb-1">
              <span className="text-muted">Date: </span>
              {formatDisplayDate(date)}
            </p>
          )}
          {startTime && (
            <p className="text-sm mb-4">
              <span className="text-muted">Time: </span>
              {formatDisplayTime(startTime)}
            </p>
          )}
          <ul className="space-y-2 mb-4">
            {services.map((s) => (
              <li key={s.id} className="flex justify-between text-sm">
                <span>{s.name}</span>
                <span className="text-muted">₹{s.price.toLocaleString("en-IN")}</span>
              </li>
            ))}
          </ul>
          <div className="border-t border-ink pt-3 flex justify-between font-serif text-xl">
            <span>Total</span>
            <span>₹{totalPrice.toLocaleString("en-IN")}</span>
          </div>
        </aside>
      </div>
    </main>
  );
}
