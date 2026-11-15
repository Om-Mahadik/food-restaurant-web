"use client";

import { ArrowRight, ClipboardList, Plus, Users } from "lucide-react";

import OperationalStat from "@/modules/operations/shared/components/OperationalStat";
import TableStatusCard from "@/modules/operations/shared/components/TableStatusCard";

const TABLES = [
  {
    table: "Table 01",
    status: "occupied" as const,
    guests: 4,
    orderCount: 2,
  },
  {
    table: "Table 02",
    status: "available" as const,
  },
  {
    table: "Table 03",
    status: "occupied" as const,
    guests: 2,
    orderCount: 1,
  },
  {
    table: "Table 04",
    status: "billing" as const,
    guests: 5,
    orderCount: 3,
  },
  {
    table: "Table 05",
    status: "available" as const,
  },
  {
    table: "Table 06",
    status: "occupied" as const,
    guests: 3,
    orderCount: 2,
  },
  {
    table: "Table 07",
    status: "available" as const,
  },
  {
    table: "Table 08",
    status: "available" as const,
  },
];

export default function WaiterOperationsPage() {
  const occupiedTables = TABLES.filter(
    (table) => table.status === "occupied",
  ).length;

  const availableTables = TABLES.filter(
    (table) => table.status === "available",
  ).length;

  const billingTables = TABLES.filter(
    (table) => table.status === "billing",
  ).length;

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
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#111111] px-4 py-2.5 text-xs font-medium text-white transition hover:bg-[#242424]"
        >
          <Plus size={15} strokeWidth={2} />
          New order
        </button>
      </section>

      {/* Stats */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <OperationalStat
          label="Total tables"
          value={TABLES.length}
          description="Floor capacity"
        />

        <OperationalStat
          label="Occupied"
          value={occupiedTables}
          description="Currently serving"
        />

        <OperationalStat
          label="Available"
          value={availableTables}
          description="Ready for guests"
        />

        <OperationalStat
          label="Billing"
          value={billingTables}
          description="Waiting for payment"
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
                2 requests waiting for attention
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
        <div className="mb-4 flex items-end justify-between">
          <div>
            <h3 className="text-sm font-semibold text-[#151515]">
              Floor tables
            </h3>

            <p className="mt-1 text-xs text-[#999999]">
              Select a table to manage its current session.
            </p>
          </div>

          <button
            type="button"
            className="text-xs font-medium text-[#555555] hover:text-[#111111]"
          >
            View all
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {TABLES.map((table) => (
            <TableStatusCard key={table.table} {...table} />
          ))}
        </div>
      </section>
    </div>
  );
}
