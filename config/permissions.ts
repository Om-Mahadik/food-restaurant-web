export const PERMISSIONS = {
  MENU_VIEW: "menu.view",
  MENU_MANAGE: "menu.manage",

  STAFF_VIEW: "staff.view",
  STAFF_CREATE: "staff.create",
  STAFF_UPDATE: "staff.update",
  STAFF_DELETE: "staff.delete",

  TABLE_VIEW: "table.view",
  TABLE_MANAGE: "table.manage",
  TABLE_OCCUPY: "table.occupy",
  TABLE_RESET: "table.reset",

  ORDER_VIEW: "order.view",
  ORDER_CREATE: "order.create",
  ORDER_MANAGE: "order.manage",

  RESTAURANT_PROFILE_VIEW: "restaurant-profile.view",
  RESTAURANT_PROFILE_MANAGE: "restaurant-profile.manage",

  BANNER_VIEW: "banner.view",
  BANNER_MANAGE: "banner.manage",
} as const;

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];
