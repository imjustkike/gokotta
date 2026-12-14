import { useMemo, useState, type ReactNode } from 'react';
import {
  ChevronDown,
  Cpu,
  CreditCard,
  Database,
  HardDrive,
  MapPin,
  MessageSquare,
  Search,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useSimulationStore } from '@/features/cost-simulation/store/useSimulationStore';
import { CatalogServiceCard } from '@/features/pricing-catalog/molecules/CatalogServiceCard';
import type {
  ServiceCatalogItem,
  ServiceCategory,
} from '@/features/pricing-catalog/types/pricing';
import { AnimatedSelect } from '@/shared/ui/atoms/AnimatedSelect';
import { Input } from '@/shared/ui/atoms/Input';

const CATEGORY_ORDER: ServiceCategory[] = [
  'compute',
  'database',
  'cache_storage',
  'ai_llm',
  'maps_geo',
  'payments',
  'messaging',
  'auth_observability',
];

const CATEGORY_ICON: Record<ServiceCategory, ReactNode> = {
  compute: <Cpu className="h-3.5 w-3.5 text-[var(--accent)]" />,
  database: <Database className="h-3.5 w-3.5 text-[var(--accent)]" />,
  cache_storage: <HardDrive className="h-3.5 w-3.5 text-[var(--accent)]" />,
  ai_llm: <Sparkles className="h-3.5 w-3.5 text-[var(--accent)]" />,
  maps_geo: <MapPin className="h-3.5 w-3.5 text-[var(--accent)]" />,
  payments: <CreditCard className="h-3.5 w-3.5 text-[var(--accent)]" />,
  messaging: <MessageSquare className="h-3.5 w-3.5 text-[var(--accent)]" />,
  auth_observability: (
    <ShieldCheck className="h-3.5 w-3.5 text-[var(--accent)]" />
  ),
};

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
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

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
        !item.provider.toLowerCase().includes(q) &&
        !item.category.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [catalog, query, category, provider]);

  const grouped = useMemo(() => {
    const map = new Map<ServiceCategory, ServiceCatalogItem[]>();
    for (const cat of CATEGORY_ORDER) {
      map.set(cat, []);
    }
    for (const item of filtered) {
      const list = map.get(item.category);
      if (list) list.push(item);
    }
    return CATEGORY_ORDER.map((cat) => ({
      category: cat,
      items: map.get(cat) ?? [],
    })).filter((group) => group.items.length > 0);
  }, [filtered]);

  const isFiltering =
    query.trim().length > 0 || category !== 'all' || provider !== 'all';

  const toggleGroup = (cat: ServiceCategory) => {
    setCollapsed((prev) => ({ ...prev, [cat]: !prev[cat] }));
  };

  return (
    <aside className="flex h-full w-full lg:w-76 shrink-0 flex-col lg:border-r border-[var(--border-color)] bg-[var(--bg-surface)]">
      <div className="border-b border-[var(--border-color)] p-3 space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
            {t('catalog.title')}
          </h2>
          <span className="rounded-md border border-[var(--border-color)] bg-[var(--bg-elevated)] px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-[var(--text-primary)]">
            {filtered.length}
          </span>
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[var(--text-muted)]" />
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
              ...CATEGORY_ORDER.map((cat) => ({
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

        {/* Quick Horizontal Category Filter Chips */}
        <div className="flex items-center gap-1 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setCategory('all')}
            className={`shrink-0 rounded-md border px-2 py-1 text-[11px] font-medium cursor-pointer transition-colors ${
              category === 'all'
                ? 'border-[var(--accent)] bg-[color-mix(in_oklab,var(--accent)_14%,transparent)] text-[var(--accent)]'
                : 'border-[var(--border-color)] bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            {t('catalog.allCategories')}
          </button>
          {CATEGORY_ORDER.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(active ? 'all' : cat)}
                className={`shrink-0 rounded-md border px-2 py-1 text-[11px] font-medium cursor-pointer transition-colors ${
                  active
                    ? 'border-[var(--accent)] bg-[color-mix(in_oklab,var(--accent)_14%,transparent)] text-[var(--accent)]'
                    : 'border-[var(--border-color)] bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {t(`catalog.categories.${cat}`)}
              </button>
            );
          })}
        </div>

        <p className="text-[11px] text-[var(--text-muted)]">
          {t('catalog.dragHint')}
        </p>
      </div>

      {/* Categorized Service Groups */}
      <div className="flex-1 overflow-y-auto p-3 lg:p-2.5 space-y-3">
        {grouped.length === 0 ? (
          <p className="py-8 text-center text-xs text-[var(--text-muted)]">
            {t('catalog.empty')}
          </p>
        ) : (
          grouped.map(({ category: cat, items }) => {
            const isClosed = !isFiltering && Boolean(collapsed[cat]);
            return (
              <section key={cat} className="space-y-2">
                <button
                  type="button"
                  onClick={() => toggleGroup(cat)}
                  className="flex w-full items-center justify-between rounded-lg border border-[var(--border-color)] bg-[var(--bg-canvas)]/70 px-2.5 py-1.5 text-left cursor-pointer hover:border-[color-mix(in_oklab,var(--text-muted)_40%,var(--border-color))] transition-colors"
                >
                  <span className="flex items-center gap-2 min-w-0">
                    {CATEGORY_ICON[cat]}
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-primary)] truncate">
                      {t(`catalog.categories.${cat}`)}
                    </span>
                  </span>
                  <span className="flex items-center gap-1.5 shrink-0">
                    <span className="text-[11px] font-semibold tabular-nums text-[var(--text-muted)]">
                      {items.length}
                    </span>
                    <ChevronDown
                      className={`h-3.5 w-3.5 text-[var(--text-muted)] transition-transform ${
                        isClosed ? '-rotate-90' : 'rotate-0'
                      }`}
                    />
                  </span>
                </button>

                {!isClosed && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
                    {items.map((item) => (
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
                    ))}
                  </div>
                )}
              </section>
            );
          })
        )}
      </div>
    </aside>
  );
}
