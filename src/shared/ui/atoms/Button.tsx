import type { ButtonHTMLAttributes, ReactNode } from 'react';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md';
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
    size === 'sm' ? 'px-2.5 py-1 text-xs' : 'px-3.5 py-1.5 text-sm';

  const variantStyle: Record<NonNullable<ButtonProps['variant']>, string> = {
    primary:
      'bg-[var(--accent)] text-[var(--accent-foreground)] hover:opacity-90 border border-transparent',
    secondary:
      'bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border-color)] hover:opacity-90',
    ghost:
      'bg-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] border border-transparent',
    danger:
      'bg-[var(--danger)] text-white hover:opacity-90 border border-transparent',
  };

  return (
    <button
      className={`inline-flex items-center justify-center gap-1.5 rounded-md font-medium transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${sizeClass} ${variantStyle[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
