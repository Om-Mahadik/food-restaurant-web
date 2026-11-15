"use client";

import { ChevronDown, LogOut, Zap } from "lucide-react";

import { useAuth } from "@/context/AuthContext";
import { useTenant } from "@/context/TenantContext";

import ManagementNavigation from "@/components/navigation/ManagementNavigation";

export default function ManagementSidebar() {
  const { tenant } = useTenant();
  const { session, logout } = useAuth();

  const staffName = session?.user.name ?? "Staff";
  const staffRole = session?.user.role ?? "Staff";

  const initials = staffName
    .split(" ")
    .map((part) => part.charAt(0))
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <aside className="hidden w-[248px] shrink-0 bg-[#0A0A0A] text-white lg:flex lg:flex-col">
      {/* Brand */}
      <div className="flex h-[72px] items-center border-b border-white/[0.07] px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-sm font-bold text-black">
            F
          </div>

          <div>
            <p className="text-[15px] font-semibold tracking-tight">FoodApp</p>

            <p className="mt-0.5 text-[10px] uppercase tracking-[0.16em] text-white/30">
              Restaurant OS
            </p>
          </div>
        </div>
      </div>

      {/* Restaurant */}
      <div className="px-4 pt-5">
        <button
          type="button"
          className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left transition hover:bg-white/[0.05]"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-xs font-bold text-black">
            {tenant.name.charAt(0).toUpperCase()}
          </div>

          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-medium text-white/90">
              {tenant.name}
            </p>

            <div className="mt-0.5 flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#63C174]" />

              <span className="text-[10px] text-white/35">Restaurant open</span>
            </div>
          </div>

          <ChevronDown size={15} className="text-white/30" strokeWidth={1.8} />
        </button>
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto px-4 py-7">
        <p className="mb-3 px-2 text-[9px] font-semibold uppercase tracking-[0.18em] text-white/25">
          Management
        </p>

        <ManagementNavigation />
      </div>

      {/* Operational Mode */}
      <div className="px-4 pb-4">
        <button
          type="button"
          className="group flex w-full items-center gap-3 rounded-lg border border-[#E76F3C]/20 bg-[#E76F3C]/[0.08] px-3 py-3 text-left transition hover:bg-[#E76F3C]/[0.13]"
        >
          <div className="flex h-8 w-8 items-center justify-center text-[#E76F3C]">
            <Zap size={17} strokeWidth={1.8} />
          </div>

          <div>
            <p className="text-xs font-medium text-white/85">
              Operational Mode
            </p>

            <p className="mt-0.5 text-[10px] text-white/35">Enter workspace</p>
          </div>
        </button>
      </div>

      {/* User */}
      <div className="border-t border-white/[0.07] px-4 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[10px] font-bold text-black">
            {initials}
          </div>

          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-medium text-white/85">
              {staffName}
            </p>

            <p className="mt-0.5 text-[10px] capitalize text-white/30">
              {staffRole}
            </p>
          </div>

          <button
            type="button"
            onClick={logout}
            title="Log out"
            className="flex h-8 w-8 items-center justify-center rounded-md text-white/30 transition hover:bg-white/[0.06] hover:text-white"
          >
            <LogOut size={15} strokeWidth={1.8} />
          </button>
        </div>
      </div>
    </aside>
  );
}
