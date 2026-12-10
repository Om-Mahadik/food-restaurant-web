"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import Link from "next/link";
import { useParams, usePathname } from "next/navigation";

import {
  LayoutDashboard,
  BarChart3,
  Blocks,
  Utensils,
  Table2,
  Store,
  ClipboardList,
  Users,
  CreditCard,
  Tags,
  QrCode,
  Image as ImageIcon,
  Megaphone,
  Search,
  X,
  ChevronDown,
  type LucideIcon,
} from "lucide-react";

import { MANAGEMENT_NAVIGATION } from "@/config/navigation";
import type { NavigationItem } from "@/config/navigation";
import type { Permission } from "@/config/permissions";
import { useAuth } from "@/context/AuthContext";

const NAVIGATION_ICONS: Record<string, LucideIcon> = {
  Dashboard: LayoutDashboard,
  Menu: Utensils,
  "Menu Items": Utensils,
  Categories: Tags,
  Collections: Tags,
  Tables: Table2,
  Zones: Table2,
  "QR Codes": QrCode,
  Storefront: Store,
  "Restaurant Profile": Store,
  "Photos & Branding": ImageIcon,
  Promotions: Megaphone,
  Orders: ClipboardList,
  Staff: Users,
  Billing: CreditCard,
  Analytics: BarChart3,
};

const NAVIGATION_COLORS: Record<
  string,
  {
    icon: string;
    background: string;
    border: string;
    glow: string;
    activeBackground: string;
  }
> = {
  Menu: {
    icon: "text-[#91A8FF]",
    background: "bg-[#252D48]",
    border: "border-[#647CEB]/25",
    glow: "shadow-[0_0_24px_rgba(112,137,255,0.12)]",
    activeBackground: "bg-[#303D67]",
  },
  Tables: {
    icon: "text-[#5BE0B0]",
    background: "bg-[#183A35]",
    border: "border-[#5BE0B0]/25",
    glow: "shadow-[0_0_24px_rgba(91,224,176,0.12)]",
    activeBackground: "bg-[#205044]",
  },
  Storefront: {
    icon: "text-[#FFBD72]",
    background: "bg-[#42301F]",
    border: "border-[#FFBD72]/25",
    glow: "shadow-[0_0_24px_rgba(255,189,114,0.12)]",
    activeBackground: "bg-[#594027]",
  },
  Orders: {
    icon: "text-[#F49AD8]",
    background: "bg-[#40263B]",
    border: "border-[#F49AD8]/25",
    glow: "shadow-[0_0_24px_rgba(244,154,216,0.12)]",
    activeBackground: "bg-[#58354F]",
  },
  Staff: {
    icon: "text-[#79D6F5]",
    background: "bg-[#243B48]",
    border: "border-[#79D6F5]/25",
    glow: "shadow-[0_0_24px_rgba(121,214,245,0.12)]",
    activeBackground: "bg-[#304F60]",
  },
  Billing: {
    icon: "text-[#B9A0FF]",
    background: "bg-[#33294A]",
    border: "border-[#B9A0FF]/25",
    glow: "shadow-[0_0_24px_rgba(185,160,255,0.12)]",
    activeBackground: "bg-[#463763]",
  },
  Analytics: {
    icon: "text-[#F5D36D]",
    background: "bg-[#453B20]",
    border: "border-[#F5D36D]/25",
    glow: "shadow-[0_0_24px_rgba(245,211,109,0.12)]",
    activeBackground: "bg-[#5A4D29]",
  },
  Dashboard: {
    icon: "text-[#8FC7FF]",
    background: "bg-[#20364A]",
    border: "border-[#8FC7FF]/25",
    glow: "shadow-[0_0_24px_rgba(143,199,255,0.12)]",
    activeBackground: "bg-[#2B4962]",
  },
};

const DEFAULT_COLOR = {
  icon: "text-white/75",
  background: "bg-white/[0.07]",
  border: "border-white/[0.10]",
  glow: "",
  activeBackground: "bg-white/[0.12]",
};

function getIcon(label: string): LucideIcon {
  return NAVIGATION_ICONS[label] || Blocks;
}

function getColor(label: string) {
  return NAVIGATION_COLORS[label] || DEFAULT_COLOR;
}

function getCategoryColor(label: string) {
  return NAVIGATION_COLORS[label] || DEFAULT_COLOR;
}

