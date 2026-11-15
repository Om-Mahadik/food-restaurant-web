"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Bell, Search } from "lucide-react";

import { useAuth } from "@/context/AuthContext";
import { useTenant } from "@/context/TenantContext";

export default function ManagementTopbar() {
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
    <header className="flex h-[72px] items-center justify-between border-b border-[#EAEAEA] bg-white px-6">
      <div>
        <p className="text-[11px] font-medium text-[#999999]">{tenant.name}</p>

        <h1 className="mt-0.5 text-[15px] font-semibold tracking-tight text-[#151515]">
          Overview
        </h1>
      </div>

      <div className="flex items-center gap-2">
        {/* Search */}
        <button
          type="button"
          className="flex h-9 w-9 items-center justify-center rounded-lg text-[#777777] transition hover:bg-[#F5F5F5] hover:text-[#111111]"
        >
          <Search size={17} strokeWidth={1.8} />
        </button>

        {/* Notifications */}
        <button
          type="button"
          className="relative flex h-9 w-9 items-center justify-center rounded-lg text-[#777777] transition hover:bg-[#F5F5F5] hover:text-[#111111]"
        >
          <Bell size={17} strokeWidth={1.8} />

          <span className="absolute right-[8px] top-[7px] h-1.5 w-1.5 rounded-full bg-[#E76F3C]" />
        </button>

        {/* Operations */}
        <Link
          href={`/${params.tenantSlug}/operations`}
          className="inline-flex items-center gap-2 rounded-lg border border-[#E7E7E7] bg-white px-3.5 py-2 text-xs font-medium text-[#333333] transition hover:border-[#D5D5D5] hover:bg-[#F8F8F8]"
        >
          Operations
        </Link>

        <div className="mx-2 h-5 w-px bg-[#EAEAEA]" />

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
