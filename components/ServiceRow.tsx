"use client";

import { Service } from "@/lib/types";

export function ServiceRow({
  service,
  selected,
  onToggle,
}: {
  service: Service;
  selected: boolean;
  onToggle: (id: string) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onToggle(service.id)}
      aria-pressed={selected}
      className={`w-full text-left group flex items-baseline justify-between gap-4 py-4 border-b border-line transition-colors ${
        selected ? "bg-ink" : "hover:bg-ink/[0.03]"
      }`}
    >
      <div className={`flex items-baseline gap-3 pl-4 ${selected ? "text-paper" : "text-ink"}`}>
        <span
          className={`w-4 h-4 shrink-0 border rounded-sm mt-1 flex items-center justify-center ${
            selected ? "border-paper bg-paper" : "border-line"
          }`}
        >
          {selected && (
            <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
              <path d="M1 4L3.5 6.5L9 1" stroke="#0A0A0A" strokeWidth="1.5" />
            </svg>
          )}
        </span>
        <span>
          <span className="font-serif text-lg block leading-tight">{service.name}</span>
          <span className={`text-xs uppercase tracking-widest2 ${selected ? "text-paper/60" : "text-muted"}`}>
            {service.duration_minutes} min
          </span>
        </span>
      </div>
      <span className={`font-serif text-lg pr-4 shrink-0 ${selected ? "text-paper" : "text-ink"}`}>
        ₹{service.price.toLocaleString("en-IN")}
      </span>
    </button>
  );
}
