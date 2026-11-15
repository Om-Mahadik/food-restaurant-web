"use client";

import { useEffect, useMemo, useState } from "react";
import { Plus, Search, X } from "lucide-react";
import { useParams } from "next/navigation";

import { useAuth } from "@/context/AuthContext";

import TableCard from "../components/TableCard";
import TableForm from "../components/TableForm";

import {
  createTable,
  deleteTable,
  getTables,
  updateTable,
} from "../services/table.service";

import { getZones } from "../services/zone.service";

import type {
  CreateTablePayload,
  Table,
  UpdateTablePayload,
  Zone,
} from "../types/table";

export default function TablesPage() {
  const params = useParams<{ tenantSlug: string }>();
  const tenantSlug = params.tenantSlug;

  const { session } = useAuth();

  const [tables, setTables] = useState<Table[]>([]);
  const [zones, setZones] = useState<Zone[]>([]);

  const [loading, setLoading] = useState(true);
  const [zonesLoading, setZonesLoading] = useState(true);

  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [selectedZone, setSelectedZone] = useState("all");

  const [formOpen, setFormOpen] = useState(false);
  const [editingTable, setEditingTable] = useState<Table | null>(null);
  const [saving, setSaving] = useState(false);

  async function loadTables() {
    if (!session?.token) return;

    try {
      setLoading(true);
      setError("");

      const response = await getTables(tenantSlug, session.token);

      setTables(response.data);
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Failed to load tables",
      );
    } finally {
      setLoading(false);
    }
  }

  async function loadZones() {
    if (!session?.token) return;

    try {
      setZonesLoading(true);

      const response = await getZones(tenantSlug, session.token);

      setZones(response.data);
    } catch (error) {
      setError(error instanceof Error ? error.message : "Failed to load zones");
    } finally {
      setZonesLoading(false);
    }
  }

  useEffect(() => {
    if (!session?.token) return;

    loadTables();
    loadZones();
  }, [tenantSlug, session?.token]);

  const filteredTables = useMemo(() => {
    const query = search.trim().toLowerCase();

    return tables.filter((table) => {
      const matchesZone =
        selectedZone === "all" || table.zoneId === selectedZone;

      const matchesSearch =
        !query ||
        table.tableCode.toLowerCase().includes(query) ||
        table.name.toLowerCase().includes(query);

      return matchesZone && matchesSearch;
    });
  }, [tables, selectedZone, search]);

  const groupedTables = useMemo(() => {
    const groups = new Map<
      string,
      {
        zone: Table["zone"];
        tables: Table[];
      }
    >();

    filteredTables.forEach((table) => {
      const key = table.zoneId;

      if (!groups.has(key)) {
        groups.set(key, {
          zone: table.zone,
          tables: [],
        });
      }

      groups.get(key)!.tables.push(table);
    });

    return Array.from(groups.values());
  }, [filteredTables]);

  function handleAddTable() {
    setEditingTable(null);
    setError("");
    setFormOpen(true);
  }

  function handleEdit(table: Table) {
    setEditingTable(table);
    setError("");
    setFormOpen(true);
  }

  function handleCloseForm() {
    if (saving) return;

    setFormOpen(false);
    setEditingTable(null);
  }

  async function handleSubmit(
    payload: CreateTablePayload | UpdateTablePayload,
  ) {
    if (!session?.token) return;

    try {
      setSaving(true);
      setError("");

      if (editingTable) {
        const response = await updateTable(
          tenantSlug,
          editingTable._id,
          payload as UpdateTablePayload,
          session.token,
        );

        setTables((current) =>
          current.map((table) =>
            table._id === editingTable._id ? response.data : table,
          ),
        );
      } else {
        const response = await createTable(
          tenantSlug,
          payload as CreateTablePayload,
          session.token,
        );

        setTables((current) => [...current, response.data]);
      }

      setFormOpen(false);
      setEditingTable(null);
    } catch (error) {
      throw error;
    } finally {
      setSaving(false);
    }
  }

  function handleQr(table: Table) {
    console.log("QR:", table);
  }

  async function handleDelete(table: Table) {
    if (!session?.token) return;

    const confirmed = window.confirm(
      `Delete "${table.name || table.tableCode}"? This action cannot be undone.`,
    );

    if (!confirmed) return;

    try {
      setError("");

      await deleteTable(tenantSlug, table._id, session.token);

      setTables((current) => current.filter((item) => item._id !== table._id));
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Failed to delete table",
      );
    }
  }

  return (
    <div className="flex min-h-0 flex-col">
      {/* Header */}
      <div className="flex items-start justify-between gap-6 border-b border-[#EAEAEA] pb-5">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[#171717]">
            Tables
          </h1>

          <p className="mt-1 text-xs text-[#888888]">
            Manage your restaurant tables, zones and QR codes.
          </p>
        </div>

        <button
          type="button"
          onClick={handleAddTable}
          disabled={zonesLoading || zones.length === 0}
          className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-[#111111] px-3.5 py-2.5 text-xs font-medium text-white transition hover:bg-[#252525] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus size={15} strokeWidth={2} />

          {zonesLoading
            ? "Loading..."
            : zones.length === 0
              ? "Create a Zone First"
              : "Add Table"}
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="mt-5 flex items-center justify-between rounded-lg border border-[#F0D2D2] bg-[#FFF7F7] px-4 py-3">
          <p className="text-xs text-[#B64A4A]">{error}</p>

          <button
            type="button"
            onClick={() => setError("")}
            className="text-[#B64A4A]"
          >
            <X size={15} />
          </button>
        </div>
      )}

      {/* Toolbar */}
      <div className="mt-6 flex items-center justify-between gap-4">
        <div className="relative w-full max-w-sm">
          <Search
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#AAAAAA]"
          />

          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search tables..."
            className="h-10 w-full rounded-lg border border-[#E2E2E2] bg-white pl-9 pr-3 text-xs text-[#222222] outline-none placeholder:text-[#AAAAAA] focus:border-[#BBBBBB]"
          />
        </div>

        <p className="shrink-0 text-[11px] text-[#999999]">
          {filteredTables.length}{" "}
          {filteredTables.length === 1 ? "table" : "tables"}
        </p>
      </div>

      {/* Zone filters */}
      <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setSelectedZone("all")}
          className={[
            "rounded-full px-3 py-1.5 text-[11px] font-medium transition",
            selectedZone === "all"
              ? "bg-[#111111] text-white"
              : "bg-[#F4F4F4] text-[#666666] hover:bg-[#EDEDED]",
          ].join(" ")}
        >
          All Zones
        </button>

        {zones.map((zone) => (
          <button
            key={zone._id}
            type="button"
            onClick={() => setSelectedZone(zone._id)}
            className={[
              "rounded-full px-3 py-1.5 text-[11px] font-medium transition",
              selectedZone === zone._id
                ? "bg-[#111111] text-white"
                : "bg-[#F4F4F4] text-[#666666] hover:bg-[#EDEDED]",
            ].join(" ")}
          >
            {zone.name}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="mt-6">
        {loading ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <div
                key={item}
                className="h-[230px] animate-pulse rounded-xl border border-[#E8E8E8] bg-[#F7F7F7]"
              />
            ))}
          </div>
        ) : filteredTables.length === 0 ? (
          <div className="flex min-h-[420px] flex-col items-center justify-center rounded-xl border border-dashed border-[#DDDDDD] bg-[#FCFCFC] text-center">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F1F1F1] text-[#888888]">
              <Plus size={18} />
            </div>

            <p className="mt-3 text-sm font-medium text-[#333333]">
              {search ? "No matching tables" : "No tables yet"}
            </p>

            <p className="mt-1 text-xs text-[#999999]">
              {search
                ? "Try changing your search."
                : "Create your first restaurant table."}
            </p>

            {!search && zones.length > 0 && (
              <button
                type="button"
                onClick={handleAddTable}
                className="mt-4 rounded-lg bg-[#111111] px-3 py-2 text-xs font-medium text-white"
              >
                Add Table
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-8">
            {groupedTables.map((group) => (
              <section key={group.zone?._id ?? "unknown"}>
                <div className="mb-3 flex items-center justify-between">
                  <div>
                    <h2 className="text-sm font-semibold text-[#222222]">
                      {group.zone?.name ?? "Unassigned"}
                    </h2>

                    {group.zone?.description && (
                      <p className="mt-0.5 text-[11px] text-[#999999]">
                        {group.zone.description}
                      </p>
                    )}
                  </div>

                  <span className="text-[10px] text-[#999999]">
                    {group.tables.length}{" "}
                    {group.tables.length === 1 ? "table" : "tables"}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {group.tables.map((table) => (
                    <TableCard
                      key={table._id}
                      table={table}
                      onEdit={handleEdit}
                      onQr={handleQr}
                      onDelete={handleDelete}
                    />
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>

      {/* Form is ONLY rendered when explicitly opened */}
      {formOpen && (
        <TableForm
          table={editingTable}
          zones={zones}
          loading={saving}
          onSubmit={handleSubmit}
          onCancel={handleCloseForm}
        />
      )}
    </div>
  );
}
