"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import { BlockedSlot, BusinessHours } from "@/lib/types";
import { HoursRow } from "@/components/HoursRow";

function formatDisplayDate(dateStr: string) {
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
}

export default function AdminHoursPage() {
  const [hours, setHours] = useState<BusinessHours[]>([]);
  const [blocks, setBlocks] = useState<BlockedSlot[]>([]);
  const [loading, setLoading] = useState(true);

  const [blockDate, setBlockDate] = useState("");
  const [blockWholeDay, setBlockWholeDay] = useState(true);
  const [blockStart, setBlockStart] = useState("13:00");
  const [blockEnd, setBlockEnd] = useState("14:00");
  const [blockReason, setBlockReason] = useState("");
  const [blockError, setBlockError] = useState<string | null>(null);

  async function loadData() {
    setLoading(true);
    const [hoursRes, blocksRes] = await Promise.all([
      supabase.from("business_hours").select("*").order("weekday"),
      supabase.from("blocked_slots").select("*").order("blocked_date"),
    ]);
    if (hoursRes.data) setHours(hoursRes.data as BusinessHours[]);
    if (blocksRes.data) setBlocks(blocksRes.data as BlockedSlot[]);
    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, []);

  async function saveHours(id: string, data: Partial<BusinessHours>) {
    setHours((prev) => prev.map((h) => (h.id === id ? { ...h, ...data } : h)));
    await supabase.from("business_hours").update(data).eq("id", id);
  }

  async function addBlock() {
    if (!blockDate) {
      setBlockError("Pick a date");
      return;
    }
    setBlockError(null);
    await supabase.from("blocked_slots").insert({
      blocked_date: blockDate,
      start_time: blockWholeDay ? null : blockStart + ":00",
      end_time: blockWholeDay ? null : blockEnd + ":00",
      reason: blockReason.trim() || null,
    });
    setBlockDate("");
    setBlockReason("");
    loadData();
  }

  async function removeBlock(id: string) {
    await supabase.from("blocked_slots").delete().eq("id", id);
    loadData();
  }

  return (
    <main className="px-6 md:px-12 py-8 space-y-12">
      {/* Weekly hours */}
      <section>
        <p className="text-xs uppercase tracking-widest2 text-muted mb-4">Weekly hours</p>
        {loading ? (
          <p className="text-muted text-sm">Loading…</p>
        ) : (
          <div className="border-t border-line">
            {hours.map((h) => (
              <HoursRow key={h.id} hours={h} onSave={saveHours} />
            ))}
          </div>
        )}
      </section>

      {/* Blocked dates / breaks */}
      <section>
        <p className="text-xs uppercase tracking-widest2 text-muted mb-4">Holidays & breaks</p>

        <div className="border border-line p-6 space-y-4 max-w-lg mb-6">
          <div>
            <label className="block text-xs uppercase tracking-widest2 text-muted mb-2">Date</label>
            <input
              type="date"
              value={blockDate}
              onChange={(e) => setBlockDate(e.target.value)}
              className="w-full border-b border-line focus:border-ink outline-none py-2 bg-transparent text-sm"
            />
          </div>

          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={blockWholeDay}
              onChange={(e) => setBlockWholeDay(e.target.checked)}
            />
            Block whole day
          </label>

          {!blockWholeDay && (
            <div className="flex gap-4">
              <div>
                <label className="block text-xs uppercase tracking-widest2 text-muted mb-2">From</label>
                <input
                  type="time"
                  value={blockStart}
                  onChange={(e) => setBlockStart(e.target.value)}
                  className="border-b border-line focus:border-ink outline-none py-2 bg-transparent text-sm"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-widest2 text-muted mb-2">To</label>
                <input
                  type="time"
                  value={blockEnd}
                  onChange={(e) => setBlockEnd(e.target.value)}
                  className="border-b border-line focus:border-ink outline-none py-2 bg-transparent text-sm"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs uppercase tracking-widest2 text-muted mb-2">
              Reason <span className="normal-case text-muted/70">(optional)</span>
            </label>
            <input
              value={blockReason}
              onChange={(e) => setBlockReason(e.target.value)}
              placeholder="Diwali holiday"
              className="w-full border-b border-line focus:border-ink outline-none py-2 bg-transparent text-sm"
            />
          </div>

          {blockError && <p className="text-sm text-red-600">{blockError}</p>}

          <button
            onClick={addBlock}
            className="bg-ink text-paper px-6 py-3 text-xs uppercase tracking-widest2 hover:opacity-90 transition-opacity"
          >
            Add block
          </button>
        </div>

        {!loading && blocks.length === 0 && (
          <p className="text-sm text-muted font-serif italic">No holidays or breaks scheduled.</p>
        )}

        {!loading && blocks.length > 0 && (
          <div className="border-t border-line">
            {blocks.map((b) => (
              <div key={b.id} className="flex items-center justify-between gap-4 py-3 border-b border-line">
                <div>
                  <p className="text-sm">
                    {formatDisplayDate(b.blocked_date)}
                    {b.start_time && b.end_time && (
                      <span className="text-muted"> · {b.start_time.slice(0, 5)}–{b.end_time.slice(0, 5)}</span>
                    )}
                    {!b.start_time && <span className="text-muted"> · Whole day</span>}
                  </p>
                  {b.reason && <p className="text-xs text-muted">{b.reason}</p>}
                </div>
                <button
                  onClick={() => removeBlock(b.id)}
                  className="text-xs uppercase tracking-widest2 border border-line px-3 py-2 hover:border-ink transition-colors"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
