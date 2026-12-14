import type { HTMLAttributes, ReactNode } from 'react';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export function Card({ className = '', children, ...props }: CardProps) {
  return (
    <div
      className={`rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
