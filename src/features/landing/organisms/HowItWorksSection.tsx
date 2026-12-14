import { useTranslation } from 'react-i18next';

export function HowItWorksSection() {
  const { t } = useTranslation();

  const steps = [
    {
      num: '01',
      title: t('landing.howItWorks.steps.one.title'),
      description: t('landing.howItWorks.steps.one.description'),
    },
    {
      num: '02',
      title: t('landing.howItWorks.steps.two.title'),
      description: t('landing.howItWorks.steps.two.description'),
    },
    {
      num: '03',
      title: t('landing.howItWorks.steps.three.title'),
      description: t('landing.howItWorks.steps.three.description'),
    },
  ];

  return (
    <section
      id="how-it-works"
      className="border-t border-[var(--border-color)] py-20 md:py-24"
    >
      <div className="mx-auto max-w-5xl px-6">
        <div className="mb-12 max-w-2xl space-y-2.5">
          <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--accent)]">
            {t('landing.howItWorks.eyebrow')}
          </span>
          <h2 className="text-2xl font-bold tracking-[-0.025em] text-[var(--text-primary)] sm:text-3xl">
            {t('landing.howItWorks.title')}
          </h2>
        </div>

        {/* Hairline Editorial Columns (breaks box-on-box monotony) */}
        <div className="grid grid-cols-1 divide-y divide-[var(--border-color)] border-y border-[var(--border-color)] md:grid-cols-3 md:divide-x md:divide-y-0">
          {steps.map((step) => (
            <div key={step.num} className="py-7 md:px-7 first:md:pl-0 last:md:pr-0 space-y-3">
              <span className="text-xs font-bold tabular-nums text-[var(--accent)]">
                {step.num}
              </span>
              <h3 className="text-base font-bold text-[var(--text-primary)]">
                {step.title}
              </h3>
              <p className="text-sm leading-relaxed text-[var(--text-muted)]">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
