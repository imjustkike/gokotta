interface KpiCardProps {
  label: string;
  value: string;
  highlight?: boolean;
}

export function KpiCard({ label, value, highlight = false }: KpiCardProps) {
  return (
    <div className="flex flex-col justify-center rounded-md border border-[var(--border-color)] bg-[var(--bg-elevated)] px-3 py-1.5 min-w-[115px]">
      <span className="text-[10px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
        {label}
      </span>
      <span
        className={`text-base font-bold tabular-nums leading-tight ${
          highlight ? 'text-[var(--accent)]' : 'text-[var(--text-primary)]'
        }`}
      >
        {value}
      </span>
    </div>
  );
}
