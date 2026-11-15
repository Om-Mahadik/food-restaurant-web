"use client";

import { Edit2, MoreHorizontal, Trash2 } from "lucide-react";

import type { Zone } from "../types/table";

interface ZoneCardProps {
  zone: Zone;
  tableCount: number;
  onEdit: (zone: Zone) => void;
  onDelete: (zone: Zone) => void;
}

export default function ZoneCard({
  zone,
  tableCount,
  onEdit,
  onDelete,
}: ZoneCardProps) {
  return (
    <div className="group rounded-xl border border-[#E7E7E7] bg-white p-4 transition hover:border-[#D8D8D8] hover:shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="truncate text-sm font-semibold text-[#1D1D1D]">
              {zone.name}
            </h3>

            {!zone.isActive && (
              <span className="rounded-full bg-[#F2F2F2] px-2 py-0.5 text-[9px] font-medium text-[#999999]">
                Inactive
              </span>
            )}
          </div>

          <p className="mt-1 line-clamp-2 text-[11px] text-[#999999]">
            {zone.description || "No description"}
          </p>
        </div>

        <details className="group/actions relative shrink-0">
          <summary className="flex h-7 w-7 cursor-pointer list-none items-center justify-center rounded-md text-[#999999] transition hover:bg-[#F4F4F4] hover:text-[#333333]">
            <MoreHorizontal size={16} strokeWidth={1.8} />
          </summary>

          <div className="absolute right-0 top-8 z-30 w-32 rounded-lg border border-[#E5E5E5] bg-white p-1 shadow-lg">
            <button
              type="button"
              onClick={() => onEdit(zone)}
              className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-xs text-[#444444] transition hover:bg-[#F5F5F5]"
            >
              <Edit2 size={13} />
              Edit
            </button>

            <div className="my-1 h-px bg-[#EEEEEE]" />

            <button
              type="button"
              onClick={() => onDelete(zone)}
              className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-xs text-[#D44A4A] transition hover:bg-[#FFF3F3]"
            >
              <Trash2 size={13} />
              Delete
            </button>
          </div>
        </details>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-[#EEEEEE] pt-3">
        <span className="text-[11px] text-[#777777]">
          {tableCount} {tableCount === 1 ? "table" : "tables"}
        </span>

        <span
          className={[
            "rounded-full px-2 py-1 text-[10px] font-medium",
            zone.isActive
              ? "bg-[#F1F7F2] text-[#4D8757]"
              : "bg-[#F3F3F3] text-[#999999]",
          ].join(" ")}
        >
          {zone.isActive ? "Active" : "Inactive"}
        </span>
      </div>
    </div>
  );
}
