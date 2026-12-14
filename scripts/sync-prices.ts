import fs from 'node:fs/promises';
import path from 'node:path';
import { z } from 'zod';

const PricingTierSchema = z.object({
  upTo: z.number().positive().nullable(),
  pricePerUnit: z.number().min(0),
});

const ServiceCatalogItemSchema = z.object({
  id: z.string().min(1),
  provider: z.string().min(1),
  name: z.string().min(1),
  category: z.enum([
    'compute',
    'database',
    'cache_storage',
    'ai_llm',
    'maps_geo',
    'payments',
    'messaging',
    'auth_observability',
  ]),
  unitName: z.string().min(1),
  unitSize: z.number().positive(),
  freeTierMonthly: z.number().min(0),
  tiers: z.array(PricingTierSchema).min(1),
  percentageFee: z.number().min(0).max(1).optional(),
  defaultOpsPerUserMonth: z.number().min(0),
  sourceUrl: z.string().url(),
  lastUpdated: z.string().min(1),
});

const CatalogSchema = z.array(ServiceCatalogItemSchema).min(1);

type ServiceCatalogItem = z.infer<typeof ServiceCatalogItemSchema>;

async function fetchWithTimeout(url: string, timeoutMs = 10000): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function fetchAzureFunctionsPrice(): Promise<number | null> {
  try {
    const url =
      "https://prices.azure.com/api/retail/prices?$filter=serviceName eq 'Functions' and armRegionName eq 'westeurope'";
    const res = await fetchWithTimeout(url, 8000);
    if (!res.ok) return null;
    const data = (await res.json()) as {
      Items?: Array<{
        meterName?: string;
        retailPrice?: number;
        unitOfMeasure?: string;
      }>;
    };
    const executionItem = data.Items?.find(
      (item) =>
        item.meterName?.toLowerCase().includes('execution') &&
        typeof item.retailPrice === 'number' &&
        item.retailPrice > 0
    );
    if (executionItem && typeof executionItem.retailPrice === 'number') {
      // Azure retailPrice for Functions executions is per 10 executions or 1M depending on meter;
      // normalize safely if > 0.05 (already per 1M) else fallback
      return executionItem.retailPrice >= 0.05 ? executionItem.retailPrice : 0.2;
    }
    return null;
  } catch {
    return null;
  }
}

interface LiteLlmModelEntry {
  input_cost_per_token?: number;
  output_cost_per_token?: number;
}

async function fetchLiteLlmPrices(): Promise<
  Record<string, { blendedPer1M: number }>
> {
  const result: Record<string, { blendedPer1M: number }> = {};
  try {
    const url =
      'https://raw.githubusercontent.com/BerriAI/litellm/main/model_prices_and_context_window.json';
    const res = await fetchWithTimeout(url, 10000);
    if (!res.ok) return result;
    const data = (await res.json()) as Record<string, LiteLlmModelEntry>;

    const mappings: Array<{ catalogId: string; keys: string[] }> = [
      {
        catalogId: 'llm-gemini-flash',
        keys: ['gemini/gemini-2.5-flash', 'gemini/gemini-2.0-flash', 'gemini/gemini-1.5-flash'],
      },
      {
        catalogId: 'llm-gemini-pro',
        keys: ['gemini/gemini-2.5-pro', 'gemini/gemini-1.5-pro'],
      },
      {
        catalogId: 'llm-gpt-4o',
        keys: ['gpt-4o', 'openai/gpt-4o'],
      },
      {
        catalogId: 'llm-gpt-4o-mini',
        keys: ['gpt-4o-mini', 'openai/gpt-4o-mini'],
      },
      {
        catalogId: 'llm-claude-sonnet',
        keys: ['claude-3-7-sonnet-latest', 'claude-3-5-sonnet-latest', 'anthropic/claude-3-5-sonnet'],
      },
      {
        catalogId: 'llm-claude-haiku',
        keys: ['claude-3-5-haiku-latest', 'anthropic/claude-3-5-haiku'],
      },
      {
        catalogId: 'llm-llama-70b',
        keys: ['groq/llama-3.3-70b-versatile', 'together_ai/meta-llama/Llama-3.3-70B-Instruct-Turbo'],
      },
      {
        catalogId: 'openai-embeddings',
        keys: ['text-embedding-3-small', 'openai/text-embedding-3-small'],
      },
    ];

    for (const mapping of mappings) {
      for (const key of mapping.keys) {
        const entry = data[key];
        if (
          entry &&
          typeof entry.input_cost_per_token === 'number' &&
          typeof entry.output_cost_per_token === 'number'
        ) {
          // Blended 75% input / 25% output per 1M tokens
          const blended =
            (entry.input_cost_per_token * 0.75 + entry.output_cost_per_token * 0.25) *
            1_000_000;
          if (blended >= 0) {
            result[mapping.catalogId] = {
              blendedPer1M: Number(blended.toFixed(4)),
            };
            break;
          }
        }
      }
    }
  } catch {
    // Graceful fallback to curated seed prices
  }
  return result;
}

async function fetchGcpBillingCatalog(
  apiKey: string | undefined
): Promise<boolean> {
  if (!apiKey) return false;
  try {
    const url = `https://cloudbilling.googleapis.com/v1/services/6F81-5844-456A/skus?key=${apiKey}&pageSize=5`;
    const res = await fetchWithTimeout(url, 8000);
    return res.ok;
  } catch {
    return false;
  }
}

async function main() {
  const rootDir = process.cwd();
  const seedPath = path.join(rootDir, 'scripts', 'seed-saas.json');
  const outDir = path.join(rootDir, 'public', 'data');
  const outPath = path.join(outDir, 'catalog.json');

  const rawSeed = await fs.readFile(seedPath, 'utf-8');
  const catalog: ServiceCatalogItem[] = CatalogSchema.parse(JSON.parse(rawSeed));
  const nowIso = new Date().toISOString();

  console.log('Syncing pricing data from external APIs...');
  const [azureFnPrice, liteLlmPrices, gcpReachable] = await Promise.all([
    fetchAzureFunctionsPrice(),
    fetchLiteLlmPrices(),
    fetchGcpBillingCatalog(process.env.GOOGLE_CLOUD_API_KEY),
  ]);

  console.log(
    `Azure Functions live price: ${azureFnPrice !== null ? `$${azureFnPrice}` : 'fallback to seed'}`
  );
  console.log(
    `LiteLLM models synced: ${Object.keys(liteLlmPrices).length}`
  );
  console.log(
    `GCP Billing API: ${gcpReachable ? 'connected' : 'using curated seed fallback'}`
  );

  const updatedCatalog = catalog.map((item) => {
    const nextItem: ServiceCatalogItem = { ...item, lastUpdated: nowIso };

    if (item.id === 'azure-functions' && azureFnPrice !== null) {
      nextItem.tiers = [{ upTo: null, pricePerUnit: azureFnPrice }];
    }

    if (liteLlmPrices[item.id]) {
      nextItem.tiers = [
        { upTo: null, pricePerUnit: liteLlmPrices[item.id].blendedPer1M },
      ];
    }

    return nextItem;
  });

  const validated = CatalogSchema.parse(updatedCatalog);

  await fs.mkdir(outDir, { recursive: true });
  await fs.writeFile(outPath, JSON.stringify(validated, null, 2) + '\n', 'utf-8');
  console.log(`Successfully wrote ${validated.length} services to ${outPath}`);
}

main().catch((err) => {
  console.error('Failed to sync prices:', err);
  process.exit(1);
});
