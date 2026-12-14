import { describe, expect, it } from 'vitest';
import {
  calculateNodeMonthlyCost,
  calculateScaleProjection,
} from './calculator';
import type {
  NodeConfig,
  ServiceCatalogItem,
  SimulationVariables,
} from '@/features/pricing-catalog/types/pricing';

const baseFirestore: ServiceCatalogItem = {
  id: 'gcp-firestore-reads',
  provider: 'Google Cloud',
  name: 'Cloud Firestore Document Reads',
  category: 'database',
  unitName: '100k reads',
  unitSize: 100000,
  freeTierMonthly: 1500000,
  tiers: [{ upTo: null, pricePerUnit: 0.06 }],
  defaultOpsPerUserMonth: 150,
  sourceUrl: 'https://cloud.google.com/firestore/pricing',
  lastUpdated: '2026-12-14T00:00:00.000Z',
};

const tieredMaps: ServiceCatalogItem = {
  id: 'gcp-maps-places',
  provider: 'Google Cloud',
  name: 'Google Maps Places Autocomplete',
  category: 'maps_geo',
  unitName: '1k requests',
  unitSize: 1000,
  freeTierMonthly: 10000,
  tiers: [
    { upTo: 100000, pricePerUnit: 2.83 },
    { upTo: null, pricePerUnit: 2.27 },
  ],
  defaultOpsPerUserMonth: 8,
  sourceUrl: 'https://developers.google.com/maps/billing-and-pricing/pricing',
  lastUpdated: '2026-12-14T00:00:00.000Z',
};

const stripePayments: ServiceCatalogItem = {
  id: 'stripe-payments',
  provider: 'Stripe',
  name: 'Stripe Card Payments',
  category: 'payments',
  unitName: 'transaction',
  unitSize: 1,
  freeTierMonthly: 0,
  tiers: [{ upTo: null, pricePerUnit: 0.25 }],
  percentageFee: 0.015,
  defaultOpsPerUserMonth: 2,
  sourceUrl: 'https://stripe.com/pricing',
  lastUpdated: '2026-12-14T00:00:00.000Z',
};

const defaultVars: SimulationVariables = {
  monthlyActiveUsers: 10000,
  avgSessionsPerUser: 10,
  avgTransactionValue: 25,
  cacheHitRate: 0,
};

describe('calculateNodeMonthlyCost', () => {
  it('returns $0 when usage is within the free tier', () => {
    const config: NodeConfig = {
      catalogId: baseFirestore.id,
      opsMultiplier: 10, // 10,000 * 10 * 10 = 1,000,000 < 1,500,000 free tier
      bypassCache: false,
    };

    const result = calculateNodeMonthlyCost(baseFirestore, config, defaultVars);
    expect(result.totalUnits).toBe(1000000);
    expect(result.billableUnits).toBe(0);
    expect(result.monthlyCost).toBe(0);
  });

  it('applies cacheHitRate to reduce billable volume unless bypassCache is true', () => {
    const config: NodeConfig = {
      catalogId: baseFirestore.id,
      opsMultiplier: 25, // 10,000 * 10 * 25 = 2,500,000
      bypassCache: false,
    };
    const varsWithCache: SimulationVariables = {
      ...defaultVars,
      cacheHitRate: 0.5, // effective = 1,250,000 (< 1,500,000 free tier)
    };

    const cachedResult = calculateNodeMonthlyCost(
      baseFirestore,
      config,
      varsWithCache
    );
    expect(cachedResult.totalUnits).toBe(1250000);
    expect(cachedResult.billableUnits).toBe(0);
    expect(cachedResult.monthlyCost).toBe(0);

    const bypassResult = calculateNodeMonthlyCost(
      baseFirestore,
      { ...config, bypassCache: true },
      varsWithCache
    );
    // 2,500,000 - 1,500,000 = 1,000,000 billable = 10 * $0.06 = $0.60
    expect(bypassResult.totalUnits).toBe(2500000);
    expect(bypassResult.billableUnits).toBe(1000000);
    expect(bypassResult.monthlyCost).toBe(0.6);
  });

  it('computes progressive pricing tiers accurately', () => {
    const config: NodeConfig = {
      catalogId: tieredMaps.id,
      opsMultiplier: 1.5, // 10,000 * 10 * 1.5 = 150,000
      bypassCache: true,
    };
    // billable = 150,000 - 10,000 = 140,000
    // tier 1 (upTo 100,000): 100 * 2.83 = 283.00
    // tier 2 (remaining 40,000): 40 * 2.27 = 90.80
    // total = 373.80
    const result = calculateNodeMonthlyCost(tieredMaps, config, defaultVars);
    expect(result.billableUnits).toBe(140000);
    expect(result.monthlyCost).toBe(373.8);
  });

  it('adds percentageFee for payment gateways', () => {
    const config: NodeConfig = {
      catalogId: stripePayments.id,
      opsMultiplier: 0.2, // 10,000 * 10 * 0.2 = 20,000 tx
      bypassCache: true,
    };
    // fixed: 20,000 * 0.25 = 5,000
    // percentage: 20,000 * 25 * 0.015 = 7,500
    // total: 12,500
    const result = calculateNodeMonthlyCost(stripePayments, config, defaultVars);
    expect(result.monthlyCost).toBe(12500);
  });
});

describe('calculateScaleProjection', () => {
  it('projects costs across 1k, 10k, 50k, and 100k MAU checkpoints', () => {
    const projection = calculateScaleProjection(
      [
        {
          item: baseFirestore,
          config: {
            catalogId: baseFirestore.id,
            opsMultiplier: 25,
            bypassCache: false,
          },
        },
      ],
      defaultVars
    );

    expect(projection).toHaveLength(4);
    expect(projection.map((p) => p.label)).toEqual(['1k', '10k', '50k', '100k']);
    expect(projection[0].totalCost).toBe(0); // 250k < 1.5M free tier
    expect(projection[3].totalCost).toBeGreaterThan(projection[2].totalCost);
  });
});
