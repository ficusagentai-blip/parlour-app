"use client";

import { useState } from "react";
import { Service } from "@/lib/types";

const CATEGORIES = ["Hair", "Skin", "Nails", "Makeup", "General"];

export function ServiceForm({
  initial,
  onSave,
  onCancel,
}: {
  initial: Partial<Service> | null;
  onSave: (data: Omit<Service, "id" | "sort_order">) => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState(initial?.name || "");
  const [category, setCategory] = useState(initial?.category || CATEGORIES[0]);
  const [duration, setDuration] = useState(initial?.duration_minutes?.toString() || "30");
  const [price, setPrice] = useState(initial?.price?.toString() || "");
  const [isActive, setIsActive] = useState(initial?.is_active ?? true);
  const [error, setError] = useState<string | null>(null);

  function handleSave() {
    if (!name.trim()) {
      setError("Enter a service name");
      return;
    }
    const durationNum = parseInt(duration, 10);
    const priceNum = parseFloat(price);
    if (!durationNum || durationNum <= 0) {
      setError("Enter a valid duration");
      return;
    }
    if (isNaN(priceNum) || priceNum < 0) {
      setError("Enter a valid price");
      return;
    }
    onSave({
      name: name.trim(),
      category,
      duration_minutes: durationNum,
      price: priceNum,
      is_active: isActive,
    });
  }

  return (
    <div className="border border-ink p-6 space-y-4 bg-paper">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs uppercase tracking-widest2 text-muted mb-2">Service name</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Hot towel shave"
            className="w-full border-b border-line focus:border-ink outline-none py-2 bg-transparent font-serif text-lg"
          />
        </div>
        <div>
          <label className="block text-xs uppercase tracking-widest2 text-muted mb-2">Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full border-b border-line focus:border-ink outline-none py-2 bg-transparent font-serif text-lg"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs uppercase tracking-widest2 text-muted mb-2">Duration (min)</label>
          <input
            value={duration}
            onChange={(e) => setDuration(e.target.value.replace(/\D/g, ""))}
            inputMode="numeric"
            className="w-full border-b border-line focus:border-ink outline-none py-2 bg-transparent font-serif text-lg"
          />
        </div>
        <div>
          <label className="block text-xs uppercase tracking-widest2 text-muted mb-2">Price (₹)</label>
          <input
            value={price}
            onChange={(e) => setPrice(e.target.value.replace(/[^\d.]/g, ""))}
            inputMode="decimal"
            className="w-full border-b border-line focus:border-ink outline-none py-2 bg-transparent font-serif text-lg"
          />
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} />
        Active (visible to customers)
      </label>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="flex gap-3 pt-2">
        <button
          onClick={handleSave}
          className="bg-ink text-paper px-6 py-3 text-xs uppercase tracking-widest2 hover:opacity-90 transition-opacity"
        >
          Save
        </button>
        <button
          onClick={onCancel}
          className="border border-line px-6 py-3 text-xs uppercase tracking-widest2 hover:border-ink transition-colors"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
