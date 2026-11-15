"use client";

import type { ReactNode } from "react";

import ManagementSidebar from "@/components/layout/ManagementSidebar";
import ManagementTopbar from "@/components/layout/ManagementTopbar";

interface RestaurantShellProps {
  children: ReactNode;
}

export default function RestaurantShell({ children }: RestaurantShellProps) {
  return (
    <div className="min-h-screen bg-white text-[#111111]">
      <div className="flex min-h-screen">
        <ManagementSidebar />

        <div className="min-w-0 flex-1">
          <ManagementTopbar />

          <main className="min-h-[calc(100vh-72px)] bg-white p-6 md:p-8">
            <div className="mx-auto max-w-[1500px]">{children}</div>
          </main>
        </div>
      </div>
    </div>
  );
}