function getVisibleNavigation(
  navigation: NavigationItem[],
  hasPermission: (permission: Permission) => boolean,
): NavigationItem[] {
  return navigation
    .filter((item) => !item.permission || hasPermission(item.permission))
    .map((item) => ({
      ...item,
      children: item.children?.filter(
        (child) => !child.permission || hasPermission(child.permission),
      ),
    }))
    .filter((item) => !item.children || item.children.length > 0);
}

export default function MobileNavigation() {
  const params = useParams();
  const pathname = usePathname();

  const tenantSlug = params.tenantSlug as string;

  const { session, hasPermission } = useAuth();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [openSection, setOpenSection] = useState<string | null>(null);

  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const dragStart = useRef<{
    startY: number;
    startTime: number;
    pointerId: number;
  } | null>(null);

  const navigation = useMemo(
    () => getVisibleNavigation(MANAGEMENT_NAVIGATION, hasPermission),
    [hasPermission],
  );

  const getHref = (href: string) => `/${tenantSlug}${href}`;

  const isActive = (href: string) => {
    const fullHref = getHref(href);

    if (href === "") {
      return pathname === fullHref;
    }

    return pathname === fullHref || pathname.startsWith(`${fullHref}/`);
  };

  useEffect(() => {
    const activeSection = navigation.find((item) =>
      item.children?.some((child) => isActive(child.href)),
    );

    if (activeSection) {
      setOpenSection(activeSection.label);
    }
  }, [pathname, navigation]);

  useEffect(() => {
    if (!drawerOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setDrawerOpen(false);
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleEscape);
    };
  }, [drawerOpen]);

  useEffect(() => {
    if (!drawerOpen) {
      setSearch("");
      setDragOffset(0);
      setIsDragging(false);
      dragStart.current = null;
    }
  }, [drawerOpen]);

  const toggleSection = (label: string) => {
    setOpenSection((previous) => (previous === label ? null : label));
  };

  const handleDragStart = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;

    dragStart.current = {
      startY: event.clientY,
      startTime: Date.now(),
      pointerId: event.pointerId,
    };

    event.currentTarget.setPointerCapture(event.pointerId);
    setIsDragging(true);
  };

  const handleDragMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragStart.current) return;
    if (dragStart.current.pointerId !== event.pointerId) return;

    const distance = event.clientY - dragStart.current.startY;
    setDragOffset(Math.max(0, distance));
  };

  const handleDragEnd = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragStart.current) return;
    if (dragStart.current.pointerId !== event.pointerId) return;

    const distance = Math.max(0, event.clientY - dragStart.current.startY);

    const elapsed = Math.max(1, Date.now() - dragStart.current.startTime);

    const velocity = distance / elapsed;

    const shouldClose = distance > 140 || (distance > 40 && velocity > 0.65);

    dragStart.current = null;
    setIsDragging(false);

    if (shouldClose) {
      setDrawerOpen(false);
    }

    setDragOffset(0);
  };

  const filteredNavigation = navigation
    .map((item) => {
      if (!search.trim()) return item;

      const query = search.toLowerCase();

      const parentMatches = item.label.toLowerCase().includes(query);

      const matchingChildren = item.children?.filter((child) =>
        child.label.toLowerCase().includes(query),
      );

      if (parentMatches) return item;

      if (matchingChildren?.length) {
        return {
          ...item,
          children: matchingChildren,
        };
      }

      return null;
    })
    .filter((item): item is NavigationItem => item !== null);

  if (!session) return null;

  return (
    <>
      {/* Floating Bottom Dock */}
      <nav className="fixed bottom-4 left-1/2 z-[80] flex w-[calc(100%-40px)] max-w-[340px] -translate-x-1/2 items-center justify-around rounded-full border border-white/[0.12] bg-[#191919]/95 px-3 py-2.5 shadow-[0_8px_28px_rgba(0,0,0,0.35)] backdrop-blur-2xl md:hidden">
        <Link
          href={getHref("")}
          className={`flex min-w-[88px] flex-col items-center justify-center gap-1.5 rounded-full px-4 py-2 transition-all duration-200 ${
            isActive("")
              ? "bg-white/[0.10] text-white"
              : "text-white/45 hover:bg-white/[0.05] hover:text-white"
          }`}
        >
          <LayoutDashboard size={27} strokeWidth={1.9} />
          <span className="text-[11px] font-semibold tracking-wide">Home</span>
        </Link>

        <Link
          href={getHref("/analytics")}
          className={`flex min-w-[88px] flex-col items-center justify-center gap-1.5 rounded-full px-4 py-2 transition-all duration-200 ${
            isActive("/analytics")
              ? "bg-[#F5D36D]/10 text-[#F5D36D]"
              : "text-white/45 hover:bg-white/[0.05] hover:text-white"
          }`}
        >
          <BarChart3 size={27} strokeWidth={1.9} />
          <span className="text-[11px] font-semibold tracking-wide">
            Analytics
          </span>
        </Link>

        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className={`flex min-w-[88px] flex-col items-center justify-center gap-1.5 rounded-full px-4 py-2 transition-all duration-200 ${
            drawerOpen
              ? "bg-[#91A8FF]/10 text-[#91A8FF]"
              : "text-white/45 hover:bg-white/[0.05] hover:text-white"
          }`}
        >
          <Blocks size={27} strokeWidth={1.9} />
          <span className="text-[11px] font-semibold tracking-wide">Apps</span>
        </button>
      </nav>

      {/* Backdrop */}
      <div
        onClick={() => setDrawerOpen(false)}
        style={{
          opacity: drawerOpen ? Math.max(0.15, 1 - dragOffset / 700) : 0,
        }}
        className={`fixed inset-0 z-[89] bg-black/60 backdrop-blur-[3px] transition-opacity duration-300 md:hidden ${
          drawerOpen ? "visible" : "invisible"
        }`}
      />

      {/* Apps Drawer */}
      <div
        style={{
          transform: drawerOpen
            ? `translateY(${dragOffset}px)`
            : "translateY(100%)",
          transition: isDragging
            ? "none"
            : "transform 320ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
        className="fixed inset-x-0 bottom-0 z-[90] flex h-[90dvh] flex-col overflow-hidden rounded-t-[30px] border-t border-white/[0.10] bg-[#111111] shadow-[0_-25px_100px_rgba(0,0,0,0.55)] md:hidden"
      >
        {/* Drag Handle */}
        <div
          onPointerDown={handleDragStart}
          onPointerMove={handleDragMove}
          onPointerUp={handleDragEnd}
          onPointerCancel={handleDragEnd}
          className="flex shrink-0 cursor-grab touch-none items-center justify-center px-5 pb-4 pt-3 active:cursor-grabbing"
        >
          <div className="h-[5px] w-12 rounded-full bg-white/25 transition-colors active:bg-white/50" />
        </div>

        {/* Header */}
        <div className="shrink-0 px-5 pb-5">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight text-white">
                Applications
              </h2>
              <p className="mt-1 text-[13px] text-white/45">
                Everything your restaurant needs.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.05] text-white/65 transition hover:bg-white/10 hover:text-white"
              aria-label="Close applications"
            >
              <X size={20} />
            </button>
          </div>

          {/* Search */}
          <div className="flex h-[50px] items-center gap-3 rounded-2xl border border-white/[0.08] bg-[#1B1B1B] px-4 transition focus-within:border-white/20">
            <Search size={19} className="shrink-0 text-white/40" />

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search applications..."
              className="w-full bg-transparent text-[15px] text-white outline-none placeholder:text-white/35"
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="text-white/45 hover:text-white"
                aria-label="Clear search"
              >
                <X size={17} />
              </button>
            )}
          </div>
        </div>

        {/* Navigation */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-8">
          <div className="space-y-3">
            {filteredNavigation.map((item) => {
              const Icon = getIcon(item.label);
              const color = getColor(item.label);
              const hasChildren = Boolean(item.children?.length);
              const expanded = openSection === item.label;
              const parentActive = isActive(item.href);

              // Standalone applications
              if (!hasChildren) {
                return (
                  <Link
                    key={item.label}
                    href={getHref(item.href)}
                    onClick={() => setDrawerOpen(false)}
                    className={`flex min-h-[64px] items-center gap-4 rounded-2xl border px-4 transition ${
                      parentActive
                        ? `${color.border} ${color.activeBackground} text-white`
                        : "border-white/[0.06] bg-white/[0.025] text-white/65 hover:bg-white/[0.06]"
                    }`}
                  >
                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-xl border ${color.background} ${color.border} ${color.icon} ${
                        parentActive ? color.glow : ""
                      }`}
                    >
                      <Icon size={21} strokeWidth={1.8} />
                    </div>

                    <span className="flex-1 text-[15px] font-medium">
                      {item.label}
                    </span>

                    {parentActive && (
                      <span className="h-1.5 w-1.5 rounded-full bg-white" />
                    )}
                  </Link>
                );
              }

              return (
                <section
                  key={item.label}
                  className={`overflow-hidden rounded-[22px] border transition-colors duration-200 ${
                    expanded
                      ? `${color.border} bg-[#191919]`
                      : "border-white/[0.07] bg-[#161616]"
                  }`}
                >
                  {/* Category Header */}
                  <button
                    type="button"
                    onClick={() => toggleSection(item.label)}
                    aria-expanded={expanded}
                    className={`flex min-h-[68px] w-full items-center gap-3 px-4 text-left transition ${
                      expanded || parentActive
                        ? "text-white"
                        : "text-white/75 hover:text-white"
                    }`}
                  >
                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-xl border transition-all ${
                        color.background
                      } ${color.border} ${color.icon} ${
                        expanded ? `${color.glow} scale-[1.03]` : ""
                      }`}
                    >
                      <Icon size={21} strokeWidth={1.8} />
                    </div>

                    <div className="flex-1">
                      <span className="block text-[15px] font-semibold">
                        {item.label}
                      </span>
                      <span className="mt-0.5 block text-xs text-white/35">
                        {item.children?.length} applications
                      </span>
                    </div>

                    <div
                      className={`flex h-9 w-9 items-center justify-center rounded-xl transition-colors ${
                        expanded ? color.background : "bg-white/[0.035]"
                      }`}
                    >
                      <ChevronDown
                        size={18}
                        className={`transition-transform duration-300 ${
                          expanded
                            ? `${color.icon} rotate-180`
                            : "text-white/45"
                        }`}
                      />
                    </div>
                  </button>

                  {/* App Icon Grid */}
                  <div
                    className={`grid transition-[grid-template-rows] duration-300 ease-in-out ${
                      expanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="border-t border-white/[0.07] px-3 pb-5 pt-4">
                        <div className="grid grid-cols-3 gap-x-2 gap-y-5">
                          {item.children?.map((child) => {
                            const ChildIcon = getIcon(child.label);
                            const childActive = isActive(child.href);

                            return (
                              <Link
                                key={child.label}
                                href={getHref(child.href)}
                                onClick={() => setDrawerOpen(false)}
                                className="group flex min-w-0 flex-col items-center gap-2.5 rounded-2xl py-1 text-center"
                              >
                                <div
                                  className={`relative flex h-[72px] w-[72px] items-center justify-center overflow-hidden rounded-[22px] border transition-all duration-200 group-active:scale-95 ${
                                    childActive
                                      ? `${color.border} ${color.activeBackground} ${color.icon} ${color.glow}`
                                      : `${color.border} ${color.background} ${color.icon} group-hover:brightness-125`
                                  }`}
                                >
                                  <div className="absolute inset-0 bg-gradient-to-br from-white/[0.10] via-transparent to-black/10" />

                                  <ChildIcon
                                    size={29}
                                    strokeWidth={1.7}
                                    className="relative z-10"
                                  />

                                  {childActive && (
                                    <span
                                      className={`absolute right-2 top-2 h-1.5 w-1.5 rounded-full ${color.icon.replace("text-", "bg-")} shadow-[0_0_9px_currentColor]`}
                                    />
                                  )}
                                </div>

                                <span
                                  className={`max-w-full px-1 text-[13px] font-medium leading-[1.4] transition-colors ${
                                    childActive
                                      ? "text-white"
                                      : "text-white/60 group-hover:text-white/90"
                                  }`}
                                >
                                  {child.label}
                                </span>
                              </Link>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                </section>
              );
            })}

            {filteredNavigation.length === 0 && (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/[0.05]">
                  <Search size={25} className="text-white/30" />
                </div>

                <p className="text-[15px] font-medium text-white/70">
                  No applications found
                </p>

                <p className="mt-1 text-[13px] text-white/40">
                  Try searching with another name.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
