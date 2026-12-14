import { MODULES } from "./modules";
import { PERMISSIONS, type Permission } from "./permissions";
import type { ModuleKey } from "./modules";

export type NavigationItem = {
  label: string;
  href: string;
  module?: ModuleKey;
  permission?: Permission;
  children?: NavigationItem[];
};

export const MANAGEMENT_NAVIGATION: NavigationItem[] = [
  {
    label: "Dashboard",
    href: "",
  },

  {
    label: "Menu",
    href: "/menu",
    module: MODULES.MENU,
    permission: PERMISSIONS.MENU_VIEW,
    children: [
      {
        label: "Menu Items",
        href: "/menu/items",
        permission: PERMISSIONS.MENU_VIEW,
      },
      {
        label: "Categories",
        href: "/menu/categories",
        permission: PERMISSIONS.MENU_MANAGE,
      },
      {
        label: "Collections",
        href: "/menu/collections",
        permission: PERMISSIONS.MENU_MANAGE,
      },
    ],
  },

  {
    label: "Tables",
    href: "/tables",
    module: MODULES.TABLES,
    permission: PERMISSIONS.TABLE_VIEW,
    children: [
      {
        label: "Tables",
        href: "/tables/tables",
        permission: PERMISSIONS.TABLE_VIEW,
      },
      {
        label: "Zones",
        href: "/tables/zones",
        permission: PERMISSIONS.TABLE_MANAGE,
      },
      {
        label: "QR Codes",
        href: "/tables/qr-codes",
        permission: PERMISSIONS.TABLE_MANAGE,
      },
    ],
  },

  {
    label: "Storefront",
    href: "/storefront",
    permission: PERMISSIONS.RESTAURANT_PROFILE_VIEW,
    children: [
      {
        label: "Banners",
        href: "/storefront/banners",
        permission: PERMISSIONS.BANNER_VIEW,
      },
      {
        label: "Restaurant Profile",
        href: "/storefront/profile",
        permission: PERMISSIONS.RESTAURANT_PROFILE_VIEW,
      },
      {
        label: "Photos & Branding",
        href: "/storefront/photos",
        permission: PERMISSIONS.RESTAURANT_PROFILE_MANAGE,
      },
      {
        label: "Promotions",
        href: "/storefront/promotions",
        permission: PERMISSIONS.RESTAURANT_PROFILE_MANAGE,
      },
    ],
  },

  {
    label: "Orders",
    href: "/orders",
    module: MODULES.ORDER_MANAGEMENT,
    permission: PERMISSIONS.ORDER_VIEW,
  },

  {
    label: "Staff",
    href: "/staff",
    module: MODULES.STAFF,
    permission: PERMISSIONS.STAFF_VIEW,
  },

  {
    label: "Billing",
    href: "/billing",
    module: MODULES.BILLING,
  },

  {
    label: "Analytics",
    href: "/analytics",
    module: MODULES.ANALYTICS,
  },
];
