"use client";

import DashboardHeader from "../components/DashboardHeader";
import DashboardStats from "../components/DashboardStats";
import DashboardQuickActions from "../components/DashboardQuickActions";

export default function DashboardPage() {
  return (
    <div className="mx-auto w-full max-w-[1600px]">
      <DashboardHeader />

      <DashboardStats />

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_420px]">
        <section className="min-h-[320px] rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div>
            <h2 className="text-base font-semibold text-slate-950">
              Today's activity
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Your restaurant activity will appear here.
            </p>
          </div>

          <div className="mt-8 flex min-h-[220px] items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50">
            <p className="text-sm text-slate-400">
              Activity data will be connected soon.
            </p>
          </div>
        </section>

        <DashboardQuickActions />
      </div>
    </div>
  );
}
