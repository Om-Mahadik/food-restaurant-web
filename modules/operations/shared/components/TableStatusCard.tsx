import type { TableStatus } from "@/modules/tables/types/table";

interface TableStatusCardProps {
  table: string;
  status: TableStatus | "billing";
  guests?: number;
  orderCount?: number;
  onClick?: () => void;
  disabled?: boolean;
}

const STATUS_CONFIG = {
  available: {
    label: "Available",
    dot: "bg-[#63C174]",
    text: "text-[#438B50]",
    background: "bg-[#F4FAF5]",
  },
  occupied: {
    label: "Occupied",
    dot: "bg-[#E76F3C]",
    text: "text-[#C65D30]",
    background: "bg-[#FFF7F3]",
  },
  reserved: {
    label: "Reserved",
    dot: "bg-[#D5A936]",
    text: "text-[#9B781E]",
    background: "bg-[#FFFCF2]",
  },
  maintenance: {
    label: "Maintenance",
    dot: "bg-[#999999]",
    text: "text-[#666666]",
    background: "bg-[#F5F5F5]",
  },
  billing: {
    label: "Billing",
    dot: "bg-[#D5A936]",
    text: "text-[#9B781E]",
    background: "bg-[#FFFCF2]",
  },
};

export default function TableStatusCard({
  table,
  status,
  guests,
  orderCount,
  onClick,
  disabled = false,
}: TableStatusCardProps) {
  const config = STATUS_CONFIG[status];

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="group w-full rounded-xl border border-[#E7E7E4] bg-white p-4 text-left transition hover:-translate-y-0.5 hover:border-[#D8D8D4] hover:shadow-sm disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 disabled:hover:shadow-none"
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-semibold text-[#151515]">{table}</p>

          {guests !== undefined && (
            <p className="mt-1 text-[11px] text-[#999999]">
              {guests} {guests === 1 ? "guest" : "guests"}
            </p>
          )}
        </div>

        <span className={`h-2.5 w-2.5 rounded-full ${config.dot}`} />
      </div>

      <div
        className={`mt-4 inline-flex rounded-md px-2 py-1 text-[10px] font-medium ${config.background} ${config.text}`}
      >
        {config.label}
      </div>

      {orderCount !== undefined && (
        <p className="mt-3 text-[10px] text-[#AAAAAA]">
          {orderCount} {orderCount === 1 ? "order" : "orders"}
        </p>
      )}

      <p className="mt-3 text-[10px] text-[#AAAAAA]">
        {disabled ? "Not selectable" : "Tap to manage"}
      </p>
    </button>
  );
}
