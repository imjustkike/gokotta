import { useCallback, useRef, type DragEvent } from 'react';
import {
  Background,
  BackgroundVariant,
  Controls,
  MiniMap,
  ReactFlow,
  useReactFlow,
  ReactFlowProvider,
} from '@xyflow/react';
import { useTranslation } from 'react-i18next';
import { useSimulationStore } from '@/features/cost-simulation/store/useSimulationStore';
import { NodeInspectorPanel } from './NodeInspectorPanel';
import { ServiceNode } from './ServiceNode';

const nodeTypes = {
  serviceNode: ServiceNode,
};

function ArchitectureCanvasInner() {
  const { t } = useTranslation();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const { screenToFlowPosition } = useReactFlow();

  const nodes = useSimulationStore((s) => s.nodes);
  const edges = useSimulationStore((s) => s.edges);
  const catalog = useSimulationStore((s) => s.catalog);
  const onNodesChange = useSimulationStore((s) => s.onNodesChange);
  const onEdgesChange = useSimulationStore((s) => s.onEdgesChange);
  const onConnect = useSimulationStore((s) => s.onConnect);
  const addNodeFromCatalog = useSimulationStore((s) => s.addNodeFromCatalog);
  const setSelectedNodeId = useSimulationStore((s) => s.setSelectedNodeId);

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
          nodeColor="var(--accent)"
          maskColor="rgba(0, 0, 0, 0.25)"
          pannable
          zoomable
        />
      </ReactFlow>

      {nodes.length === 0 && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="rounded-lg border border-dashed border-[var(--border-color)] bg-[var(--bg-surface)] px-4 py-3 text-xs text-[var(--text-muted)]">
            {t('canvas.emptyHint')}
          </div>
        </div>
      )}

      <NodeInspectorPanel />
    </div>
  );
}

export function ArchitectureCanvas() {
  return (
    <ReactFlowProvider>
      <ArchitectureCanvasInner />
    </ReactFlowProvider>
  );
}
