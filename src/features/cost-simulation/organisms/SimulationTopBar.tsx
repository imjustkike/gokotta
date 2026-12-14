import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  HelpCircle,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { ARCHITECTURE_PRESETS } from '@/features/cost-simulation/data/presets';
import { useArchitectureCosts } from '@/features/cost-simulation/hooks/useArchitectureCosts';
import { useSimulationStore } from '@/features/cost-simulation/store/useSimulationStore';
import { LanguageSwitcher } from '@/features/i18n/molecules/LanguageSwitcher';
import { ThemeSwitcherPopover } from '@/features/theme-system/molecules/ThemeSwitcherPopover';
import { AnimatedSelect } from '@/shared/ui/atoms/AnimatedSelect';
import { Button } from '@/shared/ui/atoms/Button';
import { Card } from '@/shared/ui/atoms/Card';
import { GokottaLogo } from '@/shared/ui/atoms/GokottaLogo';
import { Input } from '@/shared/ui/atoms/Input';
import { NumberTicker } from '@/shared/ui/atoms/NumberTicker';
import { SliderControl } from '@/shared/ui/molecules/SliderControl';
import { formatCompactNumber, formatUsd } from '@/shared/utils/formatters';

interface SimulationTopBarProps {
  onBackToLanding?: () => void;
  onToggleGuide?: () => void;
  onFocusNode?: () => void;
}

const MIN_MAU = 1000;
const MAX_MAU = 500000;
const MAU_QUICK_JUMPS = [1000, 10000, 50000, 100000, 500000];

function mauToLogSlider(mau: number): number {
  const clamped = Math.max(MIN_MAU, Math.min(MAX_MAU, mau));
  const minLog = Math.log10(MIN_MAU);
  const maxLog = Math.log10(MAX_MAU);
  return Math.round(((Math.log10(clamped) - minLog) / (maxLog - minLog)) * 1000);
}

function logSliderToMau(pos: number): number {
  const minLog = Math.log10(MIN_MAU);
  const maxLog = Math.log10(MAX_MAU);
  const raw = Math.pow(10, minLog + (pos / 1000) * (maxLog - minLog));
  if (raw >= 10000) return Math.round(raw / 500) * 500;
  return Math.round(raw / 100) * 100;
}

