import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useSimulationStore } from '@/features/cost-simulation/store/useSimulationStore';
import { CatalogServiceCard } from '@/features/pricing-catalog/molecules/CatalogServiceCard';
import type { ServiceCategory } from '@/features/pricing-catalog/types/pricing';
import { Input } from '@/shared/ui/atoms/Input';
import { Select } from '@/shared/ui/atoms/Select';

const CATEGORIES: ServiceCategory[] = [
  'compute',
  'database',
  'maps_geo',
  'ai_llm',
  'payments',
  'messaging',
];

export function ServiceCatalogSidebar() {
  const { t } = useTranslation();
  const catalog = useSimulationStore((s) => s.catalog);
  const addNodeFromCatalog = useSimulationStore((s) => s.addNodeFromCatalog);
  const nodesCount = useSimulationStore((s) => s.nodes.length);

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>('all');
  const [provider, setProvider] = useState<string>('all');

  const providers = useMemo(() => {
    return Array.from(new Set(catalog.map((item) => item.provider))).sort();
  }, [catalog]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return catalog.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (provider !== 'all' && item.provider !== provider) return false;
      if (
        q &&
        !item.name.toLowerCase().includes(q) &&
        !item.provider.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [catalog, query, category, provider]);

  return (
    <aside className="flex h-full w-72 shrink-0 flex-col border-r border-[var(--border-color)] bg-[var(--bg-surface)]">
      <div className="border-b border-[var(--border-color)] p-3 space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
            {t('catalog.title')}
          </h2>
          <span className="text-[11px] text-[var(--text-muted)]">
            {filtered.length}
          </span>
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-[var(--text-muted)]" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('catalog.searchPlaceholder')}
            className="pl-8 text-xs"
          />
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          <Select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label={t('catalog.allCategories')}
          >
            <option value="all">{t('catalog.allCategories')}</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {t(`catalog.categories.${cat}`)}
              </option>
            ))}
          </Select>

          <Select
            value={provider}
            onChange={(e) => setProvider(e.target.value)}
            aria-label={t('catalog.allProviders')}
          >
            <option value="all">{t('catalog.allProviders')}</option>
            {providers.map((prov) => (
              <option key={prov} value={prov}>
                {prov}
              </option>
            ))}
          </Select>
        </div>

        <p className="text-[11px] text-[var(--text-muted)]">
          {t('catalog.dragHint')}
        </p>
      </div>

      <div className="flex-1 overflow-y-auto p-2.5 space-y-2">
        {filtered.length === 0 ? (
          <p className="py-8 text-center text-xs text-[var(--text-muted)]">
            {t('catalog.empty')}
          </p>
        ) : (
          filtered.map((item) => (
            <CatalogServiceCard
              key={item.id}
              item={item}
              onAdd={(svc) =>
                addNodeFromCatalog(svc, {
                  x: 160 + (nodesCount % 4) * 60,
                  y: 100 + (nodesCount % 4) * 50,
                })
              }
            />
          ))
        )}
      </div>
    </aside>
  );
}
