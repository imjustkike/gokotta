import { Layers } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { ARCHITECTURE_PRESETS } from '@/features/cost-simulation/data/presets';
import { useArchitectureCosts } from '@/features/cost-simulation/hooks/useArchitectureCosts';
import { useSimulationStore } from '@/features/cost-simulation/store/useSimulationStore';
import { LanguageSwitcher } from '@/features/i18n/molecules/LanguageSwitcher';
import { ThemeSwitcherPopover } from '@/features/theme-system/molecules/ThemeSwitcherPopover';
import { Select } from '@/shared/ui/atoms/Select';
import { KpiCard } from '@/shared/ui/molecules/KpiCard';
import { SliderControl } from '@/shared/ui/molecules/SliderControl';
import { formatCompactNumber, formatUsd } from '@/shared/utils/formatters';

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

export function SimulationTopBar() {
  const { t } = useTranslation();
  const activePresetId = useSimulationStore((s) => s.activePresetId);
  const vars = useSimulationStore((s) => s.vars);
  const loadPreset = useSimulationStore((s) => s.loadPreset);
  const updateVars = useSimulationStore((s) => s.updateVars);
  const { totalMonthlyCost, arpu } = useArchitectureCosts();

  const logSliderValue = mauToLogSlider(vars.monthlyActiveUsers);

  return (
    <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-color)] bg-[var(--bg-surface)] px-4 py-2.5">
      {/* Brand + Preset Selector */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--accent)] text-[var(--accent-foreground)]">
            <Layers className="h-4 w-4" />
          </div>
          <div>
            <h1 className="text-sm font-bold leading-none text-[var(--text-primary)]">
              {t('app.name')}
            </h1>
            <p className="text-[11px] text-[var(--text-muted)]">
              {t('app.subtitle')}
            </p>
          </div>
        </div>

        <div className="hidden md:block h-6 w-px bg-[var(--border-color)]" />

        <div className="flex flex-col gap-0.5">
          <label
            htmlFor="preset-select"
            className="text-[10px] font-medium uppercase tracking-wider text-[var(--text-muted)]"
          >
            {t('topbar.preset')}
          </label>
          <Select
            id="preset-select"
            value={activePresetId}
            onChange={(e) => loadPreset(e.target.value)}
          >
            {ARCHITECTURE_PRESETS.map((preset) => (
              <option key={preset.id} value={preset.id}>
                {t(preset.nameKey)}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {/* Live Sliders */}
      <div className="flex flex-wrap items-center gap-5">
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

      {/* KPIs + Theme + Language */}
      <div className="flex items-center gap-2.5">
        <KpiCard
          label={t('topbar.estimatedMonthly')}
          value={formatUsd(totalMonthlyCost)}
          highlight
        />
        <KpiCard
          label={t('topbar.arpu')}
          value={`$${arpu.toFixed(3)}`}
        />
        <ThemeSwitcherPopover />
        <LanguageSwitcher />
      </div>
    </header>
  );
}
