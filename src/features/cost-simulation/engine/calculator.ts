import type {
  NodeConfig,
  ServiceCatalogItem,
  SimulationVariables,
} from '@/features/pricing-catalog/types/pricing';

export interface NodeCostResult {
  totalUnits: number;
  billableUnits: number;
  monthlyCost: number;
}

export function calculateNodeMonthlyCost(
  item: ServiceCatalogItem,
  config: NodeConfig,
  vars: SimulationVariables
): NodeCostResult {
  // 1. Calculate raw monthly operations volume
  const rawVolume =
    vars.monthlyActiveUsers * vars.avgSessionsPerUser * config.opsMultiplier;

  // 2. Apply cache reduction if applicable
  const effectiveVolume = config.bypassCache
    ? rawVolume
    : rawVolume * (1 - vars.cacheHitRate);

  // 3. Subtract monthly Free Tier
  const billableUnits = Math.max(0, effectiveVolume - item.freeTierMonthly);

  // 4. Calculate progressive tiered cost
  let remainingUnits = billableUnits;
  let previousLimit = 0;
  let tieredCost = 0;

  for (const tier of item.tiers) {
    if (remainingUnits <= 0) break;
    const tierCapacity =
      tier.upTo === null ? Infinity : tier.upTo - previousLimit;
    const unitsInThisTier = Math.min(remainingUnits, tierCapacity);

    tieredCost += (unitsInThisTier / item.unitSize) * tier.pricePerUnit;

    remainingUnits -= unitsInThisTier;
    if (tier.upTo !== null) previousLimit = tier.upTo;
  }

  // 5. Add percentage fee if payment gateway
  const percentageCost = item.percentageFee
    ? effectiveVolume * vars.avgTransactionValue * item.percentageFee
    : 0;

  return {
    totalUnits: Math.round(effectiveVolume),
    billableUnits: Math.round(billableUnits),
    monthlyCost: Number((tieredCost + percentageCost).toFixed(2)),
  };
}

export interface ScalePoint {
  mau: number;
  label: string;
  totalCost: number;
}

export const SCALE_CHECKPOINTS: Array<{ mau: number; label: string }> = [
  { mau: 1000, label: '1k' },
  { mau: 10000, label: '10k' },
  { mau: 50000, label: '50k' },
  { mau: 100000, label: '100k' },
];

export function calculateScaleProjection(
  nodes: Array<{ item: ServiceCatalogItem; config: NodeConfig }>,
  vars: SimulationVariables
): ScalePoint[] {
  return SCALE_CHECKPOINTS.map(({ mau, label }) => {
    const projectedVars: SimulationVariables = {
      ...vars,
      monthlyActiveUsers: mau,
    };
    const totalCost = nodes.reduce((sum, { item, config }) => {
      return sum + calculateNodeMonthlyCost(item, config, projectedVars).monthlyCost;
    }, 0);

    return {
      mau,
      label,
      totalCost: Number(totalCost.toFixed(2)),
    };
  });
}

export const BOTTLENECK_THRESHOLD_RATIO = 0.45;
