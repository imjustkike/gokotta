import { useMemo } from 'react';
import {
  BOTTLENECK_THRESHOLD_RATIO,
  calculateNodeMonthlyCost,
  calculateScaleProjection,
} from '@/features/cost-simulation/engine/calculator';
import { useSimulationStore } from '@/features/cost-simulation/store/useSimulationStore';
import type { ServiceCatalogItem } from '@/features/pricing-catalog/types/pricing';

export interface ComputedNodeSummary {
  nodeId: string;
  item: ServiceCatalogItem;
  label: string;
  totalUnits: number;
  billableUnits: number;
  monthlyCost: number;
  shareRatio: number;
  isBottleneck: boolean;
}

export function useArchitectureCosts() {
  const catalog = useSimulationStore((s) => s.catalog);
  const nodes = useSimulationStore((s) => s.nodes);
  const vars = useSimulationStore((s) => s.vars);

  return useMemo(() => {
    const catalogMap = new Map(catalog.map((item) => [item.id, item]));

    const rawResults = nodes
      .map((node) => {
        const item = catalogMap.get(node.data.config.catalogId);
        if (!item) return null;
        const costResult = calculateNodeMonthlyCost(item, node.data.config, vars);
        return {
          nodeId: node.id,
          item,
          config: node.data.config,
          label: node.data.config.customLabel?.trim() || item.name,
          ...costResult,
        };
      })
      .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

    const totalMonthlyCost = rawResults.reduce(
      (sum, entry) => sum + entry.monthlyCost,
      0
    );

    const nodeSummaries: ComputedNodeSummary[] = rawResults.map((entry) => {
      const shareRatio =
        totalMonthlyCost > 0 ? entry.monthlyCost / totalMonthlyCost : 0;
      return {
        nodeId: entry.nodeId,
        item: entry.item,
        label: entry.label,
        totalUnits: entry.totalUnits,
        billableUnits: entry.billableUnits,
        monthlyCost: entry.monthlyCost,
        shareRatio,
        isBottleneck:
          totalMonthlyCost > 0 && shareRatio > BOTTLENECK_THRESHOLD_RATIO,
      };
    });

    const nodeSummaryMap = new Map(
      nodeSummaries.map((summary) => [summary.nodeId, summary])
    );

    const arpu =
      vars.monthlyActiveUsers > 0
        ? totalMonthlyCost / vars.monthlyActiveUsers
        : 0;

    const projection = calculateScaleProjection(
      rawResults.map((r) => ({ item: r.item, config: r.config })),
      vars
    );

    return {
      totalMonthlyCost: Number(totalMonthlyCost.toFixed(2)),
      arpu: Number(arpu.toFixed(4)),
      nodeSummaries,
      nodeSummaryMap,
      projection,
    };
  }, [catalog, nodes, vars]);
}
