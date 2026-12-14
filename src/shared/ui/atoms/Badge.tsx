import type { ReactNode } from 'react';

export interface BadgeProps {
  variant?: 'default' | 'accent' | 'danger' | 'warning' | 'success';
  children: ReactNode;
  className?: string;
}

export function Badge({
  variant = 'default',
  children,
  className = '',
}: BadgeProps) {
  const variantClasses: Record<NonNullable<BadgeProps['variant']>, string> = {
    default:
      'bg-[var(--bg-elevated)] text-[var(--text-muted)] border-[var(--border-color)]',
    accent:
      'bg-[color-mix(in_srgb,var(--accent)_16%,transparent)] text-[var(--accent)] border-[color-mix(in_srgb,var(--accent)_40%,transparent)]',
    danger:
      'bg-[color-mix(in_srgb,var(--danger)_18%,transparent)] text-[var(--danger)] border-[color-mix(in_srgb,var(--danger)_45%,transparent)]',
    warning:
      'bg-[color-mix(in_srgb,var(--warning)_18%,transparent)] text-[var(--warning)] border-[color-mix(in_srgb,var(--warning)_45%,transparent)]',
    success:
      'bg-[color-mix(in_srgb,var(--success)_18%,transparent)] text-[var(--success)] border-[color-mix(in_srgb,var(--success)_45%,transparent)]',
  };

  return (
    <span
      className={`inline-flex items-center gap-1 whitespace-nowrap rounded-md border px-2 py-0.5 text-[11px] font-semibold leading-tight ${variantClasses[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
