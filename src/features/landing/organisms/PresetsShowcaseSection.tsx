import { ArrowRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { ARCHITECTURE_PRESETS } from '@/features/cost-simulation/data/presets';
import { formatCompactNumber } from '@/shared/utils/formatters';

interface PresetsShowcaseSectionProps {
  onSelectPreset: (presetId: string) => void;
}

export function PresetsShowcaseSection({
  onSelectPreset,
}: PresetsShowcaseSectionProps) {
  const { t } = useTranslation();

  return (
    <section
      id="presets"
      className="border-t border-[var(--border-color)] py-20 md:py-24"
    >
      <div className="mx-auto max-w-5xl px-6">
        <div className="mb-10 max-w-2xl space-y-2.5">
          <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--accent)]">
            {t('landing.presets.eyebrow')}
          </span>
          <h2 className="text-2xl font-bold tracking-[-0.025em] text-[var(--text-primary)] sm:text-3xl">
            {t('landing.presets.title')}
          </h2>
          <p className="text-sm text-[var(--text-muted)] sm:text-base">
            {t('landing.presets.subtitle')}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {ARCHITECTURE_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => onSelectPreset(preset.id)}
              className="group flex flex-col justify-between gap-5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6 text-left cursor-pointer hover:border-[var(--accent)] transition-colors"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs text-[var(--text-muted)] tabular-nums">
                  <span>
                    {formatCompactNumber(preset.defaultVars.monthlyActiveUsers)} MAU
                  </span>
                  <span>{preset.nodes.length} services</span>
                </div>

                <h3 className="text-base font-bold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition">
                  {t(preset.nameKey)}
                </h3>

                <p className="text-sm leading-relaxed text-[var(--text-muted)]">
                  {t(preset.descriptionKey)}
                </p>
              </div>

              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)]">
                <span>{t('landing.presets.launchPreset')}</span>
                <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
