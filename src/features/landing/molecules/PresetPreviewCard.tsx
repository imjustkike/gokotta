import { ArrowRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { ArchitecturePreset } from '@/features/cost-simulation/data/presets';
import { Badge } from '@/shared/ui/atoms/Badge';
import { Card } from '@/shared/ui/atoms/Card';
import { formatCompactNumber } from '@/shared/utils/formatters';

interface PresetPreviewCardProps {
  preset: ArchitecturePreset;
  onSelect: (presetId: string) => void;
}

export function PresetPreviewCard({
  preset,
  onSelect,
}: PresetPreviewCardProps) {
  const { t } = useTranslation();

  return (
    <Card
      onClick={() => onSelect(preset.id)}
      className="group flex cursor-pointer flex-col justify-between gap-4 p-5 transition hover:border-[var(--accent)] hover:-translate-y-0.5"
    >
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <Badge variant="accent">
            {formatCompactNumber(preset.defaultVars.monthlyActiveUsers)} MAU
          </Badge>
          <span className="text-xs text-[var(--text-muted)]">
            {preset.nodes.length} nodes
          </span>
        </div>

        <h3 className="text-base font-bold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition">
          {t(preset.nameKey)}
        </h3>

        <p className="text-sm text-[var(--text-muted)]">
          {t(preset.descriptionKey)}
        </p>
      </div>

      <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)] pt-2 border-t border-[var(--border-color)]">
        <span>{t('landing.presets.launchPreset')}</span>
        <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
      </div>
    </Card>
  );
}
