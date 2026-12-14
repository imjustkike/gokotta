import { ArrowRight, Check, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/shared/ui/atoms/Badge';
import { Button } from '@/shared/ui/atoms/Button';
import { TextHighlighter } from '@/shared/ui/atoms/TextHighlighter';

interface WhyItMattersSectionProps {
  onOpenSandbox: () => void;
}

export function WhyItMattersSection({
  onOpenSandbox,
}: WhyItMattersSectionProps) {
  const { t } = useTranslation();

  const withoutList = [
    {
      title: t('landing.impact.withoutItems.oneTitle'),
      desc: t('landing.impact.withoutItems.oneDesc'),
    },
    {
      title: t('landing.impact.withoutItems.twoTitle'),
      desc: t('landing.impact.withoutItems.twoDesc'),
    },
    {
      title: t('landing.impact.withoutItems.threeTitle'),
      desc: t('landing.impact.withoutItems.threeDesc'),
    },
  ];

  const withList = [
    {
      title: t('landing.impact.withItems.oneTitle'),
      desc: t('landing.impact.withItems.oneDesc'),
    },
    {
      title: t('landing.impact.withItems.twoTitle'),
      desc: t('landing.impact.withItems.twoDesc'),
    },
    {
      title: t('landing.impact.withItems.threeTitle'),
      desc: t('landing.impact.withItems.threeDesc'),
    },
  ];

  return (
    <section
      id="impact"
      className="border-t border-[var(--border-color)] py-20 md:py-24"
    >
      <div className="mx-auto max-w-5xl px-6">
        <div className="mb-12 max-w-2xl space-y-2.5">
          <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--accent)]">
            {t('landing.impact.eyebrow')}
          </span>
          <h2 className="text-2xl font-bold tracking-[-0.025em] text-[var(--text-primary)] sm:text-3xl">
            {t('landing.impact.title')}
          </h2>
          <p className="text-sm leading-relaxed text-[var(--text-muted)] sm:text-base">
            {t('landing.impact.subtitle')}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {/* Without Gökotta */}
          <div className="rounded-xl border border-[color-mix(in_oklab,var(--danger)_30%,var(--border-color))] bg-[var(--bg-surface)] p-6 space-y-5">
            <div className="flex items-center justify-between gap-2 border-b border-[var(--border-color)] pb-4">
              <h3 className="text-base font-bold text-[var(--text-primary)]">
                {t('landing.impact.withoutTitle')}
              </h3>
              <Badge variant="danger">{t('landing.impact.withoutBadge')}</Badge>
            </div>

            <ul className="space-y-4">
              {withoutList.map((item) => (
                <li key={item.title} className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[color-mix(in_oklab,var(--danger)_16%,transparent)] text-[var(--danger)]">
                    <X className="h-3 w-3" />
                  </span>
                  <div className="space-y-1">
                    <div className="text-sm font-semibold text-[var(--text-primary)]">
                      {item.title}
                    </div>
                    <p className="text-xs leading-relaxed text-[var(--text-muted)]">
                      {item.desc}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* With Gökotta */}
          <div className="rounded-xl border border-[color-mix(in_oklab,var(--success)_40%,var(--border-color))] bg-[var(--bg-surface)] p-6 space-y-5">
            <div className="flex items-center justify-between gap-2 border-b border-[var(--border-color)] pb-4">
              <h3 className="text-base font-bold text-[var(--text-primary)]">
                {t('landing.impact.withTitle')}
              </h3>
              <Badge variant="success">{t('landing.impact.withBadge')}</Badge>
            </div>

            <ul className="space-y-4">
              {withList.map((item) => (
                <li key={item.title} className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[color-mix(in_oklab,var(--success)_18%,transparent)] text-[var(--success)]">
                    <Check className="h-3 w-3" />
                  </span>
                  <div className="space-y-1">
                    <div className="text-sm font-semibold text-[var(--text-primary)]">
                      {item.title}
                    </div>
                    <p className="text-xs leading-relaxed text-[var(--text-muted)]">
                      {item.desc}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Concrete ROI Bar */}
        <div className="mt-5 flex flex-col items-start justify-between gap-4 rounded-xl border border-[var(--border-color)] bg-[var(--bg-elevated)] px-5 py-4 sm:flex-row sm:items-center">
          <p className="text-xs font-medium text-[var(--text-primary)] sm:text-sm">
            <TextHighlighter tone="accent">
              {t('landing.impact.callout')}
            </TextHighlighter>
          </p>
          <Button
            variant="primary"
            size="sm"
            onClick={onOpenSandbox}
            className="shrink-0"
          >
            {t('landing.impact.calloutCta')}
            <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
    </section>
  );
}
