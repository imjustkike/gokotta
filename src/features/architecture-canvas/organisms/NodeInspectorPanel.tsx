import { Minus, Plus, Trash2, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useSimulationStore } from '@/features/cost-simulation/store/useSimulationStore';
import { Button } from '@/shared/ui/atoms/Button';
import { Card } from '@/shared/ui/atoms/Card';
import { Input } from '@/shared/ui/atoms/Input';

const QUICK_OPS_PRESETS = [1, 5, 10, 25, 100];

export function NodeInspectorPanel() {
  const { t } = useTranslation();
  const selectedNodeId = useSimulationStore((s) => s.selectedNodeId);
  const nodes = useSimulationStore((s) => s.nodes);
  const catalog = useSimulationStore((s) => s.catalog);
  const updateNodeConfig = useSimulationStore((s) => s.updateNodeConfig);
  const removeNode = useSimulationStore((s) => s.removeNode);
  const setSelectedNodeId = useSimulationStore((s) => s.setSelectedNodeId);

  if (!selectedNodeId) return null;

  const node = nodes.find((n) => n.id === selectedNodeId);
  if (!node) return null;

  const catalogItem = catalog.find((c) => c.id === node.data.config.catalogId);
  const currentOps = node.data.config.opsMultiplier;

  const stepOps = (delta: number) => {
    const step = currentOps < 1 ? 0.1 : currentOps < 10 ? 1 : 5;
    const next = Number(Math.max(0, currentOps + delta * step).toFixed(2));
    updateNodeConfig(node.id, { opsMultiplier: next });
  };

  return (
    <Card className="absolute bottom-3 left-3 right-3 sm:right-auto sm:bottom-4 sm:left-4 z-30 w-auto sm:w-80 p-3.5 shadow-2xl">
      <div className="mb-3 flex items-center justify-between border-b border-[var(--border-color)] pb-2">
        <div className="min-w-0">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
            {t('canvas.inspector.title')}
          </h3>
          <p className="text-[11px] text-[var(--text-muted)] truncate">
            {catalogItem?.name ?? node.data.config.catalogId}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setSelectedNodeId(null)}
          aria-label={t('canvas.inspector.close')}
          className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--border-color)] bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="space-y-3">
        <div>
          <label className="mb-1 block text-xs font-medium text-[var(--text-muted)]">
            {t('canvas.inspector.customLabel')}
          </label>
          <Input
            value={node.data.config.customLabel ?? ''}
            placeholder={t('canvas.inspector.customLabelPlaceholder')}
            onChange={(e) =>
              updateNodeConfig(node.id, { customLabel: e.target.value })
            }
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-[var(--text-muted)]">
            {t('canvas.inspector.opsMultiplier')}
          </label>
          <div className="flex items-center gap-1.5">
            <Button
              variant="secondary"
              size="sm"
              type="button"
              onClick={() => stepOps(-1)}
              className="w-8 px-0 shrink-0"
              aria-label="-"
            >
              <Minus className="h-3.5 w-3.5" />
            </Button>
            <Input
              type="number"
              min={0}
              step={0.5}
              value={currentOps}
              onChange={(e) => {
                const parsed = Number(e.target.value);
                if (!Number.isNaN(parsed) && parsed >= 0) {
                  updateNodeConfig(node.id, { opsMultiplier: parsed });
                }
              }}
              className="text-center tabular-nums"
            />
            <Button
              variant="secondary"
              size="sm"
              type="button"
              onClick={() => stepOps(1)}
              className="w-8 px-0 shrink-0"
              aria-label="+"
            >
              <Plus className="h-3.5 w-3.5" />
            </Button>
          </div>

          {/* Touch-friendly quick multipliers */}
          <div className="grid grid-cols-5 gap-1">
            {QUICK_OPS_PRESETS.map((val) => (
              <button
                key={val}
                type="button"
                onClick={() =>
                  updateNodeConfig(node.id, { opsMultiplier: val })
                }
                className={`h-7 rounded-md border text-[11px] font-semibold tabular-nums cursor-pointer transition-colors ${
                  currentOps === val
                    ? 'border-[var(--accent)] bg-[color-mix(in_oklab,var(--accent)_16%,transparent)] text-[var(--accent)]'
                    : 'border-[var(--border-color)] bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {val}x
              </button>
            ))}
          </div>
        </div>

        <label className="flex items-start gap-2 rounded-lg border border-[var(--border-color)] bg-[var(--bg-elevated)] p-2.5 cursor-pointer">
          <input
            type="checkbox"
            checked={node.data.config.bypassCache}
            onChange={(e) =>
              updateNodeConfig(node.id, { bypassCache: e.target.checked })
            }
            className="mt-0.5 accent-[var(--accent)]"
          />
          <div>
            <div className="text-xs font-medium text-[var(--text-primary)]">
              {t('canvas.inspector.bypassCache')}
            </div>
            <div className="text-[10px] text-[var(--text-muted)]">
              {t('canvas.inspector.bypassCacheHint')}
            </div>
          </div>
        </label>

        <Button
          variant="danger"
          size="sm"
          className="w-full"
          onClick={() => removeNode(node.id)}
        >
          <Trash2 className="h-3.5 w-3.5" />
          {t('canvas.inspector.deleteNode')}
        </Button>
      </div>
    </Card>
  );
}
