interface StepItemProps {
  number: string;
  title: string;
  description: string;
}

export function StepItem({ number, title, description }: StepItemProps) {
  return (
    <div className="relative flex flex-col gap-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5">
      <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[var(--accent)] text-xs font-bold text-[var(--accent-foreground)]">
        {number}
      </span>
      <h3 className="text-base font-bold text-[var(--text-primary)]">{title}</h3>
      <p className="text-sm leading-relaxed text-[var(--text-muted)]">
        {description}
      </p>
    </div>
  );
}
