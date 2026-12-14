import { Fragment, useLayoutEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Play,
  Sparkles,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  BOTTLENECK_THRESHOLD_RATIO,
  calculateNodeMonthlyCost,
} from '@/features/cost-simulation/engine/calculator';
import type {
  ServiceCatalogItem,
  SimulationVariables,
} from '@/features/pricing-catalog/types/pricing';
import { Badge } from '@/shared/ui/atoms/Badge';
import { Button } from '@/shared/ui/atoms/Button';
import { MagneticButton } from '@/shared/ui/atoms/MagneticButton';
import { NumberTicker } from '@/shared/ui/atoms/NumberTicker';
import { Slider } from '@/shared/ui/atoms/Slider';
import { VerticalCutReveal } from '@/shared/ui/atoms/VerticalCutReveal';
import { formatCompactNumber, formatUsd } from '@/shared/utils/formatters';

interface HeroSectionProps {
  onOpenSandbox: () => void;
}

const DEMO_SERVICES: Array<{
  item: ServiceCatalogItem;
  opsMultiplier: number;
  bypassCache: boolean;
}> = [
  {
    item: {
      id: 'demo-cloud-run',
      provider: 'Google Cloud',
      name: 'Cloud Run',
      category: 'compute',
      unitName: '1M req',
      unitSize: 1000000,
      freeTierMonthly: 2000000,
      tiers: [{ upTo: null, pricePerUnit: 0.4 }],
      defaultOpsPerUserMonth: 60,
      sourceUrl: 'https://cloud.google.com/run/pricing',
      lastUpdated: '2026-12-14T00:00:00.000Z',
    },
    opsMultiplier: 12,
    bypassCache: false,
  },
  {
    item: {
      id: 'demo-maps',
      provider: 'Google Cloud',
      name: 'Maps Places API',
      category: 'maps_geo',
      unitName: '1k req',
      unitSize: 1000,
      freeTierMonthly: 10000,
      tiers: [
        { upTo: 100000, pricePerUnit: 2.83 },
        { upTo: null, pricePerUnit: 2.27 },
      ],
      defaultOpsPerUserMonth: 8,
      sourceUrl: 'https://developers.google.com/maps/billing-and-pricing/pricing',
      lastUpdated: '2026-12-14T00:00:00.000Z',
    },
    opsMultiplier: 0.8,
    bypassCache: false,
  },
  {
    item: {
      id: 'demo-stripe',
      provider: 'Stripe',
      name: 'Card Payments',
      category: 'payments',
      unitName: 'tx',
      unitSize: 1,
      freeTierMonthly: 0,
      tiers: [{ upTo: null, pricePerUnit: 0.25 }],
      percentageFee: 0.015,
      defaultOpsPerUserMonth: 2,
      sourceUrl: 'https://stripe.com/pricing',
      lastUpdated: '2026-12-14T00:00:00.000Z',
    },
    opsMultiplier: 0.015,
    bypassCache: true,
  },
];

