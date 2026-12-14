import type { ReactNode } from 'react';
import { LayoutGrid, Network, TrendingUp } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useArchitectureCosts } from '@/features/cost-simulation/hooks/useArchitectureCosts';
import { useSimulationStore } from '@/features/cost-simulation/store/useSimulationStore';

export type SandboxMobilePanel = 'canvas' | 'catalog' | 'projection';

interface SandboxWorkspaceLayoutProps {
  topBar: ReactNode;
  leftSidebar: ReactNode;
  canvas: ReactNode;
  rightPanel: ReactNode;
  activePanel: SandboxMobilePanel;
  onChangePanel: (panel: SandboxMobilePanel) => void;
}

export function SandboxWorkspaceLayout({
  topBar,
  leftSidebar,
  canvas,
  rightPanel,
  activePanel,
  onChangePanel,
}: SandboxWorkspaceLayoutProps) {
  const { t } = useTranslation();
  const catalogCount = useSimulationStore((s) => s.catalog.length);
  const nodesCount = useSimulationStore((s) => s.nodes.length);
  const { nodeSummaries } = useArchitectureCosts();
  const hasBottleneck = nodeSummaries.some((n) => n.isBottleneck);

  const tabs: Array<{
    id: SandboxMobilePanel;
    label: string;
    badge?: string;
    alert?: boolean;
    icon: ReactNode;
  }> = [
    {
      id: 'canvas',
      label: t('sandbox.tabs.canvas'),
      badge: String(nodesCount),
      alert: hasBottleneck,
      icon: <Network className="h-4 w-4" />,
    },
    {
      id: 'catalog',
      label: t('sandbox.tabs.catalog'),
      badge: catalogCount > 0 ? String(catalogCount) : undefined,
      icon: <LayoutGrid className="h-4 w-4" />,
    },
    {
      id: 'projection',
      label: t('sandbox.tabs.projection'),
      icon: <TrendingUp className="h-4 w-4" />,
    },
  ];

  return (
    <div className="flex h-[100dvh] w-screen flex-col overflow-hidden bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {topBar}

      <main className="flex flex-1 min-h-0 overflow-hidden">
        <div
          className={`${
            activePanel === 'catalog' ? 'flex w-full' : 'hidden'
          } lg:flex lg:w-auto h-full min-h-0`}
        >
          {leftSidebar}
        </div>

        <section
          className={`${
            activePanel === 'canvas' ? 'flex' : 'hidden'
          } lg:flex flex-1 min-w-0 h-full`}
        >
          {canvas}
        </section>

        <div
          className={`${
            activePanel === 'projection' ? 'flex w-full' : 'hidden'
          } lg:flex lg:w-auto h-full min-h-0`}
        >
          {rightPanel}
        </div>
      </main>

      {/* Mobile & Tablet Bottom Tab Switcher */}
      <nav
        aria-label="Sandbox views"
        className="grid grid-cols-3 border-t border-[var(--border-color)] bg-[var(--bg-surface)] lg:hidden shrink-0"
      >
        {tabs.map((tab) => {
          const active = activePanel === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChangePanel(tab.id)}
              aria-current={active ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-semibold cursor-pointer transition-colors ${
                active
                  ? 'text-[var(--accent)] bg-[color-mix(in_oklab,var(--accent)_10%,transparent)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              <span className="relative inline-flex items-center">
                {tab.icon}
                {tab.alert && (
                  <span
                    aria-hidden="true"
                    className="absolute -right-1.5 -top-0.5 h-2 w-2 rounded-full bg-[var(--danger)]"
                  />
                )}
              </span>
              <span className="inline-flex items-center gap-1">
                <span>{tab.label}</span>
                {tab.badge && (
                  <span className="text-[10px] opacity-75 tabular-nums">
                    ({tab.badge})
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
