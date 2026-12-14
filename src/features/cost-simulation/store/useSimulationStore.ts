import { create } from 'zustand';
import {
  addEdge,
  applyEdgeChanges,
  applyNodeChanges,
  type Connection,
  type Edge,
  type EdgeChange,
  type NodeChange,
} from '@xyflow/react';
import type {
  NodeConfig,
  ServiceCatalogItem,
  SimulationVariables,
} from '@/features/pricing-catalog/types/pricing';
import {
  ARCHITECTURE_PRESETS,
  type ArchitectureNode,
} from '@/features/cost-simulation/data/presets';

interface SimulationState {
  catalog: ServiceCatalogItem[];
  catalogLoaded: boolean;
  activePresetId: string;
  vars: SimulationVariables;
  nodes: ArchitectureNode[];
  edges: Edge[];
  selectedNodeId: string | null;

  setCatalog: (items: ServiceCatalogItem[]) => void;
  loadPreset: (presetId: string) => void;
  updateVars: (partial: Partial<SimulationVariables>) => void;
  onNodesChange: (changes: NodeChange<ArchitectureNode>[]) => void;
  onEdgesChange: (changes: EdgeChange[]) => void;
  onConnect: (connection: Connection) => void;
  addNodeFromCatalog: (
    item: ServiceCatalogItem,
    position: { x: number; y: number }
  ) => void;
  updateNodeConfig: (nodeId: string, partial: Partial<NodeConfig>) => void;
  removeNode: (nodeId: string) => void;
  setSelectedNodeId: (nodeId: string | null) => void;
}

const initialPreset = ARCHITECTURE_PRESETS[0];

export const useSimulationStore = create<SimulationState>((set, get) => ({
  catalog: [],
  catalogLoaded: false,
  activePresetId: initialPreset.id,
  vars: { ...initialPreset.defaultVars },
  nodes: initialPreset.nodes.map((n) => ({ ...n, data: { config: { ...n.data.config } } })),
  edges: initialPreset.edges.map((e) => ({ ...e })),
  selectedNodeId: null,

  setCatalog: (items) => set({ catalog: items, catalogLoaded: true }),

  loadPreset: (presetId) => {
    const preset = ARCHITECTURE_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    set({
      activePresetId: preset.id,
      vars: { ...preset.defaultVars },
      nodes: preset.nodes.map((n) => ({
        ...n,
        data: { config: { ...n.data.config } },
      })),
      edges: preset.edges.map((e) => ({ ...e })),
      selectedNodeId: null,
    });
  },

  updateVars: (partial) =>
    set((state) => ({
      vars: { ...state.vars, ...partial },
    })),

  onNodesChange: (changes) =>
    set((state) => ({
      nodes: applyNodeChanges(changes, state.nodes),
    })),

  onEdgesChange: (changes) =>
    set((state) => ({
      edges: applyEdgeChanges(changes, state.edges),
    })),

  onConnect: (connection) =>
    set((state) => ({
      edges: addEdge({ ...connection, animated: true }, state.edges),
    })),

  addNodeFromCatalog: (item, position) => {
    const id = `${item.id}-${Date.now().toString(36)}`;
    const avgSessions = get().vars.avgSessionsPerUser || 10;
    const opsMultiplier = Number(
      Math.max(0.1, item.defaultOpsPerUserMonth / avgSessions).toFixed(2)
    );
    const newNode: ArchitectureNode = {
      id,
      type: 'serviceNode',
      position,
      data: {
        config: {
          catalogId: item.id,
          opsMultiplier,
          bypassCache: item.category === 'payments' || item.category === 'messaging',
        },
      },
    };
    set((state) => ({
      nodes: [...state.nodes, newNode],
      selectedNodeId: id,
    }));
  },

  updateNodeConfig: (nodeId, partial) =>
    set((state) => ({
      nodes: state.nodes.map((node) =>
        node.id === nodeId
          ? {
              ...node,
              data: {
                ...node.data,
                config: { ...node.data.config, ...partial },
              },
            }
          : node
      ),
    })),

  removeNode: (nodeId) =>
    set((state) => ({
      nodes: state.nodes.filter((n) => n.id !== nodeId),
      edges: state.edges.filter(
        (e) => e.source !== nodeId && e.target !== nodeId
      ),
      selectedNodeId: state.selectedNodeId === nodeId ? null : state.selectedNodeId,
    })),

  setSelectedNodeId: (nodeId) => set({ selectedNodeId: nodeId }),
}));
