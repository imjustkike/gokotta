import { useState } from 'react';
import { Check, Copy, TrendingUp } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useArchitectureCosts } from '@/features/cost-simulation/hooks/useArchitectureCosts';
import { useSimulationStore } from '@/features/cost-simulation/store/useSimulationStore';
import { Badge } from '@/shared/ui/atoms/Badge';
import { Button } from '@/shared/ui/atoms/Button';
import { formatCompactNumber, formatUsd } from '@/shared/utils/formatters';

export function ScaleProjectionPanel() {
  const { t } = useTranslation();
  const vars = useSimulationStore((s) => s.vars);
  const { totalMonthlyCost, nodeSummaries, projection } = useArchitectureCosts();
  const [copied, setCopied] = useState(false);

  const maxProjectedCost = Math.max(
    1,
    ...projection.map((point) => point.totalCost)
  );

  const handleExportMarkdown = async () => {
    const lines: string[] = [
      `## ${t('projection.markdown.title')}`,
      '',
      `- **${t('topbar.mau')}:** ${vars.monthlyActiveUsers.toLocaleString()}`,
      `- **${t('topbar.cacheHitRate')}:** ${Math.round(vars.cacheHitRate * 100)}%`,
      `- **${t('projection.markdown.total')}:** ${formatUsd(totalMonthlyCost)}`,
      '',
      `| ${t('projection.markdown.service')} | ${t('projection.markdown.provider')} | ${t('projection.markdown.volume')} | ${t('projection.markdown.cost')} | ${t('projection.markdown.share')} |`,
      '| :--- | :--- | ---: | ---: | ---: |',
      ...nodeSummaries.map((n) => {
        const pct = Math.round(n.shareRatio * 100);
        return `| ${n.label} | ${n.item.provider} | ${formatCompactNumber(n.totalUnits)} | ${formatUsd(n.monthlyCost)} | ${pct}% |`;
      }),
    ];

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard fallback ignored in restricted contexts
    }
  };

  return (
    <aside className="flex h-full w-full lg:w-80 shrink-0 flex-col lg:border-l border-[var(--border-color)] bg-[var(--bg-surface)]">
      <div className="border-b border-[var(--border-color)] p-3.5">
        <div className="flex items-center gap-1.5">
          <TrendingUp className="h-4 w-4 text-[var(--accent)]" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
            {t('projection.title')}
          </h2>
        </div>
        <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
          {t('projection.subtitle')}
        </p>

        {/* Scale Bar + Curve Chart */}
        <div className="mt-4 flex h-36 items-end justify-between gap-2 rounded-lg border border-[var(--border-color)] bg-[var(--bg-elevated)] p-3">
          {projection.map((point) => {
            const heightPct = Math.max(
              6,
              Math.round((point.totalCost / maxProjectedCost) * 100)
            );
            return (
              <div
                key={point.label}
                className="flex flex-1 flex-col items-center justify-end gap-1 h-full"
              >
                <span className="text-[10px] font-bold tabular-nums text-[var(--text-primary)]">
                  {formatUsd(point.totalCost)}
                </span>
                <div className="flex w-full flex-1 items-end justify-center">
                  <div
                    className="w-full max-w-[34px] rounded-t-md bg-[var(--accent)] transition-all duration-300"
                    style={{ height: `${heightPct}%` }}
                  />
                </div>
                <span className="text-[10px] font-medium text-[var(--text-muted)]">
                  {point.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Cost Breakdown */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-2">
        <h3 className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
          {t('projection.breakdownTitle')}
        </h3>

        {nodeSummaries
          .slice()
          .sort((a, b) => b.monthlyCost - a.monthlyCost)
          .map((n) => (
            <div
              key={n.nodeId}
              className="flex items-center justify-between gap-2 rounded-md border border-[var(--border-color)] bg-[var(--bg-elevated)] px-2.5 py-2"
            >
              <div className="min-w-0">
                <div className="text-xs font-semibold text-[var(--text-primary)] truncate">
                  {n.label}
                </div>
                <div className="text-[10px] text-[var(--text-muted)]">
                  {n.item.provider} • {formatCompactNumber(n.totalUnits)}
                </div>
              </div>
              <div className="flex flex-col items-end shrink-0">
                <span className="text-xs font-bold tabular-nums text-[var(--text-primary)]">
                  {formatUsd(n.monthlyCost)}
                </span>
                <Badge variant={n.isBottleneck ? 'danger' : 'default'}>
                  {Math.round(n.shareRatio * 100)}%
                </Badge>
              </div>
            </div>
          ))}
      </div>

      {/* Export Markdown */}
      <div className="border-t border-[var(--border-color)] p-3.5">
        <Button
          variant="primary"
          className="w-full"
          onClick={() => void handleExportMarkdown()}
        >
          {copied ? (
            <>
              <Check className="h-4 w-4" />
              {t('projection.copied')}
            </>
          ) : (
            <>
              <Copy className="h-4 w-4" />
              {t('projection.exportMarkdown')}
            </>
          )}
        </Button>
      </div>
    </aside>
  );
}
