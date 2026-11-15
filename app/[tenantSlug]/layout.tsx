import type { ReactNode } from "react";

import { AuthProvider } from "@/context/AuthContext";
import { TenantProvider } from "@/context/TenantContext";

import type { Tenant } from "@/types/tenant";

interface TenantLayoutProps {
  children: ReactNode;
  params: Promise<{
    tenantSlug: string;
  }>;
}

export default async function TenantLayout({
  children,
  params,
}: TenantLayoutProps) {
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
      <AuthProvider tenantSlug={tenantSlug}>{children}</AuthProvider>
    </TenantProvider>
  );
}
