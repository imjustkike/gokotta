import { Handle, Position, type NodeProps } from '@xyflow/react';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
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

  const displayName =
    data.config.customLabel?.trim() || item?.name || data.config.catalogId;
  const provider = item?.provider ?? 'Cloud';
  const monthlyCost = summary?.monthlyCost ?? 0;
  const totalUnits = summary?.totalUnits ?? 0;
  const sharePct = Math.round((summary?.shareRatio ?? 0) * 100);
  const isBottleneck = summary?.isBottleneck ?? false;

  return (
    <div
      className={`min-w-[235px] max-w-[265px] rounded-xl border bg-[var(--bg-surface)] p-3.5 shadow-lg transition ${
        isBottleneck
          ? 'border-[var(--danger)] ring-1 ring-[color-mix(in_oklab,var(--danger)_35%,transparent)]'
          : selected
            ? 'border-[var(--accent)] ring-1 ring-[color-mix(in_oklab,var(--accent)_35%,transparent)]'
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
          <div className="text-[10px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
            {provider}
          </div>
          <div className="mt-0.5 text-xs font-semibold text-[var(--text-primary)] truncate">
            {displayName}
          </div>
        </div>

        {isBottleneck ? (
          <Badge variant="danger" className="shrink-0">
            <AlertTriangle className="h-3 w-3" />
            {t('canvas.bottleneck')}
          </Badge>
        ) : (
          <span className="inline-flex items-center gap-1 text-[11px] tabular-nums text-[var(--text-muted)] shrink-0">
            <CheckCircle2 className="h-3 w-3 text-[var(--success)]" />
            {sharePct}%
          </span>
        )}
      </div>

      <div className="mt-3 flex items-baseline justify-between">
        <span className="text-[11px] tabular-nums text-[var(--text-muted)]">
          {formatCompactNumber(totalUnits)} {t('canvas.monthlyVolume').toLowerCase()}
        </span>
        <span
          className={`text-sm font-bold tabular-nums ${
            isBottleneck ? 'text-[var(--danger)]' : 'text-[var(--text-primary)]'
          }`}
        >
          {formatUsd(monthlyCost)}
        </span>
      </div>

      {/* Visual budget share bar */}
      <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{
            width: `${Math.min(100, Math.max(4, sharePct))}%`,
            backgroundColor: isBottleneck ? 'var(--danger)' : 'var(--accent)',
          }}
        />
      </div>

      <Handle
        type="source"
        position={Position.Right}
        className="!h-2.5 !w-2.5 !border-2 !border-[var(--bg-surface)] !bg-[var(--accent)]"
      />
    </div>
  );
}
