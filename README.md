# Gökotta — Architecture Cost Sandbox (MVP)

**Gökotta** is a Local-First interactive web application that lets architects and developers design cloud, third-party API, and LLM architecture diagrams while simulating real-time monthly costs as Monthly Active Users (MAU) and cache hit rates scale.

## Key Features

- **Interactive Visual Canvas (`@xyflow/react`)**: Drag and drop services from the catalog, connect nodes, and configure per-session multipliers and cache bypass settings.
- **Automated Pricing Catalog**: Synced weekly via GitHub Actions (`scripts/sync-prices.ts`) combining Azure Retail Prices API, LiteLLM open model prices, Google Cloud Billing (optional key), and curated SaaS baselines (`scripts/seed-saas.json`) into `public/data/catalog.json` validated with Zod.
- **Zero-Setup Instant Presets**:
  1. **Ride-Hailing / Delivery App**: Cloud Run + Firestore + Google Maps Places + Stripe + FCM
  2. **B2B SaaS with AI Agents**: Vercel + Supabase Postgres + Gemini Flash + GPT-4o + Resend
  3. **High-Traffic Serverless API**: AWS API Gateway + Lambda + S3 + DynamoDB
- **Cost Bottleneck Detection**: Automatically highlights any node consuming >45% of the total monthly budget.
- **Scale Projection & Markdown Export**: Visualizes projected costs at `1k`, `10k`, `50k`, and `100k` MAU and exports a clean Markdown cost table to your clipboard.
- **i18n & Custom Themes**: Full English/Spanish (`en` / `es`) support via `react-i18next`, plus built-in themes (`Daylight`, `Obsidian`, `Nordic Dusk`, `Forest Terminal`) and a live Custom Theme color editor persisted in `localStorage`.

## Project Structure (Screaming Architecture + Atomic Design)

```text
src/
├── features/
│   ├── architecture-canvas/   # React Flow canvas, ServiceNode, NodeInspectorPanel
│   ├── cost-simulation/       # Pure financial engine, Zustand store, presets, SimulationTopBar
│   ├── i18n/                  # i18next config, en/es locales, LanguageSwitcher
│   ├── pricing-catalog/       # Core pricing types, CatalogServiceCard, ServiceCatalogSidebar
│   ├── scale-projection/      # Scale chart & Markdown exporter
│   └── theme-system/          # CSS-variable theme store, built-in presets, custom color editor
└── shared/
    ├── ui/
    │   ├── atoms/             # Button, Badge, Input, Select, Slider, Card
    │   ├── molecules/         # KpiCard, SliderControl
    │   └── templates/         # SandboxWorkspaceLayout
    └── utils/                 # Currency & compact number formatters
```

## Getting Started

```bash
npm install
npm run sync-prices
npm run dev
```

## Scripts

- `npm run dev` — Start Vite development server
- `npm run build` — Type-check and build production bundle
- `npm test` — Run Vitest unit tests for the financial calculation engine
- `npm run sync-prices` — Fetch latest pricing data and regenerate `public/data/catalog.json`
