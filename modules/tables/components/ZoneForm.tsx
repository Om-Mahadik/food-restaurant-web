"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";

import type { Zone } from "../types/table";
import type {
  CreateZonePayload,
  UpdateZonePayload,
} from "../services/zone.service";

interface ZoneFormProps {
  zone?: Zone | null;
  loading?: boolean;
  onSubmit: (
    data: CreateZonePayload | UpdateZonePayload,
  ) => void | Promise<void>;
  onCancel: () => void;
}

export default function ZoneForm({
  zone,
  loading = false,
  onSubmit,
  onCancel,
}: ZoneFormProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [sortOrder, setSortOrder] = useState("0");
  const [isActive, setIsActive] = useState(true);
  const [error, setError] = useState("");

  const editing = Boolean(zone);

  useEffect(() => {
    if (zone) {
      setName(zone.name ?? "");
      setDescription(zone.description ?? "");
      setSortOrder(String(zone.sortOrder ?? 0));
      setIsActive(zone.isActive);
    } else {
      setName("");
      setDescription("");
      setSortOrder("0");
      setIsActive(true);
    }

    setError("");
  }, [zone]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const normalizedName = name.trim();
    const normalizedDescription = description.trim();
    const parsedSortOrder = Number(sortOrder);

    if (!normalizedName) {
      setError("Zone name is required.");
      return;
    }

    if (!Number.isInteger(parsedSortOrder) || parsedSortOrder < 0) {
      setError("Sort order must be a valid number.");
      return;
    }

    try {
      setError("");

      if (editing) {
        await onSubmit({
          name: normalizedName,
          description: normalizedDescription,
          sortOrder: parsedSortOrder,
          isActive,
        });
      } else {
        await onSubmit({
          name: normalizedName,
          description: normalizedDescription,
          sortOrder: parsedSortOrder,
        });
      }
    } catch (error) {
      setError(error instanceof Error ? error.message : "Failed to save zone");
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-4 backdrop-blur-[2px]">
      <div className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-xl border border-[#E6E6E6] bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-[#EEEEEE] px-6 py-5">
          <div>
            <h2 className="text-base font-semibold text-[#171717]">
              {editing ? "Edit zone" : "Add zone"}
            </h2>

            <p className="mt-1 text-xs text-[#999999]">
              {editing
                ? "Update the details of this restaurant zone."
                : "Create an area where your restaurant tables are located."}
            </p>
          </div>

          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="flex h-8 w-8 items-center justify-center rounded-md text-[#999999] transition hover:bg-[#F5F5F5] hover:text-[#333333] disabled:opacity-50"
          >
            <X size={16} strokeWidth={1.8} />
          </button>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="min-h-0 overflow-y-auto px-6 py-5"
        >
          <div className="space-y-5">
            {/* Name */}
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#444444]">
                Zone name
              </label>

              <input
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="e.g. Indoor Dining"
                disabled={loading}
                className="h-10 w-full rounded-lg border border-[#E2E2E2] bg-white px-3 text-sm text-[#222222] outline-none transition placeholder:text-[#AAAAAA] focus:border-[#BBBBBB] focus:ring-2 focus:ring-[#111111]/5 disabled:bg-[#F7F7F7]"
              />
            </div>

            {/* Description */}
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#444444]">
                Description
                <span className="ml-1 font-normal text-[#AAAAAA]">
                  (optional)
                </span>
              </label>

              <textarea
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="e.g. Main dining area"
                rows={3}
                disabled={loading}
                className="w-full resize-none rounded-lg border border-[#E2E2E2] bg-white px-3 py-2.5 text-sm text-[#222222] outline-none transition placeholder:text-[#AAAAAA] focus:border-[#BBBBBB] focus:ring-2 focus:ring-[#111111]/5 disabled:bg-[#F7F7F7]"
              />
            </div>

            {/* Sort order */}
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#444444]">
                Sort order
              </label>

              <input
                type="number"
                min={0}
                value={sortOrder}
                onChange={(event) => setSortOrder(event.target.value)}
                disabled={loading}
                className="h-10 w-full rounded-lg border border-[#E2E2E2] bg-white px-3 text-sm text-[#222222] outline-none transition placeholder:text-[#AAAAAA] focus:border-[#BBBBBB] focus:ring-2 focus:ring-[#111111]/5 disabled:bg-[#F7F7F7]"
              />

              <p className="mt-1.5 text-[10px] text-[#AAAAAA]">
                Lower numbers appear first.
              </p>
            </div>

            {/* Active */}
            {editing && (
              <div className="rounded-lg border border-[#E8E8E8] bg-[#FAFAFA] p-3.5">
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => setIsActive((current) => !current)}
                  className="flex w-full items-center justify-between"
                >
                  <div className="text-left">
                    <p className="text-xs font-medium text-[#333333]">
                      Zone status
                    </p>

                    <p className="mt-0.5 text-[10px] text-[#999999]">
                      {isActive
                        ? "This zone is currently active."
                        : "This zone is currently inactive."}
                    </p>
                  </div>

                  <span
                    className={[
                      "relative h-5 w-9 rounded-full transition",
                      isActive ? "bg-[#111111]" : "bg-[#D5D5D5]",
                    ].join(" ")}
                  >
                    <span
                      className={[
                        "absolute top-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition",
                        isActive ? "left-[18px]" : "left-0.5",
                      ].join(" ")}
                    />
                  </span>
                </button>
              </div>
            )}

            {/* Error */}
            {error && (
              <div className="rounded-lg border border-[#F0D2D2] bg-[#FFF7F7] px-3.5 py-3">
                <p className="text-xs text-[#B64A4A]">{error}</p>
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
              disabled={loading}
              className="rounded-lg bg-[#111111] px-4 py-2.5 text-xs font-medium text-white transition hover:bg-[#252525] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Saving..." : editing ? "Save Changes" : "Add Zone"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
