interface OperationalStatProps {
  label: string;
  value: string | number;
  description?: string;
}

export default function OperationalStat({
  label,
  value,
  description,
}: OperationalStatProps) {
  return (
    <div className="rounded-xl border border-[#E7E7E4] bg-white p-5">
      <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#999999]">
        {label}
      </p>

      <p className="mt-2 text-2xl font-semibold tracking-tight text-[#151515]">
        {value}
      </p>

      {description && (
        <p className="mt-1 text-[11px] text-[#999999]">{description}</p>
      )}
    </div>
  );
}
