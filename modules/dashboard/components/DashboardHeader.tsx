"use client";

import { useAuth } from "@/context/AuthContext";
import { useTenant } from "@/context/TenantContext";

export default function DashboardHeader() {
  const { tenant } = useTenant();
  const { session } = useAuth();

  const firstName = session?.user.name?.split(" ")[0] ?? "there";

  return (
    <div className="mb-8 flex items-end justify-between gap-6">
      <div>
        <p className="mb-2 text-sm font-medium text-slate-500">{tenant.name}</p>

        <h1 className="text-3xl font-semibold tracking-tight text-slate-950">
          Good morning, {firstName} 👋
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Here's what's happening with your restaurant today.
        </p>
      </div>

      <div className="hidden rounded-xl border border-slate-200 bg-white px-4 py-2.5 shadow-sm sm:block">
        <p className="text-xs font-medium text-slate-400">Today</p>
        <p className="mt-0.5 text-sm font-medium text-slate-700">
          Restaurant overview
        </p>
      </div>
    </div>
  );
}
