"use client";

import { Staff } from "@/lib/types";

type Props = {
  staff: Staff;
  onEdit: (staff: Staff) => void;
  onToggleActive: (id: string, is_active: boolean) => void;
  onDelete: (id: string) => void;
};

export function StaffRow({ staff, onEdit, onToggleActive, onDelete }: Props) {
  return (
    <div className="flex items-center justify-between px-6 md:px-12 py-4 border-b border-line">
      <div className="min-w-0">
        <p className="font-serif text-lg truncate">{staff.name}</p>
        <p className="text-sm text-muted">
          {staff.role || "—"}
          {staff.phone ? ` · ${staff.phone}` : ""}
        </p>
      </div>

      <div className="flex items-center gap-4 shrink-0">
        <button
          onClick={() => onToggleActive(staff.id, !staff.is_active)}
          className={`text-xs uppercase tracking-widest2 px-3 py-1 border ${
            staff.is_active
              ? "border-ink text-ink"
              : "border-line text-muted"
          }`}
        >
          {staff.is_active ? "Active" : "Inactive"}
        </button>

        <button
          onClick={() => onEdit(staff)}
          className="text-xs uppercase tracking-widest2 text-muted hover:text-ink transition-colors"
        >
          Edit
        </button>

        <button
          onClick={() => {
            if (confirm(`Remove ${staff.name}?`)) onDelete(staff.id);
          }}
          className="text-xs uppercase tracking-widest2 text-red-600 hover:opacity-70 transition-opacity"
        >
          Delete
        </button>
      </div>
    </div>
  );
}
