"use client";

import { AlertTriangle, RefreshCw, X } from "lucide-react";

import type { Table } from "../types/table";

interface RegenerateQrDialogProps {
  table: Table | null;
  loading: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function RegenerateQrDialog({
  table,
  loading,
  onConfirm,
  onCancel,
}: RegenerateQrDialogProps) {
  if (!table) return null;

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/35 p-5">
      <button
        type="button"
        aria-label="Close"
        className="absolute inset-0 cursor-default"
        onClick={loading ? undefined : onCancel}
      />

      <div className="relative z-10 w-full max-w-md rounded-2xl border border-[#E5E5E5] bg-white shadow-2xl">
        <div className="flex items-start justify-between px-5 pt-5">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#FFF3E9] text-[#C66A2B]">
              <AlertTriangle size={18} strokeWidth={1.8} />
            </div>

            <div>
              <h2 className="text-sm font-semibold text-[#222222]">
                Regenerate QR code?
              </h2>

              <p className="mt-1 text-[11px] text-[#999999]">
                {table.name || table.tableCode} ·{" "}
                {table.zone?.name || "Unassigned"}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            className="text-[#999999] hover:text-[#333333] disabled:opacity-40"
          >
            <X size={16} />
          </button>
        </div>

        <div className="px-5 py-5">
          <div className="rounded-lg border border-[#F0D2D2] bg-[#FFF8F8] px-4 py-3">
            <p className="text-xs font-medium text-[#9F4141]">
              The current QR code will stop working immediately.
            </p>

            <p className="mt-1.5 text-[11px] leading-5 text-[#A85A5A]">
              Any printed, displayed, or shared copies of the current QR code
              will become invalid. You will need to download or print the new QR
              code for this table.
            </p>
          </div>

          <p className="mt-4 text-[11px] leading-5 text-[#888888]">
            This action cannot be undone.
          </p>
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-[#EEEEEE] px-5 py-4">
          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            className="rounded-lg border border-[#E1E1E1] px-3.5 py-2 text-xs font-medium text-[#555555] hover:bg-[#F6F6F6] disabled:opacity-40"
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            className="inline-flex items-center gap-2 rounded-lg bg-[#B94A48] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#A6403E] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw size={13} className={loading ? "animate-spin" : ""} />

            {loading ? "Regenerating..." : "Regenerate QR"}
          </button>
        </div>
      </div>
    </div>
  );
}
