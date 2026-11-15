import type { Permission } from "@/config/permissions";
import type { Role } from "@/config/roles";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
}

export interface TenantMembership {
  tenantId: string;
  tenantSlug: string;
  role: Role;
  permissions: Permission[];
}

export interface AuthSession {
  user: AuthUser;
  membership: TenantMembership;
}
