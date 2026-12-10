"use client";

import type { ReactNode } from "react";

import ManagementSidebar from "@/components/layout/ManagementSidebar";
import ManagementTopbar from "@/components/layout/ManagementTopbar";
import MobileNavigation from "@/components/navigation/MobileNavigation";

interface RestaurantShellProps {
  children: ReactNode;
}

export default function RestaurantShell({ children }: RestaurantShellProps) {
  return (
    <div className="min-h-screen bg-white text-[#111111]">
      <div className="flex min-h-screen">
        <ManagementSidebar />

        <div className="min-w-0 flex-1">
          <ManagementTopbar onOpenMobileNavigation={() => {}} />

          <main className="min-h-[calc(100vh-64px)] bg-white p-4 pb-28 sm:min-h-[calc(100vh-72px)] sm:p-6 sm:pb-8 md:p-8">
            <div className="mx-auto w-full max-w-[1500px]">{children}</div>
          </main>
        </div>
      </div>

      <MobileNavigation />
    </div>
  );
}
