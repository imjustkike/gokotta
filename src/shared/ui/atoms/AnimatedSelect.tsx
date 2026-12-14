import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Check, ChevronDown } from 'lucide-react';

export interface SelectOption {
  value: string;
  label: string;
}

interface AnimatedSelectProps {
  id?: string;
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  ariaLabel?: string;
  className?: string;
  align?: 'left' | 'right';
}

export function AnimatedSelect({
  id,
  value,
  options,
  onChange,
  ariaLabel,
  className = '',
  align = 'left',
}: AnimatedSelectProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const chevronRef = useRef<SVGSVGElement>(null);
  const listboxId = useId();

  const selected = options.find((opt) => opt.value === value) ?? options[0];

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  useLayoutEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    if (chevronRef.current) {
      gsap.to(chevronRef.current, {
        rotation: open ? 180 : 0,
        duration: 0.18,
        ease: 'power2.out',
      });
    }

    if (open && menuRef.current) {
      const menu = menuRef.current;
      gsap.fromTo(
        menu,
        { opacity: 0, y: -4, scale: 0.985 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.16,
          ease: 'power2.out',
          transformOrigin: align === 'right' ? 'top right' : 'top left',
          clearProps: 'transform,opacity',
        }
      );
    }
  }, [open, align]);

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      <button
        id={id}
        type="button"
        role="combobox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-label={ariaLabel}
        onClick={() => setOpen((prev) => !prev)}
        className={`flex h-8 w-full items-center justify-between gap-2 rounded-lg border px-2.5 text-xs font-medium text-[var(--text-primary)] bg-[var(--bg-elevated)] cursor-pointer transition-colors ${
          open
            ? 'border-[var(--accent)]'
            : 'border-[var(--border-color)] hover:border-[color-mix(in_oklab,var(--text-muted)_45%,var(--border-color))]'
        }`}
      >
        <span className="truncate">{selected?.label ?? value}</span>
        <ChevronDown
          ref={chevronRef}
          className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]"
        />
      </button>

      {open && (
        <div
          ref={menuRef}
          id={listboxId}
          role="listbox"
          className={`absolute top-full z-50 mt-1.5 min-w-full w-max max-w-[260px] max-h-64 overflow-y-auto rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-1 shadow-2xl ${
            align === 'right' ? 'right-0' : 'left-0'
          }`}
        >
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs cursor-pointer transition-colors ${
                  isSelected
                    ? 'bg-[color-mix(in_oklab,var(--accent)_14%,transparent)] font-semibold text-[var(--text-primary)]'
                    : 'text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]'
                }`}
              >
                <span className="truncate">{opt.label}</span>
                {isSelected && (
                  <Check className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
