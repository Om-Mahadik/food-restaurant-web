"use client";

import { Bell, Clock3 } from "lucide-react";

import { useAuth } from "@/context/AuthContext";

export default function OperationalTopbar() {
  const { session } = useAuth();

  return (
    <header className="flex h-[72px] items-center justify-between border-b border-[#EAEAEA] bg-white px-6">
      <div>
        <p className="text-[11px] font-medium text-[#999999]">
          Operational Mode
        </p>

        <h1 className="mt-0.5 text-[15px] font-semibold tracking-tight text-[#151515]">
          Good morning, {session?.user.name?.split(" ")[0]}
        </h1>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden items-center gap-2 rounded-lg bg-[#F7F7F7] px-3 py-2 text-xs text-[#666666] sm:flex">
          <Clock3 size={15} strokeWidth={1.8} />

          <span>Shift active</span>

          <span className="h-1.5 w-1.5 rounded-full bg-[#63C174]" />
        </div>

        <button
          type="button"
          className="relative flex h-9 w-9 items-center justify-center rounded-lg text-[#777777] transition hover:bg-[#F5F5F5]"
        >
          <Bell size={17} strokeWidth={1.8} />

          <span className="absolute right-[8px] top-[7px] h-1.5 w-1.5 rounded-full bg-[#E76F3C]" />
        </button>
      </div>
    </header>
  );
}