export function HeroSection({ onOpenSandbox }: HeroSectionProps) {
  const { t } = useTranslation();
  const rootRef = useRef<HTMLElement>(null);
  const [mau, setMau] = useState(50000);
  const [cacheEnabled, setCacheEnabled] = useState(false);

  const simulation = useMemo(() => {
    const computeFor = (cacheRate: number) => {
      const vars: SimulationVariables = {
        monthlyActiveUsers: mau,
        avgSessionsPerUser: 10,
        avgTransactionValue: 18,
        cacheHitRate: cacheRate,
      };
      const results = DEMO_SERVICES.map((svc) => ({
        item: svc.item,
        ...calculateNodeMonthlyCost(
          svc.item,
          {
            catalogId: svc.item.id,
            opsMultiplier: svc.opsMultiplier,
            bypassCache: svc.bypassCache,
          },
          vars
        ),
      }));
      const total = results.reduce((sum, r) => sum + r.monthlyCost, 0);
      return { total, results };
    };

    const uncached = computeFor(0);
    const cached = computeFor(0.65);
    const active = cacheEnabled ? cached : uncached;
    const potentialSavings = Math.max(0, uncached.total - cached.total);

    return {
      total: active.total,
      potentialSavings,
      items: active.results.map((r) => {
        const share = active.total > 0 ? r.monthlyCost / active.total : 0;
        return {
          ...r,
          share,
          isBottleneck:
            active.total > 0 && share > BOTTLENECK_THRESHOLD_RATIO,
        };
      }),
    };
  }, [mau, cacheEnabled]);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.set('[data-hero-card]', { opacity: 0, y: 16, scale: 0.97 });
      gsap.set('[data-hero-conn]', {
        opacity: 0,
        scaleX: 0,
        transformOrigin: 'left center',
      });

      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      tl.from('[data-hero-stagger]', {
        y: 24,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08,
        clearProps: 'transform,opacity',
      })
        .from(
          '[data-hero-window]',
          {
            y: 30,
            opacity: 0,
            scale: 0.98,
            duration: 0.7,
            clearProps: 'transform,opacity',
          },
          '-=0.35'
        )
        // Strict sequence: Card 1 -> Conn 1 -> Card 2 -> Conn 2 -> Card 3
        .to(
          '[data-hero-card="0"]',
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.36,
            clearProps: 'transform,opacity',
          },
          '-=0.2'
        )
        .to(
          '[data-hero-conn="0"]',
          {
            opacity: 1,
            scaleX: 1,
            duration: 0.26,
            clearProps: 'transform,opacity',
          },
          '>-0.05'
        )
        .to(
          '[data-hero-card="1"]',
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.36,
            clearProps: 'transform,opacity',
          },
          '>-0.05'
        )
        .to(
          '[data-hero-conn="1"]',
          {
            opacity: 1,
            scaleX: 1,
            duration: 0.26,
            clearProps: 'transform,opacity',
          },
          '>-0.05'
        )
        .to(
          '[data-hero-card="2"]',
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.36,
            clearProps: 'transform,opacity',
          },
          '>-0.05'
        );

      gsap.to('[data-flow-line]', {
        strokeDashoffset: -24,
        duration: 1.2,
        repeat: -1,
        ease: 'none',
      });

      gsap.to('[data-dawn-glow]', {
        opacity: 0.85,
        scale: 1.06,
        duration: 3.8,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={rootRef}
      id="top"
      className="relative overflow-hidden bg-dawn-ambient pt-10 pb-20 md:pt-14 md:pb-24"
    >
      {/* Animated atmospheric dawn aura */}
      <div
        data-dawn-glow
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 -translate-x-1/2 h-72 w-[780px] rounded-full opacity-55 blur-3xl"
        style={{
          background:
            'radial-gradient(circle, color-mix(in oklab, var(--accent) 20%, transparent) 0%, transparent 70%)',
        }}
      />

      <div className="relative mx-auto max-w-5xl px-4 sm:px-6">
        {/* Centered Editorial Copy */}
        <div className="mx-auto max-w-3xl text-center space-y-5">
          <div
            data-hero-stagger
            className="inline-flex items-center gap-2 rounded-md border border-[color-mix(in_oklab,var(--accent)_35%,var(--border-color))] bg-[var(--bg-surface)] px-3 py-1 text-[11px] sm:text-xs font-medium text-[var(--text-primary)] shadow-sm"
          >
            <Sparkles className="h-3.5 w-3.5 text-[var(--accent)] shrink-0" />
            <span>{t('landing.hero.badge')}</span>
          </div>

          <h1 className="text-[2rem] font-bold tracking-[-0.04em] text-[var(--text-primary)] sm:text-5xl md:text-6xl leading-[1.06]">
            <VerticalCutReveal text={t('landing.hero.title')} />
          </h1>

          <p
            data-hero-stagger
            className="mx-auto max-w-2xl text-sm leading-relaxed text-[var(--text-muted)] sm:text-lg"
          >
            {t('landing.hero.subtitle')}
          </p>

          <div
            data-hero-stagger
            className="flex flex-wrap items-center justify-center gap-3 pt-2"
          >
            <MagneticButton onClick={onOpenSandbox}>
              <Play className="h-3.5 w-3.5" />
              <span>{t('landing.hero.primaryCta')}</span>
            </MagneticButton>
            <a href="#presets">
              <Button variant="secondary" className="px-5 text-sm">
                {t('landing.hero.secondaryCta')}
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </a>
          </div>

          <div
            data-hero-stagger
            className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 pt-2 text-xs text-[var(--text-muted)]"
          >
            {[
              t('landing.hero.proof1'),
              t('landing.hero.proof2'),
              t('landing.hero.proof3'),
            ].map((proof) => (
              <span key={proof} className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-[var(--success)]" />
                {proof}
              </span>
            ))}
          </div>
        </div>

        {/* Unified Product Showcase Window */}
        <div
          data-hero-window
          className="mt-12 overflow-hidden rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] shadow-2xl"
        >
          {/* Interactive Controls Bar */}
          <div className="flex flex-col md:flex-row md:flex-wrap items-stretch md:items-center justify-between gap-3 sm:gap-4 border-b border-[var(--border-color)] bg-[var(--bg-elevated)]/70 px-4 sm:px-5 py-3.5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[var(--danger)]/70" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[var(--warning)]/70" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[var(--success)]/70" />
                </div>
                <span className="text-xs font-semibold text-[var(--text-primary)]">
                  {t('landing.hero.previewTitle')}
                </span>
              </div>

              <div className="flex md:hidden items-baseline gap-1.5">
                <span className="text-[10px] text-[var(--text-muted)]">
                  {t('landing.hero.previewTotal')}
                </span>
                <span className="text-base font-bold tabular-nums text-[var(--accent)]">
                  <NumberTicker value={simulation.total} format={formatUsd} />
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-5">
              <div className="flex items-center gap-3 w-full sm:w-auto sm:min-w-[210px]">
                <span className="text-xs font-medium text-[var(--text-muted)] whitespace-nowrap">
                  {t('landing.hero.previewMau')}
                </span>
                <Slider
                  min={5000}
                  max={150000}
                  step={5000}
                  value={mau}
                  onChange={(e) => setMau(Number(e.target.value))}
                  aria-label={t('landing.hero.previewMau')}
                />
                <span className="text-xs font-bold tabular-nums text-[var(--text-primary)] w-11 text-right">
                  {formatCompactNumber(mau)}
                </span>
              </div>

              <label className="flex h-8 items-center justify-between sm:justify-start gap-2 cursor-pointer rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-2.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)] transition-colors">
                <span>{t('landing.hero.previewCacheLabel')}</span>
                <input
                  type="checkbox"
                  checked={cacheEnabled}
                  onChange={(e) => setCacheEnabled(e.target.checked)}
                  className="h-3.5 w-3.5 accent-[var(--accent)] cursor-pointer"
                />
              </label>
            </div>

            <div className="hidden md:flex items-center gap-2.5">
              {simulation.potentialSavings > 1 && (
                <Badge variant={cacheEnabled ? 'success' : 'accent'}>
                  {t('landing.hero.previewSavingBadge', {
                    amount: formatUsd(simulation.potentialSavings),
                  })}
                </Badge>
              )}
              <div className="flex items-baseline gap-2">
                <span className="text-[11px] text-[var(--text-muted)]">
                  {t('landing.hero.previewTotal')}
                </span>
                <span className="text-lg font-bold tabular-nums text-[var(--accent)]">
                  <NumberTicker value={simulation.total} format={formatUsd} />
                </span>
              </div>
            </div>
          </div>

          {/* Connected Architecture Telemetry Canvas Preview */}
          <div className="relative bg-[var(--bg-canvas)]/80 p-4 sm:p-6 md:p-8">
            <div className="flex flex-col items-stretch gap-2 md:grid md:grid-cols-[1fr_auto_1fr_auto_1fr] md:items-center md:gap-3">
              {simulation.items.map((row, idx) => {
                const sharePct = Math.round(row.share * 100);
                const isLast = idx === simulation.items.length - 1;
                return (
                  <Fragment key={row.item.id}>
                    <div
                      data-hero-card={idx}
                      className={`rounded-xl border bg-[var(--bg-surface)] p-4 shadow-md transition-colors ${
                        row.isBottleneck
                          ? 'border-[var(--danger)] ring-1 ring-[color-mix(in_oklab,var(--danger)_35%,transparent)]'
                          : 'border-[var(--border-color)]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-[10px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                            {row.item.provider}
                          </div>
                          <div className="mt-0.5 text-sm font-semibold text-[var(--text-primary)]">
                            {row.item.name}
                          </div>
                        </div>
                        {row.isBottleneck ? (
                          <Badge variant="danger">
                            <AlertTriangle className="h-3 w-3" />
                            {t('landing.hero.previewBottleneck')}
                          </Badge>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] tabular-nums text-[var(--text-muted)]">
                            <CheckCircle2 className="h-3 w-3 text-[var(--success)]" />
                            {sharePct}%
                          </span>
                        )}
                      </div>

                      <div className="mt-4 flex items-baseline justify-between">
                        <span className="text-xs tabular-nums text-[var(--text-muted)]">
                          {formatCompactNumber(row.totalUnits)} ops
                        </span>
                        <span
                          className={`text-base font-bold tabular-nums ${
                            row.isBottleneck
                              ? 'text-[var(--danger)]'
                              : 'text-[var(--text-primary)]'
                          }`}
                        >
                          <NumberTicker
                            value={row.monthlyCost}
                            format={formatUsd}
                          />
                        </span>
                      </div>

                      <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{
                            width: `${Math.min(100, Math.max(4, sharePct))}%`,
                            backgroundColor: row.isBottleneck
                              ? 'var(--danger)'
                              : 'var(--accent)',
                          }}
                        />
                      </div>
                    </div>

                    {!isLast && (
                      <div
                        data-hero-conn={idx}
                        aria-hidden="true"
                        className="flex items-center justify-center py-0.5 md:py-0"
                      >
                        {/* Horizontal connector (md+) */}
                        <svg
                          className="hidden md:block h-5 w-8 shrink-0"
                          viewBox="0 0 32 20"
                          fill="none"
                        >
                          <line
                            data-flow-line
                            x1="0"
                            y1="10"
                            x2="26"
                            y2="10"
                            stroke="var(--accent)"
                            strokeWidth="2"
                            strokeDasharray="4 4"
                            strokeOpacity="0.85"
                          />
                          <path
                            d="M23 6L28 10L23 14"
                            stroke="var(--accent)"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>

                        {/* Vertical connector (mobile) */}
                        <svg
                          className="block md:hidden h-6 w-5 shrink-0"
                          viewBox="0 0 20 24"
                          fill="none"
                        >
                          <line
                            data-flow-line
                            x1="10"
                            y1="0"
                            x2="10"
                            y2="19"
                            stroke="var(--accent)"
                            strokeWidth="2"
                            strokeDasharray="4 4"
                            strokeOpacity="0.85"
                          />
                          <path
                            d="M6 16L10 21L14 16"
                            stroke="var(--accent)"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </div>
                    )}
                  </Fragment>
                );
              })}
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
              <span>{t('landing.hero.previewSaved')}</span>
              <button
                type="button"
                onClick={onOpenSandbox}
                className="inline-flex items-center gap-1 font-semibold text-[var(--accent)] hover:underline cursor-pointer"
              >
                {t('landing.nav.openSandbox')}
                <ArrowRight className="h-3 w-3" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
