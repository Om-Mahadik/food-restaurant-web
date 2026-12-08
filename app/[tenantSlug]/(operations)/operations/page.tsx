"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";

import { useAuth } from "@/context/AuthContext";

import OperationalShell from "@/components/operational/OperationalShell";
import WaiterOperationsPage from "@/modules/operations/waiter/pages/WaiterOperationsPage";

export default function OperationsPage() {
  const router = useRouter();

  const params = useParams<{
    tenantSlug: string;
  }>();

  const { session, loading } = useAuth();

  useEffect(() => {
    if (!loading && !session) {
      router.replace(`/${params.tenantSlug}/login`);
    }
  }, [loading, session, params.tenantSlug, router]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7F7F5]">
        <p className="text-sm text-[#999999]">Loading workspace...</p>
      </div>
    );
  }

  if (!session) {
    return null;
  }

  return (
    <OperationalShell>
      <WaiterOperationsPage tenantSlug={params.tenantSlug} />
    </OperationalShell>
  );
}
