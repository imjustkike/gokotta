import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

interface NumberTickerProps {
  value: number;
  format: (n: number) => string;
  className?: string;
}

export function NumberTicker({
  value,
  format,
  className = '',
}: NumberTickerProps) {
  const [displayValue, setDisplayValue] = useState(value);
  const proxyRef = useRef({ val: value });

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      proxyRef.current.val = value;
      setDisplayValue(value);
      return;
    }

    const tween = gsap.to(proxyRef.current, {
      val: value,
      duration: 0.45,
      ease: 'power2.out',
      onUpdate: () => {
        setDisplayValue(proxyRef.current.val);
      },
      onComplete: () => {
        proxyRef.current.val = value;
        setDisplayValue(value);
      },
    });

    return () => {
      tween.kill();
    };
  }, [value]);

  return <span className={className}>{format(displayValue)}</span>;
}
