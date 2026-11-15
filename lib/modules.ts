import { ALL_MODULES, type ModuleKey } from "@/config/modules";

export function getEnabledModules(): readonly ModuleKey[] {
  return ALL_MODULES;
}
