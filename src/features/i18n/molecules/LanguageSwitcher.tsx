import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { useTranslation } from 'react-i18next';

export function LanguageSwitcher() {
  const { i18n, t } = useTranslation();
  const current = i18n.language.startsWith('es') ? 'es' : 'en';
  const thumbRef = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    if (!thumbRef.current) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    gsap.to(thumbRef.current, {
      xPercent: current === 'es' ? 100 : 0,
      duration: prefersReduced ? 0 : 0.2,
      ease: 'power2.out',
    });
  }, [current]);

  return (
    <div
      role="group"
      aria-label={t('topbar.language')}
      className="relative inline-grid h-8 shrink-0 grid-cols-2 items-center rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] p-0.5 text-[11px] font-semibold"
    >
      <span
        ref={thumbRef}
        aria-hidden="true"
        className="pointer-events-none absolute left-0.5 top-0.5 bottom-0.5 w-[calc(50%-2px)] rounded-md bg-[var(--bg-elevated)] border border-[color-mix(in_oklab,var(--border-color)_80%,transparent)]"
      />
      {(['en', 'es'] as const).map((lng) => {
        const active = current === lng;
        return (
          <button
            key={lng}
            type="button"
            onClick={() => void i18n.changeLanguage(lng)}
            aria-pressed={active}
            className={`relative z-10 h-full px-2.5 whitespace-nowrap uppercase tracking-wide cursor-pointer transition-colors ${
              active
                ? 'text-[var(--text-primary)]'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            {lng}
          </button>
        );
      })}
    </div>
  );
}
