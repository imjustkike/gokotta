import type { DragEvent } from 'react';
import { Plus, GripVertical } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { ServiceCatalogItem } from '@/features/pricing-catalog/types/pricing';
import { Badge } from '@/shared/ui/atoms/Badge';
import { formatCompactNumber, formatUsd } from '@/shared/utils/formatters';

interface CatalogServiceCardProps {
  item: ServiceCatalogItem;
  onAdd: (item: ServiceCatalogItem) => void;
}

export function CatalogServiceCard({ item, onAdd }: CatalogServiceCardProps) {
  const { t } = useTranslation();
  const basePrice = item.tiers[0]?.pricePerUnit ?? 0;

  const handleDragStart = (event: DragEvent<HTMLDivElement>) => {
    event.dataTransfer.setData('application/gokotta-service', item.id);
    event.dataTransfer.effectAllowed = 'move';
  };

  return (
    <div
      draggable
      onDragStart={handleDragStart}
      className="group flex flex-col gap-1.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-elevated)] p-2.5 cursor-grab active:cursor-grabbing hover:border-[var(--accent)] transition-colors"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-1.5 min-w-0">
          <GripVertical className="h-3.5 w-3.5 mt-0.5 text-[var(--text-muted)] shrink-0" />
          <div className="min-w-0">
            <div className="text-xs font-semibold text-[var(--text-primary)] truncate">
              {item.name}
            </div>
            <div className="mt-1 flex items-center gap-1.5 flex-wrap">
              <Badge variant="accent">{item.provider}</Badge>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onAdd(item)}
          title={t('catalog.addNode')}
          aria-label={t('catalog.addNode')}
          className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--accent)] cursor-pointer shrink-0 transition-colors"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)] pt-1 border-t border-[var(--border-color)]/60">
        <span>
          <strong className="text-[var(--text-primary)]">
            {formatUsd(basePrice)}
          </strong>{' '}
          / {item.unitName}
        </span>
        <span>
          {t('catalog.freeTier')}:{' '}
          <strong className="text-[var(--text-primary)]">
            {item.freeTierMonthly > 0
              ? formatCompactNumber(item.freeTierMonthly)
              : '0'}
          </strong>
        </span>
      </div>
    </div>
  );
}
