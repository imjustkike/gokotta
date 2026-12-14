import type { ReactNode } from 'react';
import { LayoutGrid, Network, TrendingUp } from 'lucide-react';
import { useTranslation } from 'react-i18next';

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

  const tabs: Array<{
    id: SandboxMobilePanel;
    label: string;
    icon: ReactNode;
  }> = [
    {
      id: 'canvas',
      label: t('sandbox.tabs.canvas'),
      icon: <Network className="h-4 w-4" />,
    },
    {
      id: 'catalog',
      label: t('sandbox.tabs.catalog'),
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
        {/* Left Catalog: always shown on lg+, or when selected on mobile/tablet */}
        <div
          className={`${
            activePanel === 'catalog' ? 'flex w-full' : 'hidden'
          } lg:flex lg:w-auto h-full min-h-0`}
        >
          {leftSidebar}
        </div>

        {/* Center Canvas: always shown on lg+, or when selected on mobile/tablet */}
        <section
          className={`${
            activePanel === 'canvas' ? 'flex' : 'hidden'
          } lg:flex flex-1 min-w-0 h-full`}
        >
          {canvas}
        </section>

        {/* Right Projection: always shown on lg+, or when selected on mobile/tablet */}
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
              className={`flex flex-col items-center justify-center gap-1 py-2 text-[11px] font-semibold cursor-pointer transition ${
                active
                  ? 'text-[var(--accent)] bg-[color-mix(in_oklab,var(--accent)_10%,transparent)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
