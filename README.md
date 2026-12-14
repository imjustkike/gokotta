<div align="center">
  <img src="./public/favicon.svg" alt="Gökotta logo" width="56" height="56" />
  <h1>Gökotta</h1>
  <p><strong>Local-First Architecture Cost Sandbox</strong> — Model cloud, third-party API, and LLM unit economics before you ship.</p>

  <p>
    <img src="https://img.shields.io/badge/React-19-18181c?style=flat-square&logo=react" alt="React 19" />
    <img src="https://img.shields.io/badge/TypeScript-Strict-18181c?style=flat-square&logo=typescript" alt="TypeScript Strict" />
    <img src="https://img.shields.io/badge/React_Flow-v12-18181c?style=flat-square" alt="React Flow v12" />
    <img src="https://img.shields.io/badge/Catalog-46_Services-f59e0b?style=flat-square" alt="46 Services" />
    <img src="https://img.shields.io/badge/i18n-EN_%7C_ES-18181c?style=flat-square" alt="EN | ES" />
  </p>
</div>

---

## Why Gökotta?

Most cloud billing shocks don't happen because of bad code — they happen because nobody modeled unit economics at **50k+ MAU** before provisioning infrastructure.

**Gökotta** (Swedish: *waking up at dawn to hear the first birdsong*) runs 100% locally in your browser with zero backend or sign-up. Connect services on an interactive graph, drag Monthly Active Users (MAU) from `1k` to `500k`, toggle cache hit rates, spot `>45%` cost bottlenecks immediately, and export a clean Markdown breakdown for your RFC or technical proposal.

---

## Core Capabilities

- **Interactive Visual Canvas (`@xyflow/react` v12)**: Drag and drop services from the catalog (or tap `+` on mobile), connect data flows, and configure per-node `opsMultiplier`, `customLabel`, and `bypassCache` settings.
- **46 Services Across 8 Categories**:
  - **Compute & Edge**: AWS Lambda, API Gateway, Google Cloud Run, Cloud Functions, Azure Functions, Azure Container Apps, Vercel Functions, Cloudflare Workers
  - **Databases**: Cloud Firestore (Reads/Writes), Supabase Postgres, AWS DynamoDB (Reads/Writes), Neon Postgres, Turso LibSQL, MongoDB Atlas
  - **Cache & Storage**: Upstash Redis, Cloudflare KV, Amazon S3, Cloudflare R2, Amazon CloudFront
  - **AI, LLMs & Vectors**: Gemini 2.5 Flash/Pro, GPT-4o, GPT-4o mini, Claude 3.7 Sonnet, Claude 3.5 Haiku, Llama 3.3 70B (Groq), OpenAI Embeddings, Pinecone Serverless
  - **Maps & Geo**: Google Maps Places Autocomplete, Google Routes API, Mapbox Geocoding, Mapbox GL JS
  - **Payments**: Stripe Card Payments, Paddle MoR, PayPal Checkout
  - **Messaging & Email**: Resend, Postmark, Twilio SMS/WhatsApp, Firebase Cloud Messaging (FCM)
  - **Auth & Observability**: Clerk Auth, Algolia Search, Sentry, PostHog
- **Zero-Setup Instant Presets**:
  1. **Ride-Hailing / Delivery App** — Cloud Run + Firestore + Google Maps Places + Stripe + FCM
  2. **B2B SaaS with AI Agents** — Vercel + Supabase Postgres + Gemini 2.5 Flash + GPT-4o + Resend
  3. **High-Traffic Serverless API** — AWS API Gateway + Lambda + S3 + DynamoDB
- **Automatic Cost Bottleneck Detection**: Any node consuming `>45%` of the total monthly bill is highlighted in red (`Cost Bottleneck`) and linked directly from the header health pill so you can jump straight to it.
- **Scale Projection & RFC Markdown Export**: Visualizes projected costs at `1k`, `10k`, `50k`, and `100k` MAU checkpoints and copies a formatted Markdown cost table to your clipboard.
- **Automated Pricing Sync**: A GitHub Actions workflow (`sync-prices.yml`) runs weekly to fetch public pricing APIs (Azure Retail Prices, LiteLLM model prices, and optional Google Cloud Billing API), merges with `scripts/seed-saas.json`, validates via Zod, and commits updates to `public/data/catalog.json`.
- **i18n & Custom Theme System**: Full English/Spanish (`EN` | `ES`) localization, 4 built-in themes (*Daylight*, *Obsidian*, *Nordic Dusk*, *Forest Terminal*), and a live Custom Theme color editor persisted in `localStorage`.
- **Desktop, Tablet & Mobile Ready**: Full 3-column workspace on desktop (`lg+`) and touch-friendly tabbed workspace (`Canvas`, `Catalog`, `Projection`) with quick multiplier steppers on mobile and tablet.

