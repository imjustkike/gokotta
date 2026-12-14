import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';

interface SimpleMarqueeProps {
  items: string[];
  className?: string;
}

export function SimpleMarquee({ items, className = '' }: SimpleMarqueeProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const tweenRef = useRef<gsap.core.Tween | null>(null);

  useLayoutEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      tweenRef.current = gsap.to(track, {
        xPercent: -50,
        duration: 22,
        repeat: -1,
        ease: 'none',
      });
    }, track);

    return () => {
      tweenRef.current = null;
      ctx.revert();
    };
  }, []);

  const doubled = [...items, ...items];

  return (
    <div
      className={`overflow-hidden ${className}`}
      onMouseEnter={() => tweenRef.current?.pause()}
      onMouseLeave={() => tweenRef.current?.resume()}
      style={{
        maskImage:
          'linear-gradient(to right, transparent 0%, black 10%, black 90%, transparent 100%)',
        WebkitMaskImage:
          'linear-gradient(to right, transparent 0%, black 10%, black 90%, transparent 100%)',
      }}
    >
      <div ref={trackRef} className="flex w-max items-center gap-2">
        {doubled.map((item, idx) => (
          <span
            key={`${item}-${idx}`}
            className="rounded-md border border-[var(--border-color)] bg-[var(--bg-elevated)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] whitespace-nowrap"
          >
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}
