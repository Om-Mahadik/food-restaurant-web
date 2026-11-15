import type { ModuleKey } from "@/config/modules";
import { MODULE_DEPENDENCIES } from "@/config/moduleDependencies";

export function hasModule(
  enabledModules: readonly ModuleKey[],
  module: ModuleKey,
): boolean {
  return enabledModules.includes(module);
}

export function hasRequiredModules(
  enabledModules: readonly ModuleKey[],
  module: ModuleKey,
): boolean {
  if (!enabledModules.includes(module)) {
    return false;
  }

  return MODULE_DEPENDENCIES[module].every((dependency) =>
    enabledModules.includes(dependency),
  );
}

export function getAvailableModules(
  enabledModules: readonly ModuleKey[],
): ModuleKey[] {
  return enabledModules.filter((module) =>
    hasRequiredModules(enabledModules, module),
  );
}
