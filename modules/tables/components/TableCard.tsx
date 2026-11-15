"use client";

import { Edit2, MoreHorizontal, QrCode, Users } from "lucide-react";

import type { Table } from "../types/table";

interface TableCardProps {
  table: Table;
  onEdit: (table: Table) => void;
  onQr: (table: Table) => void;
  onDelete: (table: Table) => void;
}

function TableVisual({ table }: { table: Table }) {
  const capacity = Math.max(1, table.capacity);

  const topSeats = Math.ceil(capacity / 2);
  const bottomSeats = Math.floor(capacity / 2);

  const renderSeats = (count: number, position: "top" | "bottom") => {
    return (
      <div
        className={[
          "flex items-center justify-center gap-2",
          position === "top" ? "pb-2" : "pt-2",
        ].join(" ")}
      >
        {Array.from({ length: count }).map((_, index) => (
          <div
            key={`${position}-${index}`}
            className="h-3.5 w-7 rounded-md border border-[#D8D8D8] bg-[#F4F4F4]"
          />
        ))}
      </div>
    );
  };

  return (
    <div className="flex min-h-[150px] items-center justify-center">
      <div className="flex flex-col items-center">
        {/* Top chairs */}
        {renderSeats(topSeats, "top")}

        {/* Table */}
        <div className="flex h-16 min-w-28 items-center justify-center rounded-xl border border-[#D2D2D2] bg-white shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
          <span className="text-lg font-semibold tracking-tight text-[#333333]">
            {table.tableCode.replace(/\D/g, "") || table.tableCode}
          </span>
        </div>

        {/* Bottom chairs */}
        {renderSeats(bottomSeats, "bottom")}
      </div>
    </div>
  );
}

export default function TableCard({
  table,
  onEdit,
  onQr,
  onDelete,
}: TableCardProps) {
  return (
    <div className="group relative rounded-xl border border-[#E7E7E7] bg-white p-4 transition hover:border-[#D8D8D8] hover:shadow-sm">
      {/* Top */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold text-[#1D1D1D]">
              {table.name || table.tableCode}
            </h3>

            {!table.isActive && (
              <span className="rounded-full bg-[#F2F2F2] px-2 py-0.5 text-[9px] font-medium text-[#999999]">
                Inactive
              </span>
            )}
          </div>

          {table.name && (
            <p className="mt-0.5 text-[10px] text-[#999999]">
              {table.tableCode}
            </p>
          )}
        </div>

        {/* Actions */}
        <details className="group/actions relative">
          <summary className="flex h-7 w-7 cursor-pointer list-none items-center justify-center rounded-md text-[#999999] transition hover:bg-[#F4F4F4] hover:text-[#333333]">
            <MoreHorizontal size={16} strokeWidth={1.8} />
          </summary>

          <div className="absolute right-0 top-8 z-30 w-32 rounded-lg border border-[#E5E5E5] bg-white p-1 shadow-lg">
            <button
              type="button"
              onClick={() => onEdit(table)}
              className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-xs text-[#444444] transition hover:bg-[#F5F5F5]"
            >
              <Edit2 size={13} />
              Edit
            </button>

            <button
              type="button"
              onClick={() => onQr(table)}
              className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-xs text-[#444444] transition hover:bg-[#F5F5F5]"
            >
              <QrCode size={13} />
              QR Code
            </button>

            <div className="my-1 h-px bg-[#EEEEEE]" />

            <button
              type="button"
              onClick={() => onDelete(table)}
              className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-xs text-[#D44A4A] transition hover:bg-[#FFF3F3]"
            >
              Delete
            </button>
          </div>
        </details>
      </div>

      {/* Restaurant table visual */}
      <div className="my-4">
        <TableVisual table={table} />
      </div>

      {/* Details */}
      <div className="flex items-center justify-between border-t border-[#EEEEEE] pt-3">
        <div className="flex items-center gap-1.5 text-[11px] text-[#777777]">
          <Users size={13} strokeWidth={1.7} />
          {table.capacity} {table.capacity === 1 ? "seat" : "seats"}
        </div>

        <button
          type="button"
          onClick={() => onQr(table)}
          className={[
            "inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[10px] font-medium transition",
            table.qrEnabled
              ? "bg-[#F1F7F2] text-[#4D8757] hover:bg-[#E8F2E9]"
              : "bg-[#F3F3F3] text-[#999999] hover:bg-[#EAEAEA]",
          ].join(" ")}
        >
          <QrCode size={12} strokeWidth={1.8} />
          {table.qrEnabled ? "QR Active" : "QR Disabled"}
        </button>
      </div>
    </div>
  );
}
