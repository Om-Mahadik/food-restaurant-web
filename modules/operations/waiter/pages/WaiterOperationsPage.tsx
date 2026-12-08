"use client";

import { useEffect, useState } from "react";
import { ArrowRight, ClipboardList, Plus, Users, X } from "lucide-react";

import { useAuth } from "@/context/AuthContext";

import { getTables } from "@/modules/tables/services/table.service";
import type { Table } from "@/modules/tables/types/table";

import {
  createTableSession,
  getCurrentTableSession,
  type TableSession,
} from "@/modules/operations/waiter/services/session.service";

import OperationalStat from "@/modules/operations/shared/components/OperationalStat";
import TableStatusCard from "@/modules/operations/shared/components/TableStatusCard";

import WaiterOrderBuilder from "@/modules/operations/waiter/components/WaiterOrderBuilder";

interface WaiterOperationsPageProps {
  tenantSlug: string;
}

interface ZoneGroup {
  name: string;
  tables: Table[];
}

export default function WaiterOperationsPage({
  tenantSlug,
}: WaiterOperationsPageProps) {
  const { session } = useAuth();

  const [tables, setTables] = useState<Table[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedTable, setSelectedTable] = useState<Table | null>(null);
  const [currentSession, setCurrentSession] = useState<TableSession | null>(
    null,
  );
  const [sessionLoading, setSessionLoading] = useState(false);
  const [sessionError, setSessionError] = useState("");

  const [orderBuilderOpen, setOrderBuilderOpen] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function loadTables() {
      if (!session?.token) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const response = await getTables(tenantSlug, session.token);

        if (mounted) {
          setTables(response.data.filter((table) => table.isActive));
        }
      } catch (err) {
        if (mounted) {
          setError(
            err instanceof Error ? err.message : "Failed to load tables",
          );
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    loadTables();

    return () => {
      mounted = false;
    };
  }, [tenantSlug, session?.token]);

  async function refreshTables() {
    if (!session?.token) return;

    const response = await getTables(tenantSlug, session.token);
    setTables(response.data.filter((table) => table.isActive));
  }

  async function handleTableClick(table: Table) {
    if (!session?.token || sessionLoading) return;

    setSelectedTable(table);
    setCurrentSession(null);
    setSessionError("");
    setSessionLoading(true);

    try {
      if (table.status === "available") {
        const response = await createTableSession(
          tenantSlug,
          table._id,
          session.token,
        );

        setCurrentSession(response.data.session);

        await refreshTables();
      } else if (table.status === "occupied") {
        const response = await getCurrentTableSession(
          tenantSlug,
          table._id,
          session.token,
        );

        setCurrentSession(response.data.session);
      }
    } catch (err) {
      setSessionError(
        err instanceof Error
          ? err.message
          : "Unable to open this table session",
      );

      // Refresh in case another waiter changed the table.
      try {
        await refreshTables();
      } catch {
        // Keep the original session error visible.
      }
    } finally {
      setSessionLoading(false);
    }
  }

  function closeSessionPanel() {
    if (sessionLoading) return;

    setSelectedTable(null);
    setCurrentSession(null);
    setSessionError("");
  }

  const occupiedTables = tables.filter(
    (table) => table.status === "occupied",
  ).length;

  const availableTables = tables.filter(
    (table) => table.status === "available",
  ).length;

  const otherTables = tables.filter(
    (table) => table.status === "reserved" || table.status === "maintenance",
  ).length;

  const zoneGroups = tables.reduce<ZoneGroup[]>((groups, table) => {
    const zoneName = table.zone?.name || "Unassigned";
    const existingGroup = groups.find((group) => group.name === zoneName);

    if (existingGroup) {
      existingGroup.tables.push(table);
    } else {
      groups.push({ name: zoneName, tables: [table] });
    }

    return groups;
  }, []);

  return (
    <div className="space-y-7">
      {/* Header */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium text-[#999999]">Waiter workspace</p>

          <h2 className="mt-1 text-2xl font-semibold tracking-tight text-[#151515]">
            Floor overview
          </h2>

          <p className="mt-1 text-sm text-[#888888]">
            Manage tables and active orders from one place.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setOrderBuilderOpen(true)}
          disabled={!selectedTable || !currentSession || !session?.token}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#111111] px-4 py-2.5 text-xs font-medium text-white transition hover:bg-[#252525] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus size={15} strokeWidth={2} />
          New order
        </button>
      </section>

      {/* Stats */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <OperationalStat
          label="Total tables"
          value={loading ? "—" : tables.length}
          description="Active floor tables"
        />

        <OperationalStat
          label="Occupied"
          value={loading ? "—" : occupiedTables}
          description="Currently serving"
        />

        <OperationalStat
          label="Available"
          value={loading ? "—" : availableTables}
          description="Ready for guests"
        />

        <OperationalStat
          label="Reserved / other"
          value={loading ? "—" : otherTables}
          description="Reserved or maintenance"
        />
      </section>

      {/* Quick actions */}
      <section className="grid gap-4 md:grid-cols-2">
        <button
          type="button"
          className="group flex items-center justify-between rounded-xl border border-[#E7E7E4] bg-white p-5 text-left transition hover:border-[#D8D8D4] hover:shadow-sm"
        >
          <div className="flex items-center gap-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#F5F5F3] text-[#555555]">
              <ClipboardList size={18} strokeWidth={1.8} />
            </div>

            <div>
              <p className="text-sm font-semibold text-[#151515]">
                Active orders
              </p>
              <p className="mt-1 text-xs text-[#999999]">
                View orders currently in progress
              </p>
            </div>
          </div>

          <ArrowRight
            size={17}
            className="text-[#AAAAAA] transition group-hover:translate-x-1 group-hover:text-[#222222]"
          />
        </button>

        <button
          type="button"
          className="group flex items-center justify-between rounded-xl border border-[#E7E7E4] bg-white p-5 text-left transition hover:border-[#D8D8D4] hover:shadow-sm"
        >
          <div className="flex items-center gap-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#F5F5F3] text-[#555555]">
              <Users size={18} strokeWidth={1.8} />
            </div>

            <div>
              <p className="text-sm font-semibold text-[#151515]">
                Guest requests
              </p>
              <p className="mt-1 text-xs text-[#999999]">
                Guest requests will appear here
              </p>
            </div>
          </div>

          <ArrowRight
            size={17}
            className="text-[#AAAAAA] transition group-hover:translate-x-1 group-hover:text-[#222222]"
          />
        </button>
      </section>

      {/* Tables */}
      <section>
        <div className="mb-4">
          <h3 className="text-sm font-semibold text-[#151515]">Floor tables</h3>

          <p className="mt-1 text-xs text-[#999999]">
            Select a table to manage its current session.
          </p>
        </div>

        {loading ? (
          <div className="rounded-xl border border-[#E7E7E4] bg-white p-8 text-center">
            <p className="text-sm text-[#999999]">Loading floor tables...</p>
          </div>
        ) : error ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-5">
            <p className="text-sm font-medium text-red-700">
              Could not load tables
            </p>
            <p className="mt-1 text-xs text-red-600">{error}</p>
          </div>
        ) : tables.length === 0 ? (
          <div className="rounded-xl border border-[#E7E7E4] bg-white p-8 text-center">
            <p className="text-sm font-medium text-[#333333]">
              No active tables found
            </p>
            <p className="mt-1 text-xs text-[#999999]">
              Add tables from Management Mode to see them here.
            </p>
          </div>
        ) : (
          <div className="space-y-7">
            {zoneGroups.map((group) => (
              <div key={group.name}>
                <div className="mb-3 flex items-center justify-between">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-[#777777]">
                    {group.name}
                  </h4>

                  <span className="text-[11px] text-[#AAAAAA]">
                    {group.tables.length}{" "}
                    {group.tables.length === 1 ? "table" : "tables"}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                  {group.tables.map((table) => {
                    const unavailable =
                      table.status === "reserved" ||
                      table.status === "maintenance";

                    return (
                      <TableStatusCard
                        key={table._id}
                        table={table.name || table.tableCode}
                        status={table.status}
                        disabled={unavailable || sessionLoading}
                        onClick={() => handleTableClick(table)}
                      />
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Session panel */}
      {selectedTable && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="session-panel-title"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-medium text-[#999999]">
                  Table session
                </p>

                <h3
                  id="session-panel-title"
                  className="mt-1 text-xl font-semibold text-[#151515]"
                >
                  {selectedTable.name || selectedTable.tableCode}
                </h3>
              </div>

              <button
                type="button"
                onClick={closeSessionPanel}
                disabled={sessionLoading}
                aria-label="Close session panel"
                className="rounded-lg p-2 text-[#777777] transition hover:bg-[#F5F5F5] disabled:opacity-50"
              >
                <X size={19} />
              </button>
            </div>

            {sessionLoading ? (
              <div className="py-12 text-center">
                <p className="text-sm text-[#777777]">
                  {selectedTable.status === "available"
                    ? "Starting table session..."
                    : "Loading current session..."}
                </p>
              </div>
            ) : sessionError ? (
              <div className="mt-6 rounded-xl bg-red-50 p-4">
                <p className="text-sm font-medium text-red-700">
                  Unable to open session
                </p>
                <p className="mt-1 text-xs text-red-600">{sessionError}</p>
              </div>
            ) : currentSession ? (
              <div className="mt-6 space-y-5">
                <div className="flex items-center justify-between rounded-xl bg-[#F7F7F5] p-4">
                  <div>
                    <p className="text-xs text-[#888888]">Session status</p>
                    <p className="mt-1 text-sm font-semibold capitalize text-[#222222]">
                      {currentSession.status}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      currentSession.status === "active"
                        ? "bg-[#F4FAF5] text-[#438B50]"
                        : "bg-[#FFFCF2] text-[#9B781E]"
                    }`}
                  >
                    {currentSession.status === "active"
                      ? "Verified"
                      : "Awaiting PIN"}
                  </span>
                </div>

                {currentSession.status === "pending" && (
                  <div className="rounded-xl border border-[#E7E7E4] p-5 text-center">
                    <p className="text-xs font-medium text-[#888888]">
                      Customer verification PIN
                    </p>

                    <p className="mt-3 text-4xl font-semibold tracking-[0.25em] text-[#151515]">
                      {currentSession.pin}
                    </p>

                    <p className="mt-3 text-xs text-[#999999]">
                      Share this PIN with the customer to verify their QR
                      session.
                    </p>
                  </div>
                )}

                {currentSession.status === "active" && (
                  <div className="rounded-xl bg-[#F4FAF5] p-4">
                    <p className="text-sm font-medium text-[#438B50]">
                      Customer session verified
                    </p>
                    <p className="mt-1 text-xs text-[#668B6D]">
                      You can continue serving this table.
                    </p>
                  </div>
                )}

                <div className="rounded-lg border border-[#E7E7E4] p-3">
                  <p className="text-[10px] uppercase tracking-wider text-[#999999]">
                    Session ID
                  </p>
                  <p className="mt-1 break-all font-mono text-xs text-[#555555]">
                    {currentSession.id}
                  </p>
                </div>

                <p className="text-center text-xs text-[#999999]">
                  You can now add items and send an order to the kitchen.
                </p>
              </div>
            ) : null}

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={closeSessionPanel}
                disabled={sessionLoading}
                className="flex-1 rounded-lg border border-[#E5E5E5] px-4 py-3 text-sm font-medium text-[#555555] transition hover:bg-[#F5F5F5] disabled:opacity-50"
              >
                Close
              </button>

              <button
                type="button"
                onClick={() => setOrderBuilderOpen(true)}
                disabled={!currentSession || sessionLoading}
                className="flex-1 rounded-lg bg-[#151515] px-4 py-3 text-sm font-medium text-white transition hover:bg-[#333333] disabled:opacity-50"
              >
                <span className="inline-flex items-center justify-center gap-2">
                  <Plus size={15} />
                  Create order
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {orderBuilderOpen &&
        selectedTable &&
        currentSession &&
        session?.token && (
          <WaiterOrderBuilder
            tenantSlug={tenantSlug}
            token={session.token}
            tableName={selectedTable.name || selectedTable.tableCode}
            tableCode={selectedTable.tableCode}
            sessionId={currentSession.id}
            onClose={() => setOrderBuilderOpen(false)}
            onOrderCreated={() => {
              // The builder displays its own order confirmation.
            }}
          />
        )}
    </div>
  );
}
