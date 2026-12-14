import type { InputHTMLAttributes } from 'react';

export function Slider({
  className = '',
  ...props
}: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      type="range"
      className={`h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-[var(--bg-elevated)] accent-[var(--accent)] ${className}`}
      {...props}
    />
  );
}
