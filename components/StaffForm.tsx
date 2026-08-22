"use client";

import { useEffect, useState } from "react";
import { Staff } from "@/lib/types";

type Props = {
  initial?: Staff | null; // null/undefined = adding new staff
  onCancel: () => void;
  onSave: (values: {
    name: string;
    phone: string | null;
    role: string | null;
  }) => Promise<void>;
};

export function StaffForm({ initial, onCancel, onSave }: Props) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setName(initial?.name || "");
    setPhone(initial?.phone || "");
    setRole(initial?.role || "");
  }, [initial]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setError("Name is required");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await onSave({
        name: name.trim(),
        phone: phone.trim() || null,
        role: role.trim() || null,
      });
    } catch {
      setError("Something went wrong. Please try again.");
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center px-6 z-50">
      <form
        onSubmit={handleSubmit}
        className="bg-paper w-full max-w-md p-8 space-y-6"
      >
        <h2 className="font-serif text-2xl italic">
          {initial ? "Edit staff" : "Add staff"}
        </h2>

        <div>
          <label className="block text-xs uppercase tracking-widest2 text-muted mb-2">
            Full name
          </label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Anjali Patil"
            className="w-full border-b border-line focus:border-ink outline-none py-2 bg-transparent font-serif text-lg"
            autoFocus
          />
        </div>

        <div>
          <label className="block text-xs uppercase tracking-widest2 text-muted mb-2">
            Phone <span className="normal-case text-muted/70">(optional)</span>
          </label>
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
            placeholder="9876543210"
            inputMode="numeric"
            className="w-full border-b border-line focus:border-ink outline-none py-2 bg-transparent font-serif text-lg"
          />
        </div>

        <div>
          <label className="block text-xs uppercase tracking-widest2 text-muted mb-2">
            Role <span className="normal-case text-muted/70">(optional)</span>
          </label>
          <input
            value={role}
            onChange={(e) => setRole(e.target.value)}
            placeholder="Hair Stylist"
            className="w-full border-b border-line focus:border-ink outline-none py-2 bg-transparent font-serif text-lg"
          />
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <div className="flex gap-4 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 border border-line py-3 text-xs uppercase tracking-widest2 hover:border-ink transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="flex-1 bg-ink text-paper py-3 text-xs uppercase tracking-widest2 disabled:opacity-50 hover:opacity-90 transition-opacity"
          >
            {saving ? "Saving…" : "Save"}
          </button>
        </div>
      </form>
    </div>
  );
}
