# Gokotta Workspace Rules

## 1. Architecture: Screaming Architecture + Atomic Design
- **Screaming Architecture**: Organize `src/` by business capability under `src/features/`:
  - `src/features/architecture-canvas/` (React Flow canvas, custom nodes, node inspector)
  - `src/features/cost-simulation/` (calculation engine, Zustand simulation store, presets)
  - `src/features/pricing-catalog/` (pricing types, catalog loader, service catalog sidebar)
  - `src/features/scale-projection/` (scale projection chart, Markdown exporter)
  - `src/features/theme-system/` (theme store, built-in themes, custom theme editor)
  - `src/features/i18n/` (i18next config, translation resources, language switcher)
- **Atomic Design**: UI components MUST be organized by atomic level:
  - `atoms/`: Pure, stateless primitives (`Button`, `Badge`, `Input`, `Slider`, `Card`, `Select`) in `src/shared/ui/atoms/`
  - `molecules/`: Small compositions of atoms (`KpiCard`, `SliderControl`, `CatalogServiceCard`, `LanguageSwitcher`)
  - `organisms/`: Complex domain sections (`SimulationTopBar`, `ServiceCatalogSidebar`, `ArchitectureCanvas`, `ScaleProjectionPanel`)
  - `templates/`: Page/workspace layout shells (`SandboxWorkspaceLayout`)
- Keep business logic (financial calculations, store actions) decoupled from UI components.

## 2. Internationalization (i18n)
- Never hardcode user-facing strings in JSX or components.
- Every label, button, tooltip, placeholder, and alert MUST use `useTranslation()` (`t('key')`) from `react-i18next`.
- Maintain parity across all locale files (`src/features/i18n/locales/en.json`, `src/features/i18n/locales/es.json`).

## 3. Theming, Custom Themes & Unified Component Geometry
- Never hardcode hex/rgb colors for backgrounds, surfaces, borders, or text in components.
- Always use semantic CSS custom properties (`var(--bg-canvas)`, `var(--bg-surface)`, `var(--text-primary)`, `var(--accent)`, `var(--danger)`, `var(--warning)`, etc.) mapped in Tailwind.
- Built-in themes (`light`, `dark`, `nord`, `emerald`) and user-defined custom themes MUST apply seamlessly via `document.documentElement` CSS variables and persist in `localStorage`.
- **Single-Page Visual Homogeneity (Strict Radii & Heights)**:
  - Interactive controls (all buttons, inputs, selects, language/theme switchers): always use `rounded-lg` (`8px`) and exact height tokens (`h-8` / `32px` for header/toolbar controls, `h-10` / `40px` for primary/hero CTAs). Never mix `rounded-full` buttons with `rounded-md` buttons on the same page.
  - Containers (all cards, bento panels, React Flow nodes, dropdown menus, popovers, showcase frames): always use `rounded-xl` (`12px`) with `1px solid var(--border-color)`.
  - Badges / status tags: compact `rounded-md` (`6px`).
  - Keep animations crisp and unjittered: dropdowns/popovers animate only the container (`opacity` + `y` / `scale`, `<= 180ms`), never heavy per-item staggers inside small menus.

## 4. TypeScript & Code Quality
- Strict TypeScript (`strict: true`, no `any`).
- Pure, deterministic financial calculation functions with Vitest unit tests.
