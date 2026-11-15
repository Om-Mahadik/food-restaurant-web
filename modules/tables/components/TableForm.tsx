"use client";

import { useEffect, useMemo, useState } from "react";
import { X, Users } from "lucide-react";

import type {
  CreateTablePayload,
  Table,
  UpdateTablePayload,
  Zone,
} from "../types/table";

interface TableFormProps {
  table?: Table | null;
  zones: Zone[];
  loading?: boolean;
  onSubmit: (data: CreateTablePayload | UpdateTablePayload) => Promise<void>;
  onCancel: () => void;
}

export default function TableForm({
  table,
  zones,
  loading = false,
  onSubmit,
  onCancel,
}: TableFormProps) {
  const [tableCode, setTableCode] = useState("");
  const [name, setName] = useState("");
  const [zoneId, setZoneId] = useState("");
  const [capacity, setCapacity] = useState("2");
  const [qrEnabled, setQrEnabled] = useState(true);

  const [formError, setFormError] = useState("");

  const isEditing = Boolean(table);

  useEffect(() => {
    if (table) {
      setTableCode(table.tableCode ?? "");
      setName(table.name ?? "");
      setZoneId(table.zoneId ?? "");
      setCapacity(String(table.capacity ?? 2));
      setQrEnabled(table.qrEnabled ?? true);
    } else {
      setTableCode("");
      setName("");
      setZoneId(zones[0]?._id ?? "");
      setCapacity("2");
      setQrEnabled(true);
    }

    setFormError("");
  }, [table, zones]);

  const selectedZone = useMemo(
    () => zones.find((zone) => zone._id === zoneId),
    [zones, zoneId],
  );

  const previewCapacity = Math.min(Math.max(Number(capacity) || 1, 1), 12);

  function getChairPosition(index: number, total: number) {
    const angle = (360 / total) * index - 90;
    const radius = 92;

    const radians = (angle * Math.PI) / 180;

    return {
      left: `calc(50% + ${Math.cos(radians) * radius}px)`,
      top: `calc(50% + ${Math.sin(radians) * radius}px)`,
    };
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const normalizedCode = tableCode.trim();
    const normalizedName = name.trim();
    const parsedCapacity = Number(capacity);

    if (!normalizedCode) {
      setFormError("Table code is required.");
      return;
    }

    if (!zoneId) {
      setFormError("Please select a zone.");
      return;
    }

    if (!Number.isInteger(parsedCapacity) || parsedCapacity < 1) {
      setFormError("Capacity must be at least 1.");
      return;
    }

    try {
      setFormError("");

      await onSubmit({
        tableCode: normalizedCode,
        name: normalizedName,
        zoneId,
        capacity: parsedCapacity,
        qrEnabled,
      });
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : "Failed to save table",
      );
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-4 py-6 backdrop-blur-[2px]">
      <div className="flex max-h-[92vh] w-full max-w-4xl overflow-hidden rounded-2xl border border-[#E6E6E6] bg-white shadow-2xl">
        {/* LEFT — LIVE TABLE PREVIEW */}
        <div className="hidden w-[42%] shrink-0 border-r border-[#EEEEEE] bg-[#FAFAFA] p-7 md:flex md:flex-col">
          <div>
            <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-[#AAAAAA]">
              Table Preview
            </p>

            <h3 className="mt-1 text-sm font-semibold text-[#222222]">
              {name.trim() || tableCode.trim() || "New Table"}
            </h3>

            <p className="mt-1 text-[11px] text-[#999999]">
              {selectedZone?.name || "Select a zone"} · {previewCapacity}{" "}
              {previewCapacity === 1 ? "seat" : "seats"}
            </p>
          </div>

          {/* Table visual */}
          <div className="relative flex min-h-[350px] flex-1 items-center justify-center">
            {/* subtle floor area */}
            <div className="absolute h-[270px] w-[270px] rounded-full border border-dashed border-[#E3E3E3]" />

            {/* chairs */}
            {Array.from({ length: previewCapacity }).map((_, index) => {
              const position = getChairPosition(index, previewCapacity);

              return (
                <div
                  key={index}
                  className="absolute flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center"
                  style={{
                    left: position.left,
                    top: position.top,
                  }}
                >
                  <div className="h-7 w-7 rounded-[9px] border border-[#D8D8D8] bg-white shadow-sm" />
                </div>
              );
            })}

            {/* table */}
            <div className="relative z-10 flex h-32 w-32 items-center justify-center rounded-full border border-[#D3D3D3] bg-white shadow-sm">
              <div className="flex h-[108px] w-[108px] flex-col items-center justify-center rounded-full border border-[#EEEEEE] bg-[#FCFCFC]">
                <span className="text-xl font-semibold tracking-tight text-[#222222]">
                  {tableCode.replace(/\D/g, "") || "—"}
                </span>

                {name.trim() && (
                  <span className="mt-1 max-w-[80px] truncate text-[9px] text-[#999999]">
                    {name}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Preview information */}
          <div className="border-t border-[#E8E8E8] pt-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-[11px] text-[#777777]">
                <Users size={13} strokeWidth={1.7} />
                <span>
                  {previewCapacity} {previewCapacity === 1 ? "seat" : "seats"}
                </span>
              </div>

              <span
                className={[
                  "rounded-full px-2.5 py-1 text-[9px] font-medium",
                  qrEnabled
                    ? "bg-[#F1F7F2] text-[#4D8757]"
                    : "bg-[#F1F1F1] text-[#999999]",
                ].join(" ")}
              >
                {qrEnabled ? "QR Enabled" : "QR Disabled"}
              </span>
            </div>
          </div>
        </div>

        {/* RIGHT — FORM */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Header */}
          <div className="flex items-start justify-between border-b border-[#EEEEEE] px-6 py-5">
            <div>
              <h2 className="text-base font-semibold text-[#171717]">
                {isEditing ? "Edit table" : "Add table"}
              </h2>

              <p className="mt-1 text-xs text-[#999999]">
                {isEditing
                  ? "Update the configuration of this restaurant table."
                  : "Add a physical table to your restaurant."}
              </p>
            </div>

            <button
              type="button"
              onClick={onCancel}
              disabled={loading}
              className="flex h-8 w-8 items-center justify-center rounded-md text-[#999999] transition hover:bg-[#F5F5F5] hover:text-[#333333] disabled:opacity-50"
              title="Close"
            >
              <X size={16} strokeWidth={1.8} />
            </button>
          </div>

          {/* Form */}
          <form
            onSubmit={handleSubmit}
            className="min-h-0 flex-1 overflow-y-auto px-6 py-5"
          >
            <div className="space-y-5">
              {/* Table Code */}
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#444444]">
                  Table code
                </label>

                <input
                  type="text"
                  value={tableCode}
                  onChange={(event) => setTableCode(event.target.value)}
                  placeholder="e.g. T01"
                  disabled={loading}
                  className="h-10 w-full rounded-lg border border-[#E2E2E2] bg-white px-3 text-sm text-[#222222] outline-none transition placeholder:text-[#AAAAAA] focus:border-[#BBBBBB] focus:ring-2 focus:ring-[#111111]/5 disabled:bg-[#F7F7F7]"
                />

                <p className="mt-1.5 text-[10px] text-[#AAAAAA]">
                  A unique internal identifier for this table.
                </p>
              </div>

              {/* Display Name */}
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#444444]">
                  Display name
                  <span className="ml-1 font-normal text-[#AAAAAA]">
                    (optional)
                  </span>
                </label>

                <input
                  type="text"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="e.g. Window Table"
                  disabled={loading}
                  className="h-10 w-full rounded-lg border border-[#E2E2E2] bg-white px-3 text-sm text-[#222222] outline-none transition placeholder:text-[#AAAAAA] focus:border-[#BBBBBB] focus:ring-2 focus:ring-[#111111]/5 disabled:bg-[#F7F7F7]"
                />
              </div>

              {/* Zone + Capacity */}
              <div className="grid grid-cols-2 gap-4">
                {/* Zone */}
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#444444]">
                    Zone
                  </label>

                  <select
                    value={zoneId}
                    onChange={(event) => setZoneId(event.target.value)}
                    disabled={loading || zones.length === 0}
                    className="h-10 w-full rounded-lg border border-[#E2E2E2] bg-white px-3 text-sm text-[#222222] outline-none transition focus:border-[#BBBBBB] focus:ring-2 focus:ring-[#111111]/5 disabled:bg-[#F7F7F7]"
                  >
                    <option value="">Select zone</option>

                    {zones.map((zone) => (
                      <option key={zone._id} value={zone._id}>
                        {zone.name}
                      </option>
                    ))}
                  </select>

                  {zones.length === 0 && (
                    <p className="mt-1.5 text-[10px] text-[#B64A4A]">
                      Create a zone before adding a table.
                    </p>
                  )}
                </div>

                {/* Capacity */}
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#444444]">
                    Capacity
                  </label>

                  <input
                    type="number"
                    min="1"
                    max="12"
                    step="1"
                    value={capacity}
                    onChange={(event) => setCapacity(event.target.value)}
                    disabled={loading}
                    className="h-10 w-full rounded-lg border border-[#E2E2E2] bg-white px-3 text-sm text-[#222222] outline-none transition placeholder:text-[#AAAAAA] focus:border-[#BBBBBB] focus:ring-2 focus:ring-[#111111]/5 disabled:bg-[#F7F7F7]"
                  />

                  <p className="mt-1.5 text-[10px] text-[#AAAAAA]">
                    Preview supports up to 12 seats.
                  </p>
                </div>
              </div>

              {/* QR */}
              <div className="rounded-lg border border-[#E8E8E8] bg-[#FAFAFA] p-4">
                <label className="flex cursor-pointer items-start gap-3">
                  <input
                    type="checkbox"
                    checked={qrEnabled}
                    onChange={(event) => setQrEnabled(event.target.checked)}
                    disabled={loading}
                    className="mt-0.5 h-3.5 w-3.5 accent-black"
                  />

                  <div>
                    <p className="text-xs font-medium text-[#333333]">
                      Enable table QR
                    </p>

                    <p className="mt-1 text-[10px] leading-4 text-[#999999]">
                      Customers can scan this table&apos;s QR code to access the
                      restaurant customer experience.
                    </p>
                  </div>
                </label>
              </div>

              {/* QR Information */}
              {isEditing && table?.qrToken && (
                <div className="rounded-lg border border-[#E8E8E8] bg-[#FAFAFA] px-4 py-3">
                  <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-[#999999]">
                    QR status
                  </p>

                  <p className="mt-1 text-xs text-[#555555]">
                    {qrEnabled ? "QR code is enabled." : "QR code is disabled."}
                  </p>
                </div>
              )}

              {/* Error */}
              {formError && (
                <div className="rounded-lg border border-[#F0D2D2] bg-[#FFF7F7] px-3.5 py-3">
                  <p className="text-xs text-[#B64A4A]">{formError}</p>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="mt-6 flex items-center justify-end gap-2 border-t border-[#EEEEEE] pt-5">
              <button
                type="button"
                onClick={onCancel}
                disabled={loading}
                className="rounded-lg border border-[#E1E1E1] px-4 py-2.5 text-xs font-medium text-[#555555] transition hover:bg-[#F7F7F7] disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={loading || zones.length === 0}
                className="rounded-lg bg-[#111111] px-4 py-2.5 text-xs font-medium text-white transition hover:bg-[#252525] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading
                  ? "Saving..."
                  : isEditing
                    ? "Save Changes"
                    : "Add Table"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
