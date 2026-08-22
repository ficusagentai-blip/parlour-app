"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import { Service } from "@/lib/types";
import { ServiceForm } from "@/components/ServiceForm";

export default function AdminServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | "new" | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  async function loadServices() {
    setLoading(true);
    const { data } = await supabase.from("services").select("*").order("sort_order");
    if (data) setServices(data as Service[]);
    setLoading(false);
  }

  useEffect(() => {
    loadServices();
  }, []);

  async function handleSave(payload: Omit<Service, "id" | "sort_order">) {
    if (editingId === "new") {
      const maxSort = services.reduce((max, s) => Math.max(max, s.sort_order), 0);
      await supabase.from("services").insert({ ...payload, sort_order: maxSort + 1 });
    } else if (editingId) {
      await supabase.from("services").update(payload).eq("id", editingId);
    }
    setEditingId(null);
    loadServices();
  }

  async function handleDelete(id: string) {
    await supabase.from("services").delete().eq("id", id);
    setDeleteConfirmId(null);
    loadServices();
  }

  async function toggleActive(service: Service) {
    setServices((prev) =>
      prev.map((s) => (s.id === service.id ? { ...s, is_active: !s.is_active } : s))
    );
    await supabase.from("services").update({ is_active: !service.is_active }).eq("id", service.id);
  }

  const editingService = editingId && editingId !== "new" ? services.find((s) => s.id === editingId) : null;

  return (
    <main className="px-6 md:px-12 py-8">
      <div className="flex items-center justify-between mb-6">
        <p className="text-xs uppercase tracking-widest2 text-muted">
          {services.length} service{services.length !== 1 ? "s" : ""}
        </p>
        {editingId === null && (
          <button
            onClick={() => setEditingId("new")}
            className="bg-ink text-paper px-5 py-3 text-xs uppercase tracking-widest2 hover:opacity-90 transition-opacity"
          >
            + Add service
          </button>
        )}
      </div>

      {editingId === "new" && (
        <div className="mb-6">
          <ServiceForm initial={null} onSave={handleSave} onCancel={() => setEditingId(null)} />
        </div>
      )}

      {loading && <p className="text-muted text-sm">Loading…</p>}

      {!loading && (
        <div className="border-t border-line">
          {services.map((service) =>
            editingId === service.id ? (
              <div key={service.id} className="py-4 border-b border-line">
                <ServiceForm
                  initial={service}
                  onSave={handleSave}
                  onCancel={() => setEditingId(null)}
                />
              </div>
            ) : (
              <div
                key={service.id}
                className={`flex items-center justify-between gap-4 py-4 border-b border-line ${
                  !service.is_active ? "opacity-40" : ""
                }`}
              >
                <div className="flex-1 min-w-0">
                  <p className="font-serif text-lg">{service.name}</p>
                  <p className="text-xs text-muted uppercase tracking-widest2">
                    {service.category} · {service.duration_minutes} min
                  </p>
                </div>
                <p className="font-serif text-lg shrink-0">₹{service.price.toLocaleString("en-IN")}</p>
                <div className="flex gap-2 shrink-0">
                  <button
                    onClick={() => toggleActive(service)}
                    className="text-xs uppercase tracking-widest2 border border-line px-3 py-2 hover:border-ink transition-colors"
                  >
                    {service.is_active ? "Hide" : "Show"}
                  </button>
                  <button
                    onClick={() => setEditingId(service.id)}
                    className="text-xs uppercase tracking-widest2 border border-line px-3 py-2 hover:border-ink transition-colors"
                  >
                    Edit
                  </button>
                  {deleteConfirmId === service.id ? (
                    <button
                      onClick={() => handleDelete(service.id)}
                      className="text-xs uppercase tracking-widest2 bg-red-600 text-white px-3 py-2"
                    >
                      Confirm?
                    </button>
                  ) : (
                    <button
                      onClick={() => setDeleteConfirmId(service.id)}
                      className="text-xs uppercase tracking-widest2 border border-line px-3 py-2 hover:border-ink transition-colors"
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>
            )
          )}
        </div>
      )}
    </main>
  );
}
