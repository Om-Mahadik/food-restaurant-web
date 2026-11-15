"use client";

import type { ReactNode } from "react";

import OperationalSidebar from "@/components/operational/OperationalSidebar";
import OperationalTopbar from "@/components/operational/OperationalTopbar";

interface OperationalShellProps {
  children: ReactNode;
}

export default function OperationalShell({ children }: OperationalShellProps) {
  return (
    <div className="min-h-screen bg-[#F7F7F5] text-[#111111]">
      <div className="flex min-h-screen">
        <OperationalSidebar />

        <div className="min-w-0 flex-1">
          <OperationalTopbar />

          <main className="min-h-[calc(100vh-72px)] p-5 md:p-7">
            <div className="mx-auto max-w-[1500px]">{children}</div>
          </main>
        </div>
      </div>
    </div>
  );
}
