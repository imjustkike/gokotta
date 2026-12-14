import { AlertTriangle, Database, FileText, Network } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { SimpleMarquee } from '@/shared/ui/atoms/SimpleMarquee';

export function ValuePropsSection() {
  const { t } = useTranslation();

  return (
    <section
      id="features"
      className="border-t border-[var(--border-color)] py-20 md:py-24"
    >
      <div className="mx-auto max-w-5xl px-6">
        <div className="mb-12 max-w-2xl space-y-2.5">
          <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--accent)]">
            {t('landing.features.eyebrow')}
          </span>
          <h2 className="text-2xl font-bold tracking-[-0.025em] text-[var(--text-primary)] sm:text-3xl">
            {t('landing.features.title')}
          </h2>
          <p className="text-sm leading-relaxed text-[var(--text-muted)] sm:text-base">
            {t('landing.features.subtitle')}
          </p>
        </div>

        {/* Asymmetric Bento Grid */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
          {/* Card 1: Wide (7 cols) */}
          <div className="flex flex-col justify-between gap-6 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6 md:col-span-7">
            <div className="space-y-2">
              <div className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--bg-elevated)] text-[var(--accent)]">
                <Network className="h-4 w-4" />
              </div>
              <h3 className="text-base font-bold text-[var(--text-primary)]">
                {t('landing.features.items.canvas.title')}
              </h3>
              <p className="text-sm leading-relaxed text-[var(--text-muted)]">
                {t('landing.features.items.canvas.description')}
              </p>
            </div>
            <SimpleMarquee
              className="pt-2"
              items={[
                'Cloud Run',
                'Firestore',
                'Google Maps',
                'AWS Lambda',
                'DynamoDB',
                'Azure Functions',
                'GPT-4o',
                'Gemini Flash',
                'Claude Sonnet',
                'Stripe',
                'Supabase',
                'Resend',
              ]}
            />
          </div>

          {/* Card 2: Narrow (5 cols) */}
          <div className="flex flex-col justify-between gap-6 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6 md:col-span-5">
            <div className="space-y-2">
              <div className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--bg-elevated)] text-[var(--accent)]">
                <Database className="h-4 w-4" />
              </div>
              <h3 className="text-base font-bold text-[var(--text-primary)]">
                {t('landing.features.items.catalog.title')}
              </h3>
              <p className="text-sm leading-relaxed text-[var(--text-muted)]">
                {t('landing.features.items.catalog.description')}
              </p>
            </div>
            <div className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-canvas)] px-3 py-2 text-xs tabular-nums text-[var(--text-muted)]">
              <span className="text-[var(--success)]">●</span>{' '}
              public/data/catalog.json
            </div>
          </div>

          {/* Card 3: Narrow (5 cols) */}
          <div className="flex flex-col justify-between gap-6 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6 md:col-span-5">
            <div className="space-y-2">
              <div className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--bg-elevated)] text-[var(--danger)]">
                <AlertTriangle className="h-4 w-4" />
              </div>
              <h3 className="text-base font-bold text-[var(--text-primary)]">
                {t('landing.features.items.bottleneck.title')}
              </h3>
              <p className="text-sm leading-relaxed text-[var(--text-muted)]">
                {t('landing.features.items.bottleneck.description')}
              </p>
            </div>
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs tabular-nums">
                <span className="text-[var(--text-muted)]">Share threshold</span>
                <span className="font-semibold text-[var(--danger)]">54% &gt; 45%</span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
                <div className="h-full w-[54%] rounded-full bg-[var(--danger)]" />
              </div>
            </div>
          </div>

          {/* Card 4: Wide (7 cols) */}
          <div className="flex flex-col justify-between gap-6 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6 md:col-span-7">
            <div className="space-y-2">
              <div className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--bg-elevated)] text-[var(--accent)]">
                <FileText className="h-4 w-4" />
              </div>
              <h3 className="text-base font-bold text-[var(--text-primary)]">
                {t('landing.features.items.export.title')}
              </h3>
              <p className="text-sm leading-relaxed text-[var(--text-muted)]">
                {t('landing.features.items.export.description')}
              </p>
            </div>
            <div className="grid grid-cols-4 gap-2 rounded-lg border border-[var(--border-color)] bg-[var(--bg-canvas)] p-3 text-center text-xs tabular-nums">
              {[
                { label: '1k', cost: '$0' },
                { label: '10k', cost: '$42' },
                { label: '50k', cost: '$310' },
                { label: '100k', cost: '$780' },
              ].map((pt) => (
                <div key={pt.label}>
                  <div className="text-[10px] text-[var(--text-muted)]">
                    {pt.label}
                  </div>
                  <div className="font-bold text-[var(--text-primary)]">
                    {pt.cost}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
