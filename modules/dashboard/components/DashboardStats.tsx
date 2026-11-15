const stats = [
  {
    label: "Today's Orders",
    value: "24",
    description: "Orders received today",
  },
  {
    label: "Revenue",
    value: "₹12,480",
    description: "Today's total revenue",
  },
  {
    label: "Tables",
    value: "8 / 12",
    description: "Currently occupied",
  },
  {
    label: "Staff",
    value: "6",
    description: "Active staff members",
  },
];

export default function DashboardStats() {
  return (
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <p className="text-sm font-medium text-slate-500">{stat.label}</p>

          <p className="mt-3 text-2xl font-semibold tracking-tight text-slate-950">
            {stat.value}
          </p>

          <p className="mt-1 text-xs text-slate-400">{stat.description}</p>
        </div>
      ))}
    </section>
  );
}
