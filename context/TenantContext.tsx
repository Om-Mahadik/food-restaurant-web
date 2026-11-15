"use client";

import { createContext, useContext, type ReactNode } from "react";

import { ALL_MODULES, type ModuleKey } from "@/config/modules";
import type { Tenant } from "@/types/tenant";

interface TenantContextValue {
  tenant: Tenant;
  enabledModules: readonly ModuleKey[];
}

const TenantContext = createContext<TenantContextValue | undefined>(undefined);

interface TenantProviderProps {
  tenant: Tenant;
  enabledModules?: readonly ModuleKey[];
  children: ReactNode;
}

export function TenantProvider({
  tenant,
  enabledModules = ALL_MODULES,
  children,
}: TenantProviderProps) {
  return (
    <TenantContext.Provider
      value={{
        tenant,
        enabledModules,
      }}
    >
      {children}
    </TenantContext.Provider>
  );
}

export function useTenant() {
  const context = useContext(TenantContext);

  if (!context) {
    throw new Error("useTenant must be used inside TenantProvider");
  }

  return context;
}
