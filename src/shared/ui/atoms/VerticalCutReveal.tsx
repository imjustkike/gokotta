import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';

interface VerticalCutRevealProps {
  text: string;
  className?: string;
  delay?: number;
}

export function VerticalCutReveal({
  text,
  className = '',
  delay = 0.08,
}: VerticalCutRevealProps) {
  const containerRef = useRef<HTMLSpanElement>(null);
  const words = text.split(' ');

  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.from('[data-cut-word]', {
        yPercent: 110,
        opacity: 0,
        duration: 0.65,
        delay,
        stagger: 0.038,
        ease: 'power4.out',
        clearProps: 'transform,opacity',
      });
    }, el);

    return () => ctx.revert();
  }, [text, delay]);

  return (
    <span ref={containerRef} className={`inline-block ${className}`}>
      {words.map((word, idx) => (
        <span
          key={`${word}-${idx}`}
          className="inline-block overflow-hidden align-bottom pb-[0.06em]"
        >
          <span data-cut-word className="inline-block will-change-transform">
            {word}
            {idx < words.length - 1 ? '\u00A0' : ''}
          </span>
        </span>
      ))}
    </span>
  );
}
