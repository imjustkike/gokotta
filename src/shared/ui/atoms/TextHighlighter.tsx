import { useLayoutEffect, useRef, type ReactNode } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface TextHighlighterProps {
  children: ReactNode;
  tone?: 'accent' | 'danger' | 'success';
  className?: string;
}

export function TextHighlighter({
  children,
  tone = 'accent',
  className = '',
}: TextHighlighterProps) {
  const rootRef = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const el = rootRef.current;
    if (!el) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.from('[data-hl-bar]', {
        scaleX: 0,
        duration: 0.75,
        ease: 'power3.out',
        transformOrigin: 'left center',
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          once: true,
        },
      });
    }, el);

    return () => ctx.revert();
  }, []);

  const toneVar =
    tone === 'danger'
      ? 'var(--danger)'
      : tone === 'success'
        ? 'var(--success)'
        : 'var(--accent)';

  return (
    <span ref={rootRef} className={`relative inline-block px-1 ${className}`}>
      <span
        data-hl-bar
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0.5 h-[36%] rounded-sm"
        style={{
          backgroundColor: `color-mix(in oklab, ${toneVar} 26%, transparent)`,
        }}
      />
      <span className="relative">{children}</span>
    </span>
  );
}
