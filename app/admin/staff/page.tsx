"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import { Staff } from "@/lib/types";
import { StaffRow } from "@/components/StaffRow";
import { StaffForm } from "@/components/StaffForm";

export default function AdminStaffPage() {
  const [staff, setStaff] = useState<Staff[]>([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Staff | null>(null);

  async function loadStaff() {
    setLoading(true);
    const { data } = await supabase
      .from("staff")
      .select("*")
      .order("sort_order")
      .order("name");
    if (data) setStaff(data as Staff[]);
    setLoading(false);
  }

  useEffect(() => {
    loadStaff();
  }, []);

  function openAdd() {
    setEditing(null);
    setFormOpen(true);
  }

  function openEdit(s: Staff) {
    setEditing(s);
    setFormOpen(true);
  }

  async function handleSave(values: { name: string; phone: string | null; role: string | null }) {
    if (editing) {
      const { error } = await supabase.from("staff").update(values).eq("id", editing.id);
      if (error) throw error;
    } else {
      const { error } = await supabase.from("staff").insert(values);
      if (error) throw error;
    }
    setFormOpen(false);
    setEditing(null);
    loadStaff();
  }

  async function handleToggleActive(id: string, is_active: boolean) {
    setStaff((prev) => prev.map((s) => (s.id === id ? { ...s, is_active } : s)));
    const { error } = await supabase.from("staff").update({ is_active }).eq("id", id);
    if (error) loadStaff();
  }

  async function handleDelete(id: string) {
    setStaff((prev) => prev.filter((s) => s.id !== id));
    const { error } = await supabase.from("staff").delete().eq("id", id);
    if (error) loadStaff();
  }

  return (
    <main>
      <div className="flex items-center justify-between px-6 md:px-12 py-8 border-b border-line">
        <h1 className="font-serif text-4xl italic">Staff</h1>
        <button
          onClick={openAdd}
          className="bg-ink text-paper px-6 py-3 text-xs uppercase tracking-widest2 hover:opacity-90 transition-opacity"
        >
          Add staff
        </button>
      </div>

      {loading && <p className="px-8 py-12 text-muted text-sm">Loading…</p>}

      {!loading && staff.length === 0 && (
        <p className="px-8 py-12 text-muted text-sm font-serif italic">
          No staff added yet.
        </p>
      )}

      {!loading &&
        staff.map((s) => (
          <StaffRow
            key={s.id}
            staff={s}
            onEdit={openEdit}
            onToggleActive={handleToggleActive}
            onDelete={handleDelete}
          />
        ))}

      {formOpen && (
        <StaffForm
          initial={editing}
          onCancel={() => {
            setFormOpen(false);
            setEditing(null);
          }}
          onSave={handleSave}
        />
      )}
    </main>
  );
}
