import type { ButtonHTMLAttributes, ReactNode } from 'react';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'icon';
  children: ReactNode;
}

export function Button({
  variant = 'secondary',
  size = 'md',
  className = '',
  children,
  ...props
}: ButtonProps) {
  const sizeClass =
    size === 'icon'
      ? 'h-8 w-8 p-0 text-xs shrink-0'
      : size === 'sm'
        ? 'h-8 px-3 text-xs'
        : 'h-10 px-4 text-sm';

  const variantStyle: Record<NonNullable<ButtonProps['variant']>, string> = {
    primary:
      'bg-[var(--accent)] text-[var(--accent-foreground)] hover:opacity-90 border border-transparent',
    secondary:
      'bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-color)] hover:border-[color-mix(in_oklab,var(--text-muted)_45%,var(--border-color))]',
    ghost:
      'bg-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] border border-transparent',
    danger:
      'bg-[var(--danger)] text-white hover:opacity-90 border border-transparent',
  };

  return (
    <button
      className={`inline-flex items-center justify-center gap-1.5 rounded-lg font-semibold whitespace-nowrap transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${sizeClass} ${variantStyle[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
