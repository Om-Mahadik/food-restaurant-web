import type { Permission } from "@/config/permissions";

export function hasPermission(
  permissions: Permission[],
  permission: Permission,
) {
  return permissions.includes(permission);
}

export function hasAnyPermission(
  permissions: Permission[],
  requiredPermissions: Permission[],
) {
  return requiredPermissions.some((permission) =>
    permissions.includes(permission),
  );
}

export function hasAllPermissions(
  permissions: Permission[],
  requiredPermissions: Permission[],
) {
  return requiredPermissions.every((permission) =>
    permissions.includes(permission),
  );
}
