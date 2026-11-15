import type { NavigationItem } from "@/config/navigation";
import type { ModuleKey } from "@/config/modules";
import type { Permission } from "@/config/permissions";

import { hasModule } from "@/lib/modules/module.utils";
import { hasPermission } from "@/lib/auth/permissions";

interface NavigationContext {
  enabledModules: readonly ModuleKey[];
  permissions: readonly Permission[];
}

export function getVisibleNavigation(
  navigation: NavigationItem[],
  context: NavigationContext,
): NavigationItem[] {
  return navigation.filter((item) => {
    if (item.module && !hasModule(context.enabledModules, item.module)) {
      return false;
    }

    if (
      item.permission &&
      !hasPermissionFromList(context.permissions, item.permission)
    ) {
      return false;
    }

    return true;
  });
}

function hasPermissionFromList(
  permissions: readonly Permission[],
  permission: Permission,
): boolean {
  return permissions.includes(permission);
}
