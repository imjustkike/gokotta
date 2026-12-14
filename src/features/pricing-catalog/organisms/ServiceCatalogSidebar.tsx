import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useSimulationStore } from '@/features/cost-simulation/store/useSimulationStore';
import { CatalogServiceCard } from '@/features/pricing-catalog/molecules/CatalogServiceCard';
import type { ServiceCategory } from '@/features/pricing-catalog/types/pricing';
import { AnimatedSelect } from '@/shared/ui/atoms/AnimatedSelect';
import { Input } from '@/shared/ui/atoms/Input';

const CATEGORIES: ServiceCategory[] = [
  'compute',
  'database',
  'maps_geo',
  'ai_llm',
  'payments',
  'messaging',
];

interface ServiceCatalogSidebarProps {
  onNodeAdded?: () => void;
}

export function ServiceCatalogSidebar({
  onNodeAdded,
}: ServiceCatalogSidebarProps) {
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
    <aside className="flex h-full w-full lg:w-72 shrink-0 flex-col lg:border-r border-[var(--border-color)] bg-[var(--bg-surface)]">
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
          <AnimatedSelect
            value={category}
            ariaLabel={t('catalog.allCategories')}
            onChange={(val) => setCategory(val)}
            options={[
              { value: 'all', label: t('catalog.allCategories') },
              ...CATEGORIES.map((cat) => ({
                value: cat,
                label: t(`catalog.categories.${cat}`),
              })),
            ]}
          />

          <AnimatedSelect
            value={provider}
            ariaLabel={t('catalog.allProviders')}
            align="right"
            onChange={(val) => setProvider(val)}
            options={[
              { value: 'all', label: t('catalog.allProviders') },
              ...providers.map((prov) => ({
                value: prov,
                label: prov,
              })),
            ]}
          />
        </div>

        <p className="text-[11px] text-[var(--text-muted)]">
          {t('catalog.dragHint')}
        </p>
      </div>

      <div className="flex-1 overflow-y-auto p-3 lg:p-2.5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2 content-start">
        {filtered.length === 0 ? (
          <p className="col-span-full py-8 text-center text-xs text-[var(--text-muted)]">
            {t('catalog.empty')}
          </p>
        ) : (
          filtered.map((item) => (
            <CatalogServiceCard
              key={item.id}
              item={item}
              onAdd={(svc) => {
                addNodeFromCatalog(svc, {
                  x: 140 + (nodesCount % 4) * 55,
                  y: 100 + (nodesCount % 4) * 45,
                });
                onNodeAdded?.();
              }}
            />
          ))
        )}
      </div>
    </aside>
  );
}
