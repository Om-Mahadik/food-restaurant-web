"use client";

import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Grid2X2, List, QrCode, Search, X } from "lucide-react";
import { useParams } from "next/navigation";

import { useAuth } from "@/context/AuthContext";

import QrCodeCard from "../components/QrCodeCard";
import QrCodePreviewModal from "../components/QrCodePreviewModal";
import RegenerateQrDialog from "../components/RegenerateQrDialog";
import { printAllQrCodes } from "../utils/qrPrint";

import { getTables, regenerateQr } from "../services/table.service";
import { getZones } from "../services/zone.service";

import type { Table, Zone } from "../types/table";
import type { QRViewMode } from "../types/qr";

export default function QRCodesPage() {
  const params = useParams<{ tenantSlug: string }>();
  const tenantSlug = params.tenantSlug;

  const { session } = useAuth();

  const [tables, setTables] = useState<Table[]>([]);
  const [zones, setZones] = useState<Zone[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [selectedZone, setSelectedZone] = useState("all");

  const [viewMode, setViewMode] = useState<QRViewMode>("grid");

  const [previewTable, setPreviewTable] = useState<Table | null>(null);
  const [regenerateTable, setRegenerateTable] = useState<Table | null>(null);

  const [regenerating, setRegenerating] = useState(false);

  async function loadData() {
    if (!session?.token) return;

    try {
      setLoading(true);
      setError("");

      const [tablesResponse, zonesResponse] = await Promise.all([
        getTables(tenantSlug, session.token),
        getZones(tenantSlug, session.token),
      ]);

      setTables(tablesResponse.data);
      setZones(zonesResponse.data);
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Failed to load QR codes",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!session?.token) return;

    loadData();
  }, [tenantSlug, session?.token]);

  const filteredTables = useMemo(() => {
    const query = search.trim().toLowerCase();

    return tables.filter((table) => {
      const matchesZone =
        selectedZone === "all" || table.zoneId === selectedZone;

      const matchesSearch =
        !query ||
        table.tableCode.toLowerCase().includes(query) ||
        table.name.toLowerCase().includes(query) ||
        table.zone?.name.toLowerCase().includes(query);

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
      const key = table.zoneId || "unassigned";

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

  const activeQrCount = tables.filter(
    (table) => table.qrEnabled && table.isActive,
  ).length;

  const disabledQrCount = tables.filter(
    (table) => !table.qrEnabled || !table.isActive,
  ).length;

  async function handleRegenerate() {
    if (!regenerateTable || !session?.token) return;

    try {
      setRegenerating(true);
      setError("");

      const response = await regenerateQr(
        tenantSlug,
        regenerateTable._id,
        session.token,
      );

      setTables((current) =>
        current.map((table) =>
          table._id === regenerateTable._id ? response.data : table,
        ),
      );

      setRegenerateTable(null);
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Failed to regenerate QR code",
      );
    } finally {
      setRegenerating(false);
    }
  }

  async function handlePrintAll() {
    const printableTables = tables.filter(
      (table) => table.qrEnabled && table.isActive && table.qrToken,
    );

    if (printableTables.length === 0) {
      setError("There are no active QR codes available to print.");
      return;
    }

    try {
      setError("");

      await printAllQrCodes(tenantSlug, printableTables);
    } catch (error) {
      console.error("[QR] Failed to print QR codes:", error);

      setError(
        error instanceof Error ? error.message : "Failed to print QR codes",
      );
    }
  }

  return (
    <div className="flex min-h-0 flex-col">
      {/* Header */}
      <div className="flex items-start justify-between gap-6 border-b border-[#EAEAEA] pb-5">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[#171717]">
            QR Codes
          </h1>

          <p className="mt-1 text-xs text-[#888888]">
            Manage, preview and print QR codes for your restaurant tables.
          </p>
        </div>

        <button
          type="button"
          onClick={handlePrintAll}
          disabled={
            tables.filter(
              (table) => table.qrEnabled && table.isActive && table.qrToken,
            ).length === 0
          }
          className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-[#111111] px-3.5 py-2.5 text-xs font-medium text-white transition hover:bg-[#252525] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <QrCode size={15} strokeWidth={1.8} />
          Print All QR Codes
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

      {/* Stats */}
      <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-[#E7E7E7] bg-white px-4 py-4">
          <p className="text-[10px] font-medium uppercase tracking-[0.1em] text-[#999999]">
            Total Tables
          </p>

          <p className="mt-2 text-2xl font-semibold tracking-tight text-[#222222]">
            {tables.length}
          </p>
        </div>

        <div className="rounded-xl border border-[#E7E7E7] bg-white px-4 py-4">
          <div className="flex items-center gap-2">
            <p className="text-[10px] font-medium uppercase tracking-[0.1em] text-[#999999]">
              Active QR Codes
            </p>

            <CheckCircle2 size={13} className="text-[#5A8D62]" />
          </div>

          <p className="mt-2 text-2xl font-semibold tracking-tight text-[#222222]">
            {activeQrCount}
          </p>
        </div>

        <div className="rounded-xl border border-[#E7E7E7] bg-white px-4 py-4">
          <p className="text-[10px] font-medium uppercase tracking-[0.1em] text-[#999999]">
            Disabled QR Codes
          </p>

          <p className="mt-2 text-2xl font-semibold tracking-tight text-[#222222]">
            {disabledQrCount}
          </p>
        </div>
      </div>

      {/* Toolbar */}
      <div className="mt-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-1 items-center gap-3">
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

          <div className="flex gap-1.5 overflow-x-auto">
            <button
              type="button"
              onClick={() => setSelectedZone("all")}
              className={[
                "whitespace-nowrap rounded-full px-3 py-1.5 text-[11px] font-medium transition",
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
                  "whitespace-nowrap rounded-full px-3 py-1.5 text-[11px] font-medium transition",
                  selectedZone === zone._id
                    ? "bg-[#111111] text-white"
                    : "bg-[#F4F4F4] text-[#666666] hover:bg-[#EDEDED]",
                ].join(" ")}
              >
                {zone.name}
              </button>
            ))}
          </div>
        </div>

        <div className="flex shrink-0 items-center rounded-lg border border-[#E2E2E2] bg-white p-1">
          <button
            type="button"
            onClick={() => setViewMode("grid")}
            className={[
              "flex h-7 w-7 items-center justify-center rounded-md transition",
              viewMode === "grid"
                ? "bg-[#111111] text-white"
                : "text-[#999999] hover:text-[#444444]",
            ].join(" ")}
          >
            <Grid2X2 size={14} />
          </button>

          <button
            type="button"
            onClick={() => setViewMode("list")}
            className={[
              "flex h-7 w-7 items-center justify-center rounded-md transition",
              viewMode === "list"
                ? "bg-[#111111] text-white"
                : "text-[#999999] hover:text-[#444444]",
            ].join(" ")}
          >
            <List size={15} />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="mt-7">
        {loading ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <div
                key={item}
                className="h-[330px] animate-pulse rounded-xl border border-[#E8E8E8] bg-[#F7F7F7]"
              />
            ))}
          </div>
        ) : filteredTables.length === 0 ? (
          <div className="flex min-h-[420px] flex-col items-center justify-center rounded-xl border border-dashed border-[#DDDDDD] bg-[#FCFCFC] text-center">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F1F1F1] text-[#888888]">
              <QrCode size={18} />
            </div>

            <p className="mt-3 text-sm font-medium text-[#333333]">
              {search ? "No matching QR codes" : "No table QR codes yet"}
            </p>

            <p className="mt-1 text-xs text-[#999999]">
              {search
                ? "Try changing your search or zone filter."
                : "Create tables first to manage their QR codes here."}
            </p>
          </div>
        ) : viewMode === "list" ? (
          <div className="overflow-hidden rounded-xl border border-[#E7E7E7] bg-white">
            <div className="grid grid-cols-[40px_1.2fr_1fr_120px_100px] items-center border-b border-[#EEEEEE] bg-[#FAFAFA] px-4 py-3 text-[10px] font-medium uppercase tracking-[0.08em] text-[#999999]">
              <div />
              <div>Table</div>
              <div>Zone</div>
              <div>Status</div>
              <div className="text-right">Action</div>
            </div>

            {filteredTables.map((table) => (
              <button
                key={table._id}
                type="button"
                onClick={() => setPreviewTable(table)}
                className="grid w-full grid-cols-[40px_1.2fr_1fr_120px_100px] items-center border-b border-[#EEEEEE] px-4 py-3 text-left transition last:border-b-0 hover:bg-[#FAFAFA]"
              >
                <QrCode size={16} className="text-[#777777]" />

                <div>
                  <p className="text-xs font-medium text-[#333333]">
                    {table.name || table.tableCode}
                  </p>

                  <p className="mt-0.5 text-[10px] text-[#999999]">
                    {table.tableCode}
                  </p>
                </div>

                <span className="text-xs text-[#666666]">
                  {table.zone?.name || "Unassigned"}
                </span>

                <span
                  className={[
                    "w-fit rounded-full px-2 py-1 text-[9px] font-medium",
                    table.qrEnabled
                      ? "bg-[#F1F7F2] text-[#4D8757]"
                      : "bg-[#F3F3F3] text-[#999999]",
                  ].join(" ")}
                >
                  {table.qrEnabled ? "Active" : "Disabled"}
                </span>

                <span className="text-right text-[10px] font-medium text-[#666666]">
                  View QR
                </span>
              </button>
            ))}
          </div>
        ) : (
          <div className="space-y-8">
            {groupedTables.map((group) => (
              <section key={group.zone?._id ?? "unassigned"}>
                <div className="mb-3 flex items-end justify-between">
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
                    <QrCodeCard
                      key={table._id}
                      table={table}
                      tenantSlug={tenantSlug}
                      onView={setPreviewTable}
                      onRegenerate={setRegenerateTable}
                    />
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>

      <QrCodePreviewModal
        table={previewTable}
        tenantSlug={tenantSlug}
        onClose={() => setPreviewTable(null)}
      />

      <RegenerateQrDialog
        table={regenerateTable}
        loading={regenerating}
        onConfirm={handleRegenerate}
        onCancel={() => {
          if (!regenerating) {
            setRegenerateTable(null);
          }
        }}
      />
    </div>
  );
}
