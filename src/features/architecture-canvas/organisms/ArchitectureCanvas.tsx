import { useCallback, useEffect, useRef, type DragEvent } from 'react';
import {
  Background,
  BackgroundVariant,
  Controls,
  MiniMap,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
} from '@xyflow/react';
import { Compass, Maximize2, Plus, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useSimulationStore } from '@/features/cost-simulation/store/useSimulationStore';
import { Button } from '@/shared/ui/atoms/Button';
import { NodeInspectorPanel } from './NodeInspectorPanel';
import { ServiceNode } from './ServiceNode';

const nodeTypes = {
  serviceNode: ServiceNode,
};

interface ArchitectureCanvasProps {
  showGuide?: boolean;
  onDismissGuide?: () => void;
  onOpenCatalogMobile?: () => void;
}

function ArchitectureCanvasInner({
  showGuide = false,
  onDismissGuide,
  onOpenCatalogMobile,
}: ArchitectureCanvasProps) {
  const { t } = useTranslation();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const { screenToFlowPosition, fitView } = useReactFlow();

  const activePresetId = useSimulationStore((s) => s.activePresetId);
  const nodes = useSimulationStore((s) => s.nodes);
  const edges = useSimulationStore((s) => s.edges);
  const catalog = useSimulationStore((s) => s.catalog);
  const selectedNodeId = useSimulationStore((s) => s.selectedNodeId);
  const onNodesChange = useSimulationStore((s) => s.onNodesChange);
  const onEdgesChange = useSimulationStore((s) => s.onEdgesChange);
  const onConnect = useSimulationStore((s) => s.onConnect);
  const addNodeFromCatalog = useSimulationStore((s) => s.addNodeFromCatalog);
  const setSelectedNodeId = useSimulationStore((s) => s.setSelectedNodeId);

  useEffect(() => {
    const timer = setTimeout(() => {
      void fitView({ padding: 0.2, duration: 240 });
    }, 40);
    return () => clearTimeout(timer);
  }, [activePresetId, fitView]);

  const onDragOver = useCallback((event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event: DragEvent<HTMLDivElement>) => {
      event.preventDefault();
      const catalogId = event.dataTransfer.getData('application/gokotta-service');
      if (!catalogId) return;

      const item = catalog.find((c) => c.id === catalogId);
      if (!item) return;

      const position = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });
      addNodeFromCatalog(item, position);
    },
    [catalog, screenToFlowPosition, addNodeFromCatalog]
  );

  return (
    <div
      ref={wrapperRef}
      className="relative h-full w-full flex-1 bg-[var(--bg-canvas)]"
      onDragOver={onDragOver}
      onDrop={onDrop}
    >
      {showGuide && (
        <div className="hidden sm:block absolute left-4 right-4 top-4 z-20 mx-auto max-w-3xl rounded-xl border border-[color-mix(in_oklab,var(--accent)_45%,var(--border-color))] bg-[color-mix(in_oklab,var(--bg-surface)_94%,transparent)] p-3.5 shadow-2xl backdrop-blur-md">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
                <Compass className="h-4 w-4 shrink-0" />
                <span>{t('canvas.guide.title')}</span>
              </div>
              <div className="grid grid-cols-3 gap-1.5 text-xs text-[var(--text-primary)]">
                <div className="rounded-lg bg-[var(--bg-elevated)] px-2.5 py-1.5">
                  {t('canvas.guide.step1')}
                </div>
                <div className="rounded-lg bg-[var(--bg-elevated)] px-2.5 py-1.5">
                  {t('canvas.guide.step2')}
                </div>
                <div className="rounded-lg bg-[var(--bg-elevated)] px-2.5 py-1.5">
                  {t('canvas.guide.step3')}
                </div>
              </div>
            </div>

            {onDismissGuide && (
              <Button
                variant="ghost"
                size="icon"
                onClick={onDismissGuide}
                aria-label={t('canvas.guide.dismiss')}
              >
                <X className="h-3.5 w-3.5" />
              </Button>
            )}
          </div>
        </div>
      )}

      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={(_, node) => setSelectedNodeId(node.id)}
        onPaneClick={() => setSelectedNodeId(null)}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        minZoom={0.22}
        deleteKeyCode={['Backspace', 'Delete']}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={20}
          size={1}
          color="var(--border-color)"
        />
        <Controls />
        <MiniMap
          className="hidden sm:block"
          nodeColor="var(--accent)"
          maskColor="rgba(0, 0, 0, 0.25)"
          pannable
          zoomable
        />
      </ReactFlow>

      {/* Mobile Floating Quick Actions (+ Add Service & Fit Graph) */}
      {!selectedNodeId && (
        <div className="lg:hidden absolute bottom-3 right-3 z-20 flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => void fitView({ padding: 0.2, duration: 240 })}
            aria-label={t('canvas.fitView')}
            title={t('canvas.fitView')}
            className="w-8 px-0 shadow-lg"
          >
            <Maximize2 className="h-3.5 w-3.5" />
          </Button>
          {onOpenCatalogMobile && (
            <Button
              variant="primary"
              size="sm"
              onClick={onOpenCatalogMobile}
              className="shadow-lg"
            >
              <Plus className="h-3.5 w-3.5" />
              {t('canvas.addServiceCta')}
            </Button>
          )}
        </div>
      )}

      {nodes.length === 0 && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center px-4">
          <div className="rounded-xl border border-dashed border-[var(--border-color)] bg-[var(--bg-surface)] px-4 py-3 text-xs text-[var(--text-muted)] text-center">
            {t('canvas.emptyHint')}
          </div>
        </div>
      )}

      <NodeInspectorPanel />
    </div>
  );
}

export function ArchitectureCanvas(props: ArchitectureCanvasProps) {
  return (
    <ReactFlowProvider>
      <ArchitectureCanvasInner {...props} />
    </ReactFlowProvider>
  );
}
