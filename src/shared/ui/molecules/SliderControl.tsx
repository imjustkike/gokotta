import { Slider } from '@/shared/ui/atoms/Slider';

interface SliderControlProps {
  label: string;
  valueDisplay: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (value: number) => void;
}

export function SliderControl({
  label,
  valueDisplay,
  min,
  max,
  step,
  value,
  onChange,
}: SliderControlProps) {
  return (
    <div className="flex flex-col gap-1 w-full md:w-auto md:min-w-[140px] md:max-w-[180px]">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-medium text-[var(--text-muted)] truncate">
          {label}
        </span>
        <span className="font-bold tabular-nums text-[var(--text-primary)]">
          {valueDisplay}
        </span>
      </div>
      <Slider
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  );
}
