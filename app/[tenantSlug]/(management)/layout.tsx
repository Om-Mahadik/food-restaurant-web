import type { ReactNode } from "react";

import { AuthProvider } from "@/context/AuthContext";
import { TenantProvider } from "@/context/TenantContext";
import RestaurantShell from "@/components/layout/RestaurantShell";

import type { Tenant } from "@/types/tenant";

interface ManagementLayoutProps {
  children: ReactNode;
  params: Promise<{
    tenantSlug: string;
  }>;
}

export default async function ManagementLayout({
  children,
  params,
}: ManagementLayoutProps) {
  const { tenantSlug } = await params;

  const tenant: Tenant = {
    _id: "temp-id",
    name: tenantSlug,
    slug: tenantSlug,
    databaseName: `food_${tenantSlug}`,
    status: "active",
  };

  return (
    <TenantProvider tenant={tenant} enabledModules={[]}>
      <AuthProvider tenantSlug={tenantSlug}>
        <RestaurantShell>{children}</RestaurantShell>
      </AuthProvider>
    </TenantProvider>
  );
}