---

## Financial Calculation Model

Every node is evaluated deterministically by `calculateNodeMonthlyCost` in [`src/features/cost-simulation/engine/calculator.ts`](src/features/cost-simulation/engine/calculator.ts):

1. **Gross Monthly Volume**: `monthlyActiveUsers × avgSessionsPerUser × opsMultiplier`
2. **Cache Reduction**: `effectiveVolume = bypassCache ? rawVolume : rawVolume × (1 - cacheHitRate)`
3. **Free Tier Deduction**: `billableUnits = max(0, effectiveVolume - freeTierMonthly)`
4. **Progressive Tiered Billing**: Sums `(unitsInTier / unitSize) × pricePerUnit` across all defined pricing tiers.
5. **Payment Gateway Percentage Fees**: Adds `effectiveVolume × avgTransactionValue × percentageFee` when applicable.

---

## Project Architecture

Gökotta follows **Screaming Architecture** (`src/features/*` organized by business capability) combined with **Atomic Design** (`atoms`, `molecules`, `organisms`, `templates`), strict TypeScript, and CSS custom properties:

```text
├── .github/workflows/
│   └── sync-prices.yml                # Weekly automated pricing catalog sync
├── public/
│   ├── data/catalog.json              # Validated static pricing catalog (46 services)
│   └── favicon.svg                    # Adaptive Swedish minimalist ö mark
├── scripts/
│   ├── seed-saas.json                 # Curated baseline tariffs
│   └── sync-prices.ts                 # API fetcher + Zod validator
└── src/
    ├── features/
    │   ├── architecture-canvas/       # React Flow canvas, ServiceNode, NodeInspectorPanel
    │   ├── cost-simulation/           # Financial engine, presets, Zustand store, SimulationTopBar
    │   ├── i18n/                      # i18next setup, EN/ES locales, LanguageSwitcher
    │   ├── landing/                   # Landing page sections, interactive hero preview, drawer, footer
    │   ├── pricing-catalog/           # Core pricing types, categorized catalog sidebar
    │   ├── scale-projection/          # Scale bar chart & Markdown exporter
    │   └── theme-system/              # Theme store, built-in presets, custom color editor
    └── shared/
        ├── ui/
        │   ├── atoms/                 # AnimatedSelect, Badge, Button, Card, GokottaLogo, Input, MagneticButton, NumberTicker, SimpleMarquee, Slider, TextHighlighter, VerticalCutReveal
        │   ├── molecules/             # KpiCard, SliderControl
        │   └── templates/             # SandboxWorkspaceLayout
        └── utils/                     # Currency & compact number formatters
```

---

## Getting Started

### Prerequisites

- **Node.js** `20+` (tested on `22` / `26`)
- **npm** `10+`

### Local Development

```bash
# 1. Clone the repository
git clone https://github.com/imjustkike/gokotta.git
cd gokotta

# 2. Install dependencies
npm install

# 3. (Optional) Refresh pricing catalog from public APIs
npm run sync-prices

# 4. Start the development server
npm run dev
```

### Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Vite development server with HMR |
| `npm run build` | Run strict TypeScript check (`tsc -b`) and build production bundle |
| `npm run preview` | Preview the production build locally |
| `npm test` | Run Vitest unit tests for the financial calculation engine |
| `npm run sync-prices` | Fetch latest pricing data, validate with Zod, and update `public/data/catalog.json` |

---

## Automated Price Sync (CI/CD)

[`.github/workflows/sync-prices.yml`](.github/workflows/sync-prices.yml) runs every Sunday at `03:00 UTC` (and on `workflow_dispatch`):

1. Executes `npx tsx scripts/sync-prices.ts` (optionally using `secrets.GOOGLE_CLOUD_API_KEY` for live Google Cloud Billing SKUs; falls back gracefully to `scripts/seed-saas.json` when absent).
2. Validates every service entry with Zod (ensuring non-negative prices, valid categories, and non-empty tiers).
3. Commits `public/data/catalog.json` automatically if pricing changes are detected.

---

## Contributing

Contributions are welcome! To add a new cloud service or LLM model:

1. Add the normalized entry to [`scripts/seed-saas.json`](scripts/seed-saas.json) following the `ServiceCatalogItem` schema in [`src/features/pricing-catalog/types/pricing.ts`](src/features/pricing-catalog/types/pricing.ts).
2. Run `npm run sync-prices` to regenerate and validate `public/data/catalog.json`.
3. Run `npm test && npm run build` to verify all unit tests and strict TypeScript checks pass before opening a pull request.
