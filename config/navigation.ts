import { MODULES, type ModuleKey } from "./modules";
import { PERMISSIONS, type Permission } from "./permissions";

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
