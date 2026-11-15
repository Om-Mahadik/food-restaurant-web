"use client";

import Link from "next/link";
import { useParams, usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  BarChart3,
  ChevronDown,
  ClipboardList,
  CreditCard,
  LayoutDashboard,
  Menu as MenuIcon,
  Users,
  Utensils,
} from "lucide-react";

import { MANAGEMENT_NAVIGATION } from "@/config/navigation";
import { useAuth } from "@/context/AuthContext";

const NAVIGATION_ICONS = {
  Dashboard: LayoutDashboard,
  Menu: Utensils,
  Tables: MenuIcon,
  Orders: ClipboardList,
  Staff: Users,
  Billing: CreditCard,
  Analytics: BarChart3,
} as const;

export default function ManagementNavigation() {
  const pathname = usePathname();
  const router = useRouter();

  const params = useParams<{
    tenantSlug: string;
  }>();

  const { session, hasPermission } = useAuth();

  const tenantSlug = params.tenantSlug;

  /*
   * Keep track of which expandable navigation
   * sections are currently open.
   */
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({});

  /*
   * Automatically open a section when the current
   * route belongs to that section.
   */
  useEffect(() => {
    const activeSections: Record<string, boolean> = {};

    MANAGEMENT_NAVIGATION.forEach((item) => {
      if (!item.children?.length) {
        return;
      }

      const basePath = `/${tenantSlug}${item.href}`;

      if (pathname.startsWith(basePath)) {
        activeSections[item.label] = true;
      }
    });

    setOpenSections((current) => ({
      ...current,
      ...activeSections,
    }));
  }, [pathname, tenantSlug]);

  if (!session) {
    return null;
  }

  const navigation = MANAGEMENT_NAVIGATION.filter((item) => {
    if (item.permission && !hasPermission(item.permission)) {
      return false;
    }

    return true;
  });

  function toggleSection(label: string) {
    setOpenSections((current) => ({
      ...current,
      [label]: !current[label],
    }));
  }

  return (
    <nav className="space-y-1">
      {navigation.map((item) => {
        const href = `/${tenantSlug}${item.href}`;

        const hasChildren =
          Array.isArray(item.children) && item.children.length > 0;

        const isDashboard = item.href === "";

        const isActive = isDashboard
          ? pathname === `/${tenantSlug}`
          : hasChildren
            ? pathname === href
            : pathname === href || pathname.startsWith(`${href}/`);

        const Icon =
          NAVIGATION_ICONS[item.label as keyof typeof NAVIGATION_ICONS] ??
          LayoutDashboard;

        /*
         * Expandable navigation item
         *
         * Example:
         * Menu
         *   ├── Menu Items
         *   ├── Categories
         *   └── Collections
         *
         * Tables
         *   ├── Overview
         *   ├── Zones
         *   └── QR Codes
         */
        if (hasChildren) {
          const isOpen = openSections[item.label] ?? false;

          return (
            <div key={item.label}>
              <button
                type="button"
                onClick={() => {
                  /*
                   * If section is closed:
                   * - open it
                   * - navigate to its first child
                   *
                   * If already open:
                   * - simply collapse it
                   */
                  if (!isOpen) {
                    setOpenSections((current) => ({
                      ...current,
                      [item.label]: true,
                    }));

                    const firstChild = item.children?.[0];

                    if (firstChild) {
                      router.push(`/${tenantSlug}${firstChild.href}`);
                    }

                    return;
                  }

                  toggleSection(item.label);
                }}
                className={[
                  "group flex w-full items-center gap-3 rounded-lg px-3 py-2.5",
                  "text-[13px] font-medium transition-colors duration-150",
                  isActive
                    ? "bg-white/[0.10] text-white"
                    : "text-white/50 hover:bg-white/[0.06] hover:text-white",
                ].join(" ")}
              >
                <Icon
                  size={17}
                  strokeWidth={1.8}
                  className={
                    isActive
                      ? "text-white"
                      : "text-white/40 group-hover:text-white/80"
                  }
                />

                <span className="flex-1 text-left">{item.label}</span>

                <ChevronDown
                  size={15}
                  strokeWidth={1.8}
                  className={[
                    "text-white/30 transition-transform duration-200",
                    isOpen ? "rotate-180" : "",
                  ].join(" ")}
                />
              </button>

              {/* SUB NAVIGATION */}
              {isOpen && (
                <div className="ml-[17px] mt-1 border-l border-white/[0.08] pl-3">
                  <div className="space-y-0.5">
                    {item.children?.map((child) => {
                      /*
                       * Respect child permissions as well.
                       */
                      if (
                        child.permission &&
                        !hasPermission(child.permission)
                      ) {
                        return null;
                      }

                      const childHref = `/${tenantSlug}${child.href}`;

                      const childActive =
                        pathname === childHref ||
                        pathname.startsWith(`${childHref}/`);

                      return (
                        <Link
                          key={child.label}
                          href={childHref}
                          className={[
                            "group flex items-center gap-2.5 rounded-md px-3 py-2",
                            "text-[12px] font-medium transition-colors duration-150",
                            childActive
                              ? "bg-white/[0.08] text-white"
                              : "text-white/40 hover:bg-white/[0.05] hover:text-white/80",
                          ].join(" ")}
                        >
                          <span
                            className={[
                              "h-1.5 w-1.5 rounded-full transition-colors",
                              childActive
                                ? "bg-[#E76F3C]"
                                : "bg-white/20 group-hover:bg-white/40",
                            ].join(" ")}
                          />

                          <span>{child.label}</span>

                          {childActive && (
                            <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#E76F3C]" />
                          )}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        }

        /*
         * NORMAL NAVIGATION ITEM
         */
        return (
          <Link
            key={item.label}
            href={href}
            className={[
              "group flex items-center gap-3 rounded-lg px-3 py-2.5",
              "text-[13px] font-medium transition-colors duration-150",
              isActive
                ? "bg-white/[0.10] text-white"
                : "text-white/50 hover:bg-white/[0.06] hover:text-white",
            ].join(" ")}
          >
            <Icon
              size={17}
              strokeWidth={1.8}
              className={
                isActive
                  ? "text-white"
                  : "text-white/40 group-hover:text-white/80"
              }
            />

            <span>{item.label}</span>

            {isActive && (
              <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#E76F3C]" />
            )}
          </Link>
        );
      })}
    </nav>
  );
}
