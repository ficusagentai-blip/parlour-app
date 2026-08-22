"use client";

import { useState } from "react";
import { BusinessHours } from "@/lib/types";

const WEEKDAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export function HoursRow({
  hours,
  onSave,
}: {
  hours: BusinessHours;
  onSave: (id: string, data: Partial<BusinessHours>) => void;
}) {
  const [open, setOpen] = useState(hours.open_time.slice(0, 5));
  const [close, setClose] = useState(hours.close_time.slice(0, 5));
  const [closed, setClosed] = useState(hours.is_closed);
  const [interval, setInterval] = useState(hours.slot_interval_minutes.toString());
  const [dirty, setDirty] = useState(false);

  function markDirty() {
    setDirty(true);
  }

  function save() {
    onSave(hours.id, {
      open_time: open + ":00",
      close_time: close + ":00",
      is_closed: closed,
      slot_interval_minutes: parseInt(interval, 10) || 30,
    });
    setDirty(false);
  }

  return (
    <div className="flex flex-col md:flex-row md:items-center gap-3 md:gap-6 py-4 border-b border-line">
      <div className="md:w-32 shrink-0">
        <p className="font-serif text-lg">{WEEKDAY_NAMES[hours.weekday]}</p>
      </div>

      <label className="flex items-center gap-2 text-sm shrink-0">
        <input
          type="checkbox"
          checked={closed}
          onChange={(e) => {
            setClosed(e.target.checked);
            markDirty();
          }}
        />
        Closed
      </label>

      {!closed && (
        <>
          <div className="flex items-center gap-2">
            <label className="text-xs uppercase tracking-widest2 text-muted">Open</label>
            <input
              type="time"
              value={open}
              onChange={(e) => {
                setOpen(e.target.value);
                markDirty();
              }}
              className="border-b border-line focus:border-ink outline-none py-1 bg-transparent text-sm"
            />
          </div>
          <div className="flex items-center gap-2">
            <label className="text-xs uppercase tracking-widest2 text-muted">Close</label>
            <input
              type="time"
              value={close}
              onChange={(e) => {
                setClose(e.target.value);
                markDirty();
              }}
              className="border-b border-line focus:border-ink outline-none py-1 bg-transparent text-sm"
            />
          </div>
          <div className="flex items-center gap-2">
            <label className="text-xs uppercase tracking-widest2 text-muted">Slot (min)</label>
            <input
              value={interval}
              onChange={(e) => {
                setInterval(e.target.value.replace(/\D/g, ""));
                markDirty();
              }}
              inputMode="numeric"
              className="w-14 border-b border-line focus:border-ink outline-none py-1 bg-transparent text-sm"
            />
          </div>
        </>
      )}

      {dirty && (
        <button
          onClick={save}
          className="text-xs uppercase tracking-widest2 bg-ink text-paper px-4 py-2 hover:opacity-90 transition-opacity ml-auto"
        >
          Save
        </button>
      )}
    </div>
  );
}
