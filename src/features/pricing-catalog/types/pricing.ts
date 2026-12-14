export type ServiceCategory =
  | 'compute'
  | 'database'
  | 'cache_storage'
  | 'ai_llm'
  | 'maps_geo'
  | 'payments'
  | 'messaging'
  | 'auth_observability';

export interface PricingTier {
  upTo: number | null; // null represents infinity (last tier)
  pricePerUnit: number; // Price in USD per unit
}

export interface ServiceCatalogItem {
  id: string; // e.g. "gcp-firestore-reads"
  provider: string; // e.g. "Google Cloud", "AWS", "Azure", "OpenAI", "Stripe"
  name: string; // e.g. "Firestore Document Reads"
  category: ServiceCategory;
  unitName: string; // e.g. "100k reads", "1M tokens", "transaction"
  unitSize: number; // e.g. 100000 para "100k reads", 1 para "transaction"
  freeTierMonthly: number; // Free units per month (e.g. 1500000)
  tiers: PricingTier[]; // Progressive billing tiers
  percentageFee?: number; // Optional: for payment gateways (e.g. 0.015 for 1.5%)
  defaultOpsPerUserMonth: number; // Base usage estimate per MAU
  sourceUrl: string; // Link to official pricing source
  lastUpdated: string; // ISO timestamp
}

export interface SimulationVariables {
  monthlyActiveUsers: number; // Main slider: 1,000 to 500,000
  avgSessionsPerUser: number; // Sessions per user per month
  avgTransactionValue: number; // Average ticket ($) for payment nodes
  cacheHitRate: number; // 0 to 0.95 (reduces DB/API calls)
}

export interface NodeConfig {
  catalogId: string;
  customLabel?: string;
  opsMultiplier: number; // Multiplier per session (e.g. 15 reads per session)
  bypassCache: boolean; // If true, ignores global cacheHitRate
}
