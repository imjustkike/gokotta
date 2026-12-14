import type { InputHTMLAttributes } from 'react';

export function Slider({
  className = '',
  min = 0,
  max = 100,
  value = 0,
  style,
  ...props
}: InputHTMLAttributes<HTMLInputElement>) {
  const minNum = Number(min);
  const maxNum = Number(max);
  const valNum = Number(value);
  const pct =
    maxNum > minNum
      ? Math.max(0, Math.min(100, ((valNum - minNum) / (maxNum - minNum)) * 100))
      : 0;

  return (
    <input
      type="range"
      min={min}
      max={max}
      value={value}
      style={{
        ...style,
        ['--slider-pct' as string]: `${pct}%`,
      }}
      className={`gokotta-slider w-full ${className}`}
      {...props}
    />
  );
}
