"use client";

import { useEffect, useState } from "react";
import { Plus, Search } from "lucide-react";
import { useParams } from "next/navigation";

import { useAuth } from "@/context/AuthContext";

import ZoneCard from "../components/ZoneCard";
import ZoneForm from "../components/ZoneForm";

import {
  createZone,
  deleteZone,
  getZones,
  updateZone,
} from "../services/zone.service";

import type { Zone } from "../types/table";

export default function ZonesPage() {
  const params = useParams<{ tenantSlug: string }>();
  const tenantSlug = params.tenantSlug;

  const { session } = useAuth();

  const [zones, setZones] = useState<Zone[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [formOpen, setFormOpen] = useState(false);
  const [editingZone, setEditingZone] = useState<Zone | null>(null);

  async function loadZones() {
    if (!session?.token) return;

    try {
      setLoading(true);
      setError("");

      const response = await getZones(tenantSlug, session.token);

      setZones(response.data);
    } catch (error) {
      setError(error instanceof Error ? error.message : "Failed to load zones");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadZones();
  }, [tenantSlug, session?.token]);

  const filteredZones = zones.filter((zone) =>
    zone.name.toLowerCase().includes(search.trim().toLowerCase()),
  );

  function handleAdd() {
    setEditingZone(null);
    setError("");
    setFormOpen(true);
  }

  function handleEdit(zone: Zone) {
    setEditingZone(zone);
    setError("");
    setFormOpen(true);
  }

  function handleClose() {
    if (saving) return;

    setFormOpen(false);
    setEditingZone(null);
  }

  async function handleCreate(data: any) {
    if (!session?.token) return;

    try {
      setSaving(true);
      setError("");

      const response = await createZone(tenantSlug, data, session.token);

      setZones((current) => [...current, response.data]);
      handleClose();
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Failed to create zone",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleUpdate(data: any) {
    if (!session?.token || !editingZone) return;

    try {
      setSaving(true);
      setError("");

      const response = await updateZone(
        tenantSlug,
        editingZone._id,
        data,
        session.token,
      );

      setZones((current) =>
        current.map((zone) =>
          zone._id === editingZone._id ? response.data : zone,
        ),
      );

      handleClose();
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Failed to update zone",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(zone: Zone) {
    if (!session?.token) return;

    const confirmed = window.confirm(
      `Delete "${zone.name}"? This action cannot be undone.`,
    );

    if (!confirmed) return;

    try {
      setError("");

      await deleteZone(tenantSlug, zone._id, session.token);

      setZones((current) => current.filter((item) => item._id !== zone._id));
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Failed to delete zone",
      );
    }
  }

  return (
    <div className="flex min-h-0 flex-col">
      {/* Header */}
      <div className="flex items-start justify-between gap-6 border-b border-[#EAEAEA] pb-5">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[#171717]">
            Zones
          </h1>

          <p className="mt-1 text-xs text-[#888888]">
            Organize your restaurant tables by area.
          </p>
        </div>

        <button
          type="button"
          onClick={handleAdd}
          className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-[#111111] px-3.5 py-2.5 text-xs font-medium text-white transition hover:bg-[#252525]"
        >
          <Plus size={15} />
          Add Zone
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="mt-5 rounded-lg border border-[#F0D2D2] bg-[#FFF7F7] px-4 py-3 text-xs text-[#B64A4A]">
          {error}
        </div>
      )}

      {/* Search */}
      <div className="relative mt-6 w-full max-w-sm">
        <Search
          size={15}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-[#AAAAAA]"
        />

        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search zones..."
          className="h-10 w-full rounded-lg border border-[#E2E2E2] bg-white pl-9 pr-3 text-xs outline-none placeholder:text-[#AAAAAA] focus:border-[#BBBBBB]"
        />
      </div>

      {/* Content */}
      <div className="mt-6">
        {loading ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-40 animate-pulse rounded-xl border border-[#E8E8E8] bg-[#F7F7F7]"
              />
            ))}
          </div>
        ) : filteredZones.length === 0 ? (
          <div className="flex min-h-[360px] flex-col items-center justify-center rounded-xl border border-dashed border-[#DDDDDD] bg-[#FCFCFC] text-center">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F1F1F1]">
              <Plus size={18} className="text-[#888888]" />
            </div>

            <p className="mt-3 text-sm font-medium text-[#333333]">
              {search ? "No matching zones" : "No zones yet"}
            </p>

            <p className="mt-1 text-xs text-[#999999]">
              {search
                ? "Try changing your search."
                : "Create your first restaurant zone."}
            </p>

            {!search && (
              <button
                type="button"
                onClick={handleAdd}
                className="mt-4 rounded-lg bg-[#111111] px-3 py-2 text-xs font-medium text-white"
              >
                Add Zone
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filteredZones.map((zone) => (
              <ZoneCard
                key={zone._id}
                zone={zone}
                tableCount={0}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </div>

      {/* Form */}
      {formOpen && (
        <ZoneForm
          zone={editingZone}
          loading={saving}
          onSubmit={editingZone ? handleUpdate : handleCreate}
          onCancel={handleClose}
        />
      )}
    </div>
  );
}
