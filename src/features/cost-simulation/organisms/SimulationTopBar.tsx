import { useState } from 'react';
import { ArrowLeft, HelpCircle, SlidersHorizontal } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { ARCHITECTURE_PRESETS } from '@/features/cost-simulation/data/presets';
import { useArchitectureCosts } from '@/features/cost-simulation/hooks/useArchitectureCosts';
import { useSimulationStore } from '@/features/cost-simulation/store/useSimulationStore';
import { LanguageSwitcher } from '@/features/i18n/molecules/LanguageSwitcher';
import { ThemeSwitcherPopover } from '@/features/theme-system/molecules/ThemeSwitcherPopover';
import { AnimatedSelect } from '@/shared/ui/atoms/AnimatedSelect';
import { Button } from '@/shared/ui/atoms/Button';
import { GokottaLogo } from '@/shared/ui/atoms/GokottaLogo';
import { NumberTicker } from '@/shared/ui/atoms/NumberTicker';
import { KpiCard } from '@/shared/ui/molecules/KpiCard';
import { SliderControl } from '@/shared/ui/molecules/SliderControl';
import { formatCompactNumber, formatUsd } from '@/shared/utils/formatters';

interface SimulationTopBarProps {
  onBackToLanding?: () => void;
  onToggleGuide?: () => void;
}

const MIN_MAU = 1000;
const MAX_MAU = 500000;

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
}: SimulationTopBarProps) {
  const { t } = useTranslation();
  const [mobileControlsOpen, setMobileControlsOpen] = useState(false);

  const activePresetId = useSimulationStore((s) => s.activePresetId);
  const vars = useSimulationStore((s) => s.vars);
  const loadPreset = useSimulationStore((s) => s.loadPreset);
  const updateVars = useSimulationStore((s) => s.updateVars);
  const { totalMonthlyCost, arpu } = useArchitectureCosts();

  const logSliderValue = mauToLogSlider(vars.monthlyActiveUsers);

  return (
    <header className="border-b border-[var(--border-color)] bg-[var(--bg-surface)] px-3 sm:px-4 py-2">
      <div className="flex flex-wrap xl:flex-nowrap items-center justify-between gap-2.5">
        {/* Left: Back + Brand + Desktop Preset */}
        <div className="flex items-center gap-2 min-w-0">
          {onBackToLanding && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onBackToLanding}
              title={t('app.backToHome')}
              className="px-2"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
            </Button>
          )}

          <GokottaLogo size="sm" />

          <div className="hidden md:block h-5 w-px bg-[var(--border-color)]" />

          <div className="hidden md:flex flex-col gap-0.5">
            <label
              htmlFor="preset-select"
              className="text-[9px] font-medium uppercase tracking-wider text-[var(--text-muted)]"
            >
              {t('topbar.preset')}
            </label>
            <AnimatedSelect
              id="preset-select"
              value={activePresetId}
              ariaLabel={t('topbar.preset')}
              onChange={(val) => loadPreset(val)}
              options={ARCHITECTURE_PRESETS.map((preset) => ({
                value: preset.id,
                label: t(preset.nameKey),
              }))}
              className="w-[205px]"
            />
          </div>
        </div>

        {/* Center: Live Sliders (always visible md+, drawer below on mobile) */}
        <div className="hidden md:flex items-center gap-4">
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

          <SliderControl
            label={t('topbar.cacheHitRate')}
            valueDisplay={`${Math.round(vars.cacheHitRate * 100)}%`}
            min={0}
            max={90}
            step={5}
            value={Math.round(vars.cacheHitRate * 100)}
            onChange={(pct) => updateVars({ cacheHitRate: pct / 100 })}
          />
        </div>

        {/* Right: KPIs + Controls + Theme + Language */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <KpiCard
            label={t('topbar.estimatedMonthly')}
            value={<NumberTicker value={totalMonthlyCost} format={formatUsd} />}
            highlight
          />
          <div className="hidden sm:block">
            <KpiCard
              label={t('topbar.arpu')}
              value={
                <NumberTicker
                  value={arpu}
                  format={(n) => `$${n.toFixed(3)}`}
                />
              }
            />
          </div>

          <button
            type="button"
            onClick={() => setMobileControlsOpen((prev) => !prev)}
            aria-label={t('topbar.controls')}
            aria-expanded={mobileControlsOpen}
            className={`inline-flex md:hidden h-8 items-center gap-1 rounded-lg border px-2.5 text-xs font-medium cursor-pointer transition-colors ${
              mobileControlsOpen
                ? 'border-[var(--accent)] bg-[color-mix(in_oklab,var(--accent)_15%,transparent)] text-[var(--accent)]'
                : 'border-[var(--border-color)] bg-[var(--bg-elevated)] text-[var(--text-primary)]'
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
          </button>

          {onToggleGuide && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onToggleGuide}
              title={t('canvas.guide.toggle')}
              aria-label={t('canvas.guide.toggle')}
              className="hidden sm:inline-flex px-2"
            >
              <HelpCircle className="h-4 w-4 text-[var(--accent)]" />
            </Button>
          )}
          <div className="hidden sm:flex items-center gap-1.5">
            <ThemeSwitcherPopover />
            <LanguageSwitcher />
          </div>
        </div>
      </div>

      {/* Collapsible Mobile Simulation Controls Drawer (< md) */}
      {mobileControlsOpen && (
        <div className="mt-2.5 grid grid-cols-1 gap-3 border-t border-[var(--border-color)] pt-2.5 md:hidden">
          <div className="flex flex-col gap-1">
            <label
              htmlFor="preset-select-mobile"
              className="text-[10px] font-medium uppercase tracking-wider text-[var(--text-muted)]"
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
            <SliderControl
              label={t('topbar.cacheHitRate')}
              valueDisplay={`${Math.round(vars.cacheHitRate * 100)}%`}
              min={0}
              max={90}
              step={5}
              value={Math.round(vars.cacheHitRate * 100)}
              onChange={(pct) => updateVars({ cacheHitRate: pct / 100 })}
            />
          </div>

          <div className="flex sm:hidden items-center justify-between pt-1 border-t border-[var(--border-color)]">
            <ThemeSwitcherPopover />
            <LanguageSwitcher />
          </div>
        </div>
      )}
    </header>
  );
}
