"use client";

import Link from "next/link";
import { useParams, usePathname } from "next/navigation";
import {
  ArrowLeft,
  ClipboardList,
  LayoutGrid,
  LogOut,
  Utensils,
} from "lucide-react";

import { useAuth } from "@/context/AuthContext";
import { useTenant } from "@/context/TenantContext";

export default function OperationalSidebar() {
  const pathname = usePathname();

  const params = useParams<{
    tenantSlug: string;
  }>();

  const { tenant } = useTenant();
  const { session, logout } = useAuth();

  const tenantSlug = params.tenantSlug;

  const navigation = [
    {
      label: "Tables",
      href: `/${tenantSlug}/operations`,
      icon: LayoutGrid,
    },
    {
      label: "Orders",
      href: `/${tenantSlug}/operations/orders`,
      icon: ClipboardList,
    },
    {
      label: "Menu",
      href: `/${tenantSlug}/operations/menu`,
      icon: Utensils,
    },
  ];

  const initials =
    session?.user.name
      ?.split(" ")
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() ?? "U";

  return (
    <aside className="hidden w-[230px] shrink-0 bg-[#0A0A0A] text-white lg:flex lg:flex-col">
      {/* Brand */}
      <div className="flex h-[72px] items-center border-b border-white/[0.07] px-5">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-sm font-bold text-black">
            F
          </div>

          <div>
            <p className="text-sm font-semibold">FoodApp</p>

            <p className="text-[9px] uppercase tracking-[0.16em] text-white/30">
              Operations
            </p>
          </div>
        </div>
      </div>

      {/* Restaurant */}
      <div className="border-b border-white/[0.07] px-4 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-xs font-bold text-black">
            {tenant.name.charAt(0).toUpperCase()}
          </div>

          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-white/90">
              {tenant.name}
            </p>

            <div className="mt-1 flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#63C174]" />

              <span className="text-[10px] text-white/35">Operational</span>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-6">
        <p className="mb-3 px-2 text-[9px] font-semibold uppercase tracking-[0.18em] text-white/25">
          Workspace
        </p>

        <div className="space-y-1">
          {navigation.map((item) => {
            const Icon = item.icon;

            const isActive =
              item.href === `/${tenantSlug}/operations`
                ? pathname === item.href
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.label}
                href={item.href}
                className={[
                  "flex items-center gap-3 rounded-lg px-3 py-2.5",
                  "text-[13px] font-medium transition-colors",
                  isActive
                    ? "bg-white/[0.10] text-white"
                    : "text-white/45 hover:bg-white/[0.05] hover:text-white",
                ].join(" ")}
              >
                <Icon
                  size={17}
                  strokeWidth={1.8}
                  className={isActive ? "text-[#E76F3C]" : "text-white/35"}
                />

                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Bottom */}
      <div className="space-y-2 border-t border-white/[0.07] p-3">
        <Link
          href={`/${tenantSlug}`}
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-xs text-white/40 transition hover:bg-white/[0.05] hover:text-white"
        >
          <ArrowLeft size={16} strokeWidth={1.8} />
          Management
        </Link>

        <button
          type="button"
          onClick={logout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-xs text-white/40 transition hover:bg-white/[0.05] hover:text-white"
        >
          <LogOut size={16} strokeWidth={1.8} />
          Sign out
          <span className="ml-auto flex h-7 w-7 items-center justify-center rounded-full bg-white text-[9px] font-bold text-black">
            {initials}
          </span>
        </button>
      </div>
    </aside>
  );
}
