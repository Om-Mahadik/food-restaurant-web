"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Bell, Search, LayoutGrid } from "lucide-react";

import { useAuth } from "@/context/AuthContext";
import { useTenant } from "@/context/TenantContext";

interface ManagementTopbarProps {
  onOpenMobileNavigation: () => void;
}

export default function ManagementTopbar({
  onOpenMobileNavigation,
}: ManagementTopbarProps) {
  const { tenant } = useTenant();
  const { session } = useAuth();

  const params = useParams<{
    tenantSlug: string;
  }>();

  const initials =
    session?.user.name
      ?.split(" ")
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() ?? "U";

  return (
    <header className="flex h-16 items-center justify-between border-b border-[#EAEAEA] bg-white px-4 sm:h-[72px] sm:px-6">
      {/* Restaurant and Page */}
      <div className="min-w-0">
        <p className="truncate text-[10px] font-medium text-[#999999] sm:text-[11px]">
          {tenant.name}
        </p>

        <h1 className="mt-0.5 text-[14px] font-semibold tracking-tight text-[#151515] sm:text-[15px]">
          Overview
        </h1>
      </div>

      {/* Actions */}
      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
        {/* Mobile App Launcher */}
        <button
          type="button"
          onClick={onOpenMobileNavigation}
          aria-label="Open navigation"
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#EEEEEE] bg-[#F8F8F8] text-[#222222] transition hover:bg-[#EEEEEE] active:scale-95 lg:hidden"
        >
          <LayoutGrid size={19} strokeWidth={1.8} />
        </button>

        {/* Search */}
        <button
          type="button"
          aria-label="Search"
          className="flex h-9 w-9 items-center justify-center rounded-lg text-[#777777] transition hover:bg-[#F5F5F5] hover:text-[#111111]"
        >
          <Search size={17} strokeWidth={1.8} />
        </button>

        {/* Notifications */}
        <button
          type="button"
          aria-label="Notifications"
          className="relative flex h-9 w-9 items-center justify-center rounded-lg text-[#777777] transition hover:bg-[#F5F5F5] hover:text-[#111111]"
        >
          <Bell size={17} strokeWidth={1.8} />

          <span className="absolute right-[8px] top-[7px] h-1.5 w-1.5 rounded-full bg-[#E76F3C]" />
        </button>

        {/* Operations */}
        <Link
          href={`/${params.tenantSlug}/operations`}
          className="hidden items-center gap-2 rounded-lg border border-[#E7E7E7] bg-white px-3.5 py-2 text-xs font-medium text-[#333333] transition hover:border-[#D5D5D5] hover:bg-[#F8F8F8] sm:inline-flex"
        >
          Operations
        </Link>

        <div className="mx-1 hidden h-5 w-px bg-[#EAEAEA] sm:mx-2 sm:block" />

        {/* User */}
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#111111] text-[10px] font-semibold text-white">
            {initials}
          </div>

          <div className="hidden sm:block">
            <p className="text-[11px] font-medium text-[#222222]">
              {session?.user.name}
            </p>

            <p className="text-[9px] capitalize text-[#999999]">
              {session?.user.role}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
