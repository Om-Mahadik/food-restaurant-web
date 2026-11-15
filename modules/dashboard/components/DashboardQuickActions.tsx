"use client";

import Link from "next/link";
import { useParams } from "next/navigation";

const actions = [
  {
    label: "Add menu item",
    description: "Create a new item for your menu",
    href: "/menu",
  },
  {
    label: "Manage tables",
    description: "View and manage restaurant tables",
    href: "/tables",
  },
  {
    label: "View orders",
    description: "Check today's restaurant orders",
    href: "/orders",
  },
  {
    label: "Manage staff",
    description: "View your restaurant team",
    href: "/staff",
  },
];

export default function DashboardQuickActions() {
  const params = useParams<{ tenantSlug: string }>();
  const tenantSlug = params.tenantSlug;

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-5">
        <h2 className="text-base font-semibold text-slate-950">
          Quick actions
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Common things you may want to do.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {actions.map((action) => (
          <Link
            key={action.label}
            href={`/${tenantSlug}${action.href}`}
            className="group rounded-xl border border-slate-200 p-4 transition hover:border-slate-300 hover:bg-slate-50"
          >
            <p className="text-sm font-medium text-slate-900">{action.label}</p>

            <p className="mt-1 text-xs leading-5 text-slate-500">
              {action.description}
            </p>

            <span className="mt-3 inline-block text-xs font-medium text-slate-700 transition group-hover:translate-x-0.5">
              Open →
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
