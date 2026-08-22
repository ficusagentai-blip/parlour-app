"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase/client";
import { Service } from "@/lib/types";
import { ServiceRow } from "@/components/ServiceRow";

export default function BookPage() {
  const router = useRouter();
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>("All");

  useEffect(() => {
    async function load() {
      const { data, error } = await supabase
        .from("services")
        .select("*")
        .eq("is_active", true)
        .order("sort_order", { ascending: true });

      if (!error && data) setServices(data as Service[]);
      setLoading(false);
    }
    load();
  }, []);

  const categories = useMemo(() => {
    const set = new Set(services.map((s) => s.category));
    return ["All", ...Array.from(set)];
  }, [services]);

  const visibleServices = useMemo(() => {
    if (activeCategory === "All") return services;
    return services.filter((s) => s.category === activeCategory);
  }, [services, activeCategory]);

  const selected = services.filter((s) => selectedIds.includes(s.id));
  const totalMinutes = selected.reduce((sum, s) => sum + s.duration_minutes, 0);
  const totalPrice = selected.reduce((sum, s) => sum + Number(s.price), 0);

  function toggle(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  function proceed() {
    sessionStorage.setItem("selectedServiceIds", JSON.stringify(selectedIds));
    router.push("/book/schedule");
  }

  return (
    <main className="min-h-screen">
      {/* Header */}
      <header className="border-b border-line px-6 md:px-12 py-8">
        <p className="text-xs uppercase tracking-widest2 text-muted mb-2">Reserve a slot</p>
        <h1 className="font-serif text-4xl md:text-5xl italic">The Menu</h1>
      </header>

      <div className="md:flex">
        {/* Service list */}
        <div className="flex-1 border-r border-line">
          {/* Category filter */}
          <div className="flex gap-6 px-4 md:px-8 pt-6 pb-2 overflow-x-auto border-b border-line">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`text-xs uppercase tracking-widest2 pb-3 whitespace-nowrap border-b-2 transition-colors ${
                  activeCategory === cat
                    ? "border-ink text-ink"
                    : "border-transparent text-muted hover:text-ink"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {loading ? (
            <p className="px-8 py-12 text-muted text-sm">Loading services…</p>
          ) : (
            <div>
              {visibleServices.map((service) => (
                <ServiceRow
                  key={service.id}
                  service={service}
                  selected={selectedIds.includes(service.id)}
                  onToggle={toggle}
                />
              ))}
            </div>
          )}
        </div>

        {/* Slip summary — signature element */}
        <aside className="md:w-80 shrink-0 px-6 md:px-8 py-8 sticky top-0 h-fit">
          <p className="text-xs uppercase tracking-widest2 text-muted mb-4">Your slip</p>

          {selected.length === 0 ? (
            <p className="text-sm text-muted font-serif italic">Nothing selected yet.</p>
          ) : (
            <ul className="space-y-2 mb-6">
              {selected.map((s) => (
                <li key={s.id} className="flex justify-between text-sm">
                  <span>{s.name}</span>
                  <span className="text-muted">₹{s.price.toLocaleString("en-IN")}</span>
                </li>
              ))}
            </ul>
          )}

          <div className="border-t border-ink pt-4 space-y-1">
            <div className="flex justify-between text-xs uppercase tracking-widest2 text-muted">
              <span>Duration</span>
              <span>{totalMinutes} min</span>
            </div>
            <div className="flex justify-between font-serif text-2xl">
              <span>Total</span>
              <span>₹{totalPrice.toLocaleString("en-IN")}</span>
            </div>
          </div>

          <button
            onClick={proceed}
            disabled={selected.length === 0}
            className="w-full mt-8 bg-ink text-paper py-4 text-xs uppercase tracking-widest2 disabled:opacity-30 disabled:cursor-not-allowed hover:opacity-90 transition-opacity"
          >
            Choose date &amp; time →
          </button>
        </aside>
      </div>
    </main>
  );
}
