import { Handle, Position, type NodeProps } from '@xyflow/react';
import { AlertTriangle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { ArchitectureNode } from '@/features/cost-simulation/data/presets';
import { useArchitectureCosts } from '@/features/cost-simulation/hooks/useArchitectureCosts';
import { useSimulationStore } from '@/features/cost-simulation/store/useSimulationStore';
import { Badge } from '@/shared/ui/atoms/Badge';
import { formatCompactNumber, formatUsd } from '@/shared/utils/formatters';

export function ServiceNode({ id, data, selected }: NodeProps<ArchitectureNode>) {
  const { t } = useTranslation();
  const catalog = useSimulationStore((s) => s.catalog);
  const { nodeSummaryMap } = useArchitectureCosts();

  const summary = nodeSummaryMap.get(id);
  const item =
    summary?.item ?? catalog.find((c) => c.id === data.config.catalogId);

  const displayName = data.config.customLabel?.trim() || item?.name || data.config.catalogId;
  const provider = item?.provider ?? 'Cloud';
  const monthlyCost = summary?.monthlyCost ?? 0;
  const totalUnits = summary?.totalUnits ?? 0;
  const sharePct = Math.round((summary?.shareRatio ?? 0) * 100);
  const isBottleneck = summary?.isBottleneck ?? false;

  return (
    <div
      className={`min-w-[225px] max-w-[260px] rounded-xl border-2 bg-[var(--bg-surface)] p-3 shadow-lg transition ${
        isBottleneck
          ? 'border-[var(--danger)] shadow-[0_0_0_2px_color-mix(in_srgb,var(--danger)_25%,transparent)]'
          : selected
            ? 'border-[var(--accent)]'
            : 'border-[var(--border-color)]'
      }`}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="!h-2.5 !w-2.5 !border-2 !border-[var(--bg-surface)] !bg-[var(--accent)]"
      />

      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent)]">
            {provider}
          </div>
          <div className="text-xs font-bold text-[var(--text-primary)] truncate">
            {displayName}
          </div>
        </div>

        {isBottleneck && (
          <Badge variant="danger" className="shrink-0">
            <AlertTriangle className="h-3 w-3" />
            {t('canvas.bottleneck')}
          </Badge>
        )}
      </div>

      <div className="mt-2.5 grid grid-cols-3 gap-1.5 rounded-lg border border-[var(--border-color)] bg-[var(--bg-elevated)] p-2 text-center">
        <div>
          <div className="text-[9px] uppercase text-[var(--text-muted)]">
            {t('canvas.monthlyVolume')}
          </div>
          <div className="text-xs font-semibold tabular-nums text-[var(--text-primary)]">
            {formatCompactNumber(totalUnits)}
          </div>
        </div>

        <div>
          <div className="text-[9px] uppercase text-[var(--text-muted)]">
            {t('canvas.monthlyCost')}
          </div>
          <div
            className={`text-xs font-bold tabular-nums ${
              isBottleneck ? 'text-[var(--danger)]' : 'text-[var(--text-primary)]'
            }`}
          >
            {formatUsd(monthlyCost)}
          </div>
        </div>

        <div>
          <div className="text-[9px] uppercase text-[var(--text-muted)]">
            {t('canvas.budgetShare')}
          </div>
          <div
            className={`text-xs font-bold tabular-nums ${
              isBottleneck ? 'text-[var(--warning)]' : 'text-[var(--text-muted)]'
            }`}
          >
            {sharePct}%
          </div>
        </div>
      </div>

      <Handle
        type="source"
        position={Position.Right}
        className="!h-2.5 !w-2.5 !border-2 !border-[var(--bg-surface)] !bg-[var(--accent)]"
      />
    </div>
  );
}
