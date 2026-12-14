import type { Permission } from "./permissions";

export const ROLE_PERMISSIONS: Record<string, readonly Permission[]> = {
  owner: [
    "menu.view",
    "menu.manage",
    "staff.view",
    "staff.create",
    "staff.update",
    "staff.delete",
    "table.view",
    "table.manage",
    "table.occupy",
    "table.reset",
    "order.view",
    "order.create",
    "order.manage",
    "restaurant-profile.view",
    "restaurant-profile.manage",
    "banner.view",
    "banner.manage",
  ],

  manager: [
    "menu.view",
    "menu.manage",
    "staff.view",
    "staff.create",
    "staff.update",
    "table.view",
    "table.manage",
    "table.occupy",
    "table.reset",
    "order.view",
    "order.create",
    "order.manage",
    "restaurant-profile.view",
    "restaurant-profile.manage",
    "banner.view",
    "banner.manage",
  ],

  waiter: [
    "menu.view",
    "table.view",
    "table.occupy",
    "table.reset",
    "order.view",
    "order.create",
  ],

  kitchen: ["menu.view", "table.view", "order.view"],

  cashier: ["menu.view", "table.view", "order.view"],
};
