import type { ReactNode } from 'react';

interface SandboxWorkspaceLayoutProps {
  topBar: ReactNode;
  leftSidebar: ReactNode;
  canvas: ReactNode;
  rightPanel: ReactNode;
}

export function SandboxWorkspaceLayout({
  topBar,
  leftSidebar,
  canvas,
  rightPanel,
}: SandboxWorkspaceLayoutProps) {
  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {topBar}
      <main className="flex flex-1 min-h-0 overflow-hidden">
        {leftSidebar}
        <section className="flex flex-1 min-w-0 h-full">{canvas}</section>
        {rightPanel}
      </main>
    </div>
  );
}
