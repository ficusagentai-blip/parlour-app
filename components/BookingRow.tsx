"use client";

import { Booking, BookingStatus, Service } from "@/lib/types";

function formatDisplayTime(t: string) {
  const [h, m] = t.slice(0, 5).split(":").map(Number);
  const period = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${m.toString().padStart(2, "0")} ${period}`;
}

const statusStyles: Record<BookingStatus, string> = {
  confirmed: "text-ink",
  completed: "text-muted",
  cancelled: "text-muted line-through",
  no_show: "text-muted line-through",
};

export function BookingRow({
  booking,
  service,
  onStatusChange,
}: {
  booking: Booking;
  service: Service | undefined;
  onStatusChange: (id: string, status: BookingStatus) => void;
}) {
  return (
    <div className="flex flex-col md:flex-row md:items-center gap-3 md:gap-6 py-4 border-b border-line px-4 md:px-8">
      <div className="md:w-24 shrink-0">
        <p className="font-serif text-lg">{formatDisplayTime(booking.start_time)}</p>
      </div>

      <div className="flex-1 min-w-0">
        <p className={`font-serif text-lg ${statusStyles[booking.status]}`}>{booking.customer_name}</p>
        <p className="text-xs text-muted">
          {service?.name || "Service"} · {booking.customer_phone}
        </p>
        {booking.notes && <p className="text-xs text-muted italic mt-1">{booking.notes}</p>}
      </div>

      <div className="flex gap-2 shrink-0">
        {booking.status === "confirmed" && (
          <>
            <button
              onClick={() => onStatusChange(booking.id, "completed")}
              className="text-xs uppercase tracking-widest2 border border-line px-3 py-2 hover:border-ink transition-colors"
            >
              Complete
            </button>
            <button
              onClick={() => onStatusChange(booking.id, "no_show")}
              className="text-xs uppercase tracking-widest2 border border-line px-3 py-2 hover:border-ink transition-colors"
            >
              No-show
            </button>
            <button
              onClick={() => onStatusChange(booking.id, "cancelled")}
              className="text-xs uppercase tracking-widest2 border border-line px-3 py-2 hover:border-ink transition-colors"
            >
              Cancel
            </button>
          </>
        )}
        {booking.status !== "confirmed" && (
          <span className="text-xs uppercase tracking-widest2 text-muted px-3 py-2">
            {booking.status.replace("_", " ")}
          </span>
        )}
      </div>
    </div>
  );
}
