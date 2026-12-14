import { useEffect } from 'react';
import { ArchitectureCanvas } from '@/features/architecture-canvas/organisms/ArchitectureCanvas';
import { SimulationTopBar } from '@/features/cost-simulation/organisms/SimulationTopBar';
import { useSimulationStore } from '@/features/cost-simulation/store/useSimulationStore';
import { ServiceCatalogSidebar } from '@/features/pricing-catalog/organisms/ServiceCatalogSidebar';
import type { ServiceCatalogItem } from '@/features/pricing-catalog/types/pricing';
import { ScaleProjectionPanel } from '@/features/scale-projection/organisms/ScaleProjectionPanel';
import { useThemeStore } from '@/features/theme-system/store/useThemeStore';
import { SandboxWorkspaceLayout } from '@/shared/ui/templates/SandboxWorkspaceLayout';

export function App() {
  const initTheme = useThemeStore((s) => s.initTheme);
  const setCatalog = useSimulationStore((s) => s.setCatalog);

  useEffect(() => {
    initTheme();
  }, [initTheme]);

  useEffect(() => {
    fetch('/data/catalog.json')
      .then((res) => res.json())
      .then((data: ServiceCatalogItem[]) => {
        setCatalog(data);
      })
      .catch((err) => {
        console.error('Failed to load pricing catalog:', err);
      });
  }, [setCatalog]);

  return (
    <SandboxWorkspaceLayout
      topBar={<SimulationTopBar />}
      leftSidebar={<ServiceCatalogSidebar />}
      canvas={<ArchitectureCanvas />}
      rightPanel={<ScaleProjectionPanel />}
    />
  );
}

export default App;