export function SimulationTopBar({
  onBackToLanding,
  onToggleGuide,
  onFocusNode,
}: SimulationTopBarProps) {
  const { t } = useTranslation();
  const [mobileControlsOpen, setMobileControlsOpen] = useState(false);
  const [assumptionsOpen, setAssumptionsOpen] = useState(false);
  const assumptionsRootRef = useRef<HTMLDivElement>(null);
  const assumptionsMenuRef = useRef<HTMLDivElement>(null);

  const activePresetId = useSimulationStore((s) => s.activePresetId);
  const vars = useSimulationStore((s) => s.vars);
  const loadPreset = useSimulationStore((s) => s.loadPreset);
  const updateVars = useSimulationStore((s) => s.updateVars);
  const setSelectedNodeId = useSimulationStore((s) => s.setSelectedNodeId);
  const { totalMonthlyCost, arpu, nodeSummaries } = useArchitectureCosts();

  const bottlenecks = nodeSummaries.filter((n) => n.isBottleneck);
  const topBottleneck = bottlenecks
    .slice()
    .sort((a, b) => b.monthlyCost - a.monthlyCost)[0];

  const logSliderValue = mauToLogSlider(vars.monthlyActiveUsers);

  useEffect(() => {
    if (!assumptionsOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (
        assumptionsRootRef.current &&
        !assumptionsRootRef.current.contains(e.target as Node)
      ) {
        setAssumptionsOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAssumptionsOpen(false);
    };
    window.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [assumptionsOpen]);

  useLayoutEffect(() => {
    if (!assumptionsOpen || !assumptionsMenuRef.current) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    gsap.fromTo(
      assumptionsMenuRef.current,
      { opacity: 0, y: -4, scale: 0.985 },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.16,
        ease: 'power2.out',
        transformOrigin: 'top right',
        clearProps: 'transform,opacity',
      }
    );
  }, [assumptionsOpen]);

  const handleJumpToBottleneck = () => {
    if (!topBottleneck) return;
    setSelectedNodeId(topBottleneck.nodeId);
    onFocusNode?.();
  };

  return (
    <header className="relative z-30 border-b border-[var(--border-color)] bg-[var(--bg-surface)] px-3 sm:px-4 py-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        {/* Left: Back + Brand + Preset + Reset */}
        <div className="flex items-center gap-2 shrink-0">
          {onBackToLanding && (
            <Button
              variant="secondary"
              size="icon"
              onClick={onBackToLanding}
              title={t('app.backToHome')}
              aria-label={t('app.backToHome')}
            >
              <ArrowLeft className="h-3.5 w-3.5" />
            </Button>
          )}

          <GokottaLogo size="sm" />

          <div className="hidden lg:block h-5 w-px bg-[var(--border-color)]" />

          <div className="hidden lg:flex items-center gap-1.5 shrink-0">
            <AnimatedSelect
              id="preset-select"
              value={activePresetId}
              ariaLabel={t('topbar.preset')}
              onChange={(val) => loadPreset(val)}
              options={ARCHITECTURE_PRESETS.map((preset) => ({
                value: preset.id,
                label: t(preset.nameKey),
              }))}
              className="w-[155px] 2xl:w-[200px]"
            />
            <Button
              variant="secondary"
              size="icon"
              onClick={() => loadPreset(activePresetId)}
              title={t('topbar.resetPreset')}
              aria-label={t('topbar.resetPreset')}
            >
              <RotateCcw className="h-3.5 w-3.5 text-[var(--text-muted)]" />
            </Button>
          </div>
        </div>

        {/* Center: Telemetry Sliders & Global Assumptions (Desktop lg+) */}
        <div className="hidden lg:flex items-center gap-2 shrink-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-canvas)]/60 px-2.5 py-1">
          <SliderControl
            label={t('topbar.mau')}
            valueDisplay={formatCompactNumber(vars.monthlyActiveUsers)}
            min={0}
            max={1000}
            step={1}
            value={logSliderValue}
            onChange={(pos) =>
              updateVars({ monthlyActiveUsers: logSliderToMau(pos) })
            }
          />

          <div className="h-6 w-px bg-[var(--border-color)]" />

          <SliderControl
            label={t('topbar.cacheHitRate')}
            valueDisplay={`${Math.round(vars.cacheHitRate * 100)}%`}
            min={0}
            max={90}
            step={5}
            value={Math.round(vars.cacheHitRate * 100)}
            onChange={(pct) => updateVars({ cacheHitRate: pct / 100 })}
          />

          {/* Global Assumptions Popover */}
          <div ref={assumptionsRootRef} className="relative shrink-0">
            <button
              type="button"
              onClick={() => setAssumptionsOpen((prev) => !prev)}
              aria-label={t('topbar.assumptions')}
              title={t('topbar.assumptions')}
              aria-expanded={assumptionsOpen}
              className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
                assumptionsOpen
                  ? 'border-[var(--accent)] bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                  : 'border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-[var(--accent)]" />
              <span className="hidden 2xl:inline">{t('topbar.assumptions')}</span>
            </button>

            {assumptionsOpen && (
              <div
                ref={assumptionsMenuRef}
                className="absolute right-0 top-full z-50 mt-2 w-72"
              >
                <Card className="p-3.5 shadow-2xl space-y-3">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    {t('topbar.assumptions')}
                  </div>

                  {/* Quick MAU jump buttons */}
                  <div className="space-y-1.5">
                    <span className="text-xs font-medium text-[var(--text-muted)]">
                      {t('topbar.mau')}
                    </span>
                    <div className="grid grid-cols-5 gap-1">
                      {MAU_QUICK_JUMPS.map((val) => {
                        const active = vars.monthlyActiveUsers === val;
                        return (
                          <button
                            key={val}
                            type="button"
                            onClick={() =>
                              updateVars({ monthlyActiveUsers: val })
                            }
                            className={`h-7 rounded-md border text-[11px] font-semibold tabular-nums cursor-pointer transition-colors ${
                              active
                                ? 'border-[var(--accent)] bg-[color-mix(in_oklab,var(--accent)_16%,transparent)] text-[var(--accent)]'
                                : 'border-[var(--border-color)] bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                            }`}
                          >
                            {formatCompactNumber(val)}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="mb-1 block text-[11px] font-medium text-[var(--text-muted)]">
                        {t('topbar.sessionsPerUser')}
                      </label>
                      <Input
                        type="number"
                        min={1}
                        max={200}
                        value={vars.avgSessionsPerUser}
                        onChange={(e) => {
                          const v = Number(e.target.value);
                          if (!Number.isNaN(v) && v >= 1) {
                            updateVars({ avgSessionsPerUser: v });
                          }
                        }}
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-medium text-[var(--text-muted)]">
                        {t('topbar.avgTicket')}
                      </label>
                      <Input
                        type="number"
                        min={1}
                        max={5000}
                        value={vars.avgTransactionValue}
                        onChange={(e) => {
                          const v = Number(e.target.value);
                          if (!Number.isNaN(v) && v >= 0) {
                            updateVars({ avgTransactionValue: v });
                          }
                        }}
                      />
                    </div>
                  </div>
                </Card>
              </div>
            )}
          </div>
        </div>

        {/* Right: Financial KPI + Health Alert + Actions */}
        <div className="flex items-center gap-1.5 shrink-0">
          {/* Bottleneck / Health Pill */}
          {topBottleneck ? (
            <button
              type="button"
              onClick={handleJumpToBottleneck}
              title={t('topbar.focusBottleneck')}
              className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-[color-mix(in_oklab,var(--danger)_45%,transparent)] bg-[color-mix(in_oklab,var(--danger)_14%,transparent)] px-2 text-xs font-semibold text-[var(--danger)] hover:opacity-90 cursor-pointer transition-opacity whitespace-nowrap"
            >
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden 2xl:inline">
                {bottlenecks.length === 1
                  ? t('topbar.bottleneckAlert')
                  : t('topbar.bottlenecksAlert', { count: bottlenecks.length })}
              </span>
            </button>
          ) : (
            <span className="hidden sm:inline-flex h-8 shrink-0 items-center gap-1 rounded-lg border border-[color-mix(in_oklab,var(--success)_40%,transparent)] bg-[color-mix(in_oklab,var(--success)_12%,transparent)] px-2 text-xs font-semibold text-[var(--success)] whitespace-nowrap">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden 2xl:inline">{t('topbar.healthy')}</span>
            </span>
          )}

          {/* Unified Financial Readout */}
          <div className="flex h-8 shrink-0 items-center gap-2 rounded-lg border border-[var(--border-color)] bg-[var(--bg-elevated)] px-2.5 whitespace-nowrap">
            <div className="flex items-baseline gap-1.5">
              <span className="hidden sm:inline text-[10px] font-medium uppercase tracking-wider text-[var(--text-muted)] whitespace-nowrap">
                {t('topbar.estimatedMonthly')}
              </span>
              <span className="text-sm font-bold tabular-nums text-[var(--accent)]">
                <NumberTicker value={totalMonthlyCost} format={formatUsd} />
              </span>
            </div>
            <div className="hidden sm:block h-4 w-px bg-[var(--border-color)]" />
            <div className="hidden sm:flex items-baseline gap-1">
              <span className="text-xs font-semibold tabular-nums text-[var(--text-primary)]">
                <NumberTicker
                  value={arpu}
                  format={(n) => `$${n.toFixed(3)}`}
                />
              </span>
              <span className="text-[10px] font-medium uppercase tracking-wider text-[var(--text-muted)] whitespace-nowrap">
                {t('topbar.arpu')}
              </span>
            </div>
          </div>

          {/* Mobile / Tablet Simulation Drawer Toggle (< lg) */}
          <button
            type="button"
            onClick={() => setMobileControlsOpen((prev) => !prev)}
            aria-label={t('topbar.controls')}
            aria-expanded={mobileControlsOpen}
            className={`inline-flex lg:hidden h-8 shrink-0 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
              mobileControlsOpen
                ? 'border-[var(--accent)] bg-[color-mix(in_oklab,var(--accent)_14%,transparent)] text-[var(--accent)]'
                : 'border-[var(--border-color)] bg-[var(--bg-elevated)] text-[var(--text-primary)]'
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{t('topbar.controls')}</span>
          </button>

          {onToggleGuide && (
            <Button
              variant="secondary"
              size="icon"
              onClick={onToggleGuide}
              title={t('canvas.guide.toggle')}
              aria-label={t('canvas.guide.toggle')}
              className="hidden sm:inline-flex"
            >
              <HelpCircle className="h-3.5 w-3.5 text-[var(--accent)]" />
            </Button>
          )}

          <div className="hidden sm:flex items-center gap-1.5 shrink-0">
            <ThemeSwitcherPopover />
            <LanguageSwitcher />
          </div>
        </div>
      </div>

      {/* Collapsible Simulation Controls Panel for Mobile & Tablet (< lg) */}
      {mobileControlsOpen && (
        <div className="mt-2.5 grid grid-cols-1 gap-3 border-t border-[var(--border-color)] pt-3 lg:hidden">
          <div className="flex items-end gap-2">
            <div className="flex-1 space-y-1">
              <label
                htmlFor="preset-select-mobile"
                className="block text-[10px] font-medium uppercase tracking-wider text-[var(--text-muted)]"
              >
                {t('topbar.preset')}
              </label>
              <AnimatedSelect
                id="preset-select-mobile"
                value={activePresetId}
                ariaLabel={t('topbar.preset')}
                onChange={(val) => loadPreset(val)}
                options={ARCHITECTURE_PRESETS.map((preset) => ({
                  value: preset.id,
                  label: t(preset.nameKey),
                }))}
                className="w-full"
              />
            </div>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => loadPreset(activePresetId)}
              title={t('topbar.resetPreset')}
              aria-label={t('topbar.resetPreset')}
              className="w-8 px-0 shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-2">
              <SliderControl
                label={t('topbar.mau')}
                valueDisplay={formatCompactNumber(vars.monthlyActiveUsers)}
                min={0}
                max={1000}
                step={1}
                value={logSliderValue}
                onChange={(pos) =>
                  updateVars({ monthlyActiveUsers: logSliderToMau(pos) })
                }
              />
              <div className="grid grid-cols-5 gap-1">
                {MAU_QUICK_JUMPS.map((val) => {
                  const active = vars.monthlyActiveUsers === val;
                  return (
                    <button
                      key={val}
                      type="button"
                      onClick={() => updateVars({ monthlyActiveUsers: val })}
                      className={`h-7 rounded-md border text-[11px] font-semibold tabular-nums cursor-pointer transition-colors ${
                        active
                          ? 'border-[var(--accent)] bg-[color-mix(in_oklab,var(--accent)_16%,transparent)] text-[var(--accent)]'
                          : 'border-[var(--border-color)] bg-[var(--bg-elevated)] text-[var(--text-muted)]'
                      }`}
                    >
                      {formatCompactNumber(val)}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <SliderControl
                label={t('topbar.cacheHitRate')}
                valueDisplay={`${Math.round(vars.cacheHitRate * 100)}%`}
                min={0}
                max={90}
                step={5}
                value={Math.round(vars.cacheHitRate * 100)}
                onChange={(pct) => updateVars({ cacheHitRate: pct / 100 })}
              />
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block text-[10px] font-medium text-[var(--text-muted)]">
                    {t('topbar.sessionsPerUser')}
                  </label>
                  <Input
                    type="number"
                    min={1}
                    max={200}
                    value={vars.avgSessionsPerUser}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      if (!Number.isNaN(v) && v >= 1) {
                        updateVars({ avgSessionsPerUser: v });
                      }
                    }}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[10px] font-medium text-[var(--text-muted)]">
                    {t('topbar.avgTicket')}
                  </label>
                  <Input
                    type="number"
                    min={1}
                    max={5000}
                    value={vars.avgTransactionValue}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      if (!Number.isNaN(v) && v >= 0) {
                        updateVars({ avgTransactionValue: v });
                      }
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="flex sm:hidden items-center justify-between pt-2 border-t border-[var(--border-color)]">
            <ThemeSwitcherPopover />
            <LanguageSwitcher />
          </div>
        </div>
      )}
    </header>
  );
}
