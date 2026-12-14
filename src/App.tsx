import { useEffect, useState } from 'react';
import { ArchitectureCanvas } from '@/features/architecture-canvas/organisms/ArchitectureCanvas';
import { SimulationTopBar } from '@/features/cost-simulation/organisms/SimulationTopBar';
import { useSimulationStore } from '@/features/cost-simulation/store/useSimulationStore';
import { LandingPageLayout } from '@/features/landing/templates/LandingPageLayout';
import { ServiceCatalogSidebar } from '@/features/pricing-catalog/organisms/ServiceCatalogSidebar';
import type { ServiceCatalogItem } from '@/features/pricing-catalog/types/pricing';
import { ScaleProjectionPanel } from '@/features/scale-projection/organisms/ScaleProjectionPanel';
import { useThemeStore } from '@/features/theme-system/store/useThemeStore';
import {
  SandboxWorkspaceLayout,
  type SandboxMobilePanel,
} from '@/shared/ui/templates/SandboxWorkspaceLayout';

type AppView = 'landing' | 'sandbox';

const GUIDE_DISMISSED_KEY = 'gokotta-guide-dismissed';

function getInitialView(): AppView {
  if (typeof window !== 'undefined' && window.location.hash === '#sandbox') {
    return 'sandbox';
  }
  return 'landing';
}

function getInitialGuideState(): boolean {
  if (typeof window === 'undefined') return true;
  return window.localStorage.getItem(GUIDE_DISMISSED_KEY) !== 'true';
}

export function App() {
  const [view, setView] = useState<AppView>(getInitialView);
  const [showGuide, setShowGuide] = useState<boolean>(getInitialGuideState);
  const [activePanel, setActivePanel] = useState<SandboxMobilePanel>('canvas');

  const initTheme = useThemeStore((s) => s.initTheme);
  const setCatalog = useSimulationStore((s) => s.setCatalog);
  const loadPreset = useSimulationStore((s) => s.loadPreset);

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

  useEffect(() => {
    const onHashChange = () => {
      setView(window.location.hash === '#sandbox' ? 'sandbox' : 'landing');
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const openSandbox = (presetId?: string) => {
    if (presetId) {
      loadPreset(presetId);
    }
    setActivePanel('canvas');
    window.location.hash = '#sandbox';
    setView('sandbox');
  };

  const backToLanding = () => {
    window.location.hash = '';
    setView('landing');
  };

  const dismissGuide = () => {
    setShowGuide(false);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(GUIDE_DISMISSED_KEY, 'true');
    }
  };

  if (view === 'landing') {
    return (
      <LandingPageLayout
        onOpenSandbox={() => openSandbox()}
        onSelectPreset={(presetId) => openSandbox(presetId)}
      />
    );
  }

  return (
    <SandboxWorkspaceLayout
      activePanel={activePanel}
      onChangePanel={setActivePanel}
      topBar={
        <SimulationTopBar
          onBackToLanding={backToLanding}
          onToggleGuide={() => setShowGuide((prev) => !prev)}
          onFocusNode={() => setActivePanel('canvas')}
        />
      }
      leftSidebar={
        <ServiceCatalogSidebar onNodeAdded={() => setActivePanel('canvas')} />
      }
      canvas={
        <ArchitectureCanvas
          showGuide={showGuide}
          onDismissGuide={dismissGuide}
          onOpenCatalogMobile={() => setActivePanel('catalog')}
        />
      }
      rightPanel={<ScaleProjectionPanel />}
    />
  );
}

export default App;
