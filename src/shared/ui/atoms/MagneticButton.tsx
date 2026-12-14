import {
  useEffect,
  useRef,
  type ButtonHTMLAttributes,
  type ReactNode,
} from 'react';
import gsap from 'gsap';

interface MagneticButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  children: ReactNode;
}

export function MagneticButton({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...props
}: MagneticButtonProps) {
  const btnRef = useRef<HTMLButtonElement>(null);
  const sheenRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const btn = btnRef.current;
    if (!btn) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer =
      typeof window !== 'undefined' &&
      window.matchMedia('(pointer: fine)').matches;

    if (prefersReduced || !finePointer) return;

    const xTo = gsap.quickTo(btn, 'x', {
      duration: 0.35,
      ease: 'power3.out',
    });
    const yTo = gsap.quickTo(btn, 'y', {
      duration: 0.35,
      ease: 'power3.out',
    });

    const onMove = (e: MouseEvent) => {
      const rect = btn.getBoundingClientRect();
      const relX = (e.clientX - rect.left) / rect.width - 0.5;
      const relY = (e.clientY - rect.top) / rect.height - 0.5;
      xTo(relX * 7);
      yTo(relY * 5);
    };

    const onEnter = () => {
      if (sheenRef.current) {
        gsap.fromTo(
          sheenRef.current,
          { xPercent: -120, opacity: 0.7 },
          { xPercent: 220, opacity: 0, duration: 0.65, ease: 'power2.out' }
        );
      }
    };

    const onLeave = () => {
      gsap.to(btn, {
        x: 0,
        y: 0,
        duration: 0.55,
        ease: 'elastic.out(1, 0.45)',
      });
    };

    btn.addEventListener('mousemove', onMove);
    btn.addEventListener('mouseenter', onEnter);
    btn.addEventListener('mouseleave', onLeave);

    return () => {
      btn.removeEventListener('mousemove', onMove);
      btn.removeEventListener('mouseenter', onEnter);
      btn.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  const sizeClass =
    size === 'sm'
      ? 'h-8 px-3 text-xs'
      : size === 'lg'
        ? 'h-10 px-5 text-sm'
        : 'h-10 px-4 text-sm';

  const variantClass: Record<
    NonNullable<MagneticButtonProps['variant']>,
    string
  > = {
    primary:
      'bg-[var(--accent)] text-[var(--accent-foreground)] shadow-sm border border-transparent',
    secondary:
      'bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-color)] hover:border-[color-mix(in_oklab,var(--text-muted)_45%,var(--border-color))]',
    ghost:
      'bg-transparent text-[var(--text-primary)] border border-transparent hover:bg-[var(--bg-elevated)]',
  };

  return (
    <button
      ref={btnRef}
      className={`group relative inline-flex items-center justify-center gap-1.5 overflow-hidden rounded-lg font-semibold whitespace-nowrap cursor-pointer select-none will-change-transform ${sizeClass} ${variantClass[variant]} ${className}`}
      {...props}
    >
      <span
        ref={sheenRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-1/2 -skew-x-12 opacity-0"
        style={{
          background:
            'linear-gradient(90deg, transparent, rgba(255,255,255,0.28), transparent)',
        }}
      />
      <span className="relative inline-flex items-center gap-1.5">
        {children}
      </span>
    </button>
  );
}
