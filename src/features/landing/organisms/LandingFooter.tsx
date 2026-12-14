import { ArrowUpRight, Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { ARCHITECTURE_PRESETS } from '@/features/cost-simulation/data/presets';
import { LanguageSwitcher } from '@/features/i18n/molecules/LanguageSwitcher';
import { ThemeSwitcherPopover } from '@/features/theme-system/molecules/ThemeSwitcherPopover';
import { GokottaLogo, GokottaMark } from '@/shared/ui/atoms/GokottaLogo';
import { MagneticButton } from '@/shared/ui/atoms/MagneticButton';

interface LandingFooterProps {
  onOpenSandbox: () => void;
  onSelectPreset: (presetId: string) => void;
}

export function LandingFooter({
  onOpenSandbox,
  onSelectPreset,
}: LandingFooterProps) {
  const { t } = useTranslation();

  return (
    <footer className="relative md:sticky md:bottom-0 md:z-0 overflow-hidden border-t border-[var(--border-color)] bg-[var(--bg-surface)] pt-6 pb-0">
      {/* Subtle Dawn Horizon Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 -translate-x-1/2 h-48 w-[820px] rounded-full opacity-40 blur-3xl"
        style={{
          background:
            'radial-gradient(circle, color-mix(in oklab, var(--accent) 18%, transparent) 0%, transparent 70%)',
        }}
      />

      <div className="relative mx-auto max-w-5xl px-6">
        {/* Closing Stage CTA Card */}
        <div className="relative overflow-hidden rounded-xl border border-[color-mix(in_oklab,var(--accent)_28%,var(--border-color))] bg-[var(--bg-canvas)] p-5 md:p-7 shadow-2xl">
          <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
            <div className="max-w-xl space-y-3">
              <div className="inline-flex items-center gap-2 rounded-md border border-[var(--border-color)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-muted)]">
                <Sparkles className="h-3 w-3 text-[var(--accent)]" />
                <span>{t('landing.footer.status')}</span>
              </div>
              <h2 className="text-2xl font-bold tracking-[-0.03em] text-[var(--text-primary)] sm:text-4xl leading-tight">
                {t('landing.footer.ctaTitle')}
              </h2>
              <p className="text-sm leading-relaxed text-[var(--text-muted)] sm:text-base">
                {t('landing.footer.ctaSubtitle')}
              </p>
            </div>

            <div className="flex w-full md:w-auto flex-col items-stretch md:items-end gap-3 shrink-0">
              <MagneticButton size="lg" onClick={onOpenSandbox}>
                <span>{t('landing.footer.ctaButton')}</span>
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </MagneticButton>

              {/* Quick Preset Launch Buttons */}
              <div className="flex flex-wrap items-center justify-start md:justify-end gap-1.5">
                {ARCHITECTURE_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => onSelectPreset(preset.id)}
                    className="h-8 rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-2.5 text-[11px] font-medium text-[var(--text-primary)]/85 hover:border-[var(--accent)] hover:text-[var(--text-primary)] cursor-pointer transition-colors"
                  >
                    {t(preset.nameKey)}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Multi-Column Architectural Directory */}
        <div className="grid grid-cols-1 gap-8 border-b border-[var(--border-color)] py-6 md:grid-cols-12">
          {/* Brand & Swedish Etymology */}
          <div className="space-y-4 md:col-span-5">
            <GokottaLogo size="lg" />
            <p className="max-w-sm text-sm italic leading-relaxed text-[var(--text-muted)]">
              {t('landing.footer.etymology')}
            </p>
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <ThemeSwitcherPopover />
              <LanguageSwitcher />
            </div>
          </div>

          {/* 3 Link Columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
            <div className="space-y-3">
              <h3 className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--text-primary)]">
                {t('landing.footer.cols.product')}
              </h3>
              <ul className="space-y-2 text-xs text-[var(--text-muted)]">
                <li>
                  <button
                    type="button"
                    onClick={onOpenSandbox}
                    className="hover:text-[var(--text-primary)] cursor-pointer transition"
                  >
                    {t('landing.footer.links.sandbox')}
                  </button>
                </li>
                <li>
                  <a
                    href="#impact"
                    className="hover:text-[var(--text-primary)] transition"
                  >
                    {t('landing.footer.links.impact')}
                  </a>
                </li>
                <li>
                  <a
                    href="#features"
                    className="hover:text-[var(--text-primary)] transition"
                  >
                    {t('landing.footer.links.features')}
                  </a>
                </li>
                <li>
                  <a
                    href="#how-it-works"
                    className="hover:text-[var(--text-primary)] transition"
                  >
                    {t('landing.footer.links.howItWorks')}
                  </a>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <h3 className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--text-primary)]">
                {t('landing.footer.cols.presets')}
              </h3>
              <ul className="space-y-2 text-xs text-[var(--text-muted)]">
                {ARCHITECTURE_PRESETS.map((preset) => (
                  <li key={preset.id}>
                    <button
                      type="button"
                      onClick={() => onSelectPreset(preset.id)}
                      className="text-left hover:text-[var(--text-primary)] cursor-pointer transition"
                    >
                      {t(preset.nameKey)}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3">
              <h3 className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--text-primary)]">
                {t('landing.footer.cols.engine')}
              </h3>
              <ul className="space-y-2 text-xs text-[var(--text-muted)]">
                <li>{t('landing.footer.links.pricingSync')}</li>
                <li>{t('landing.footer.links.bottleneckRule')}</li>
                <li>{t('landing.footer.links.markdownExport')}</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Copyright & Live Status */}
        <div className="flex flex-col items-start justify-between gap-3 py-4 text-xs text-[var(--text-muted)] sm:flex-row sm:items-center">
          <span>{t('landing.footer.copyright')}</span>
          <span className="inline-flex items-center gap-2 font-medium text-[var(--text-primary)]">
            <span className="h-2 w-2 rounded-full bg-[var(--success)]" />
            {t('landing.footer.status')}
          </span>
        </div>
      </div>

      {/* Signature Oversized Swedish Typographic Watermark */}
      <div
        data-footer-watermark
        aria-hidden="true"
        className="pointer-events-none mx-auto flex max-w-6xl items-center justify-center gap-2 sm:gap-4 overflow-hidden px-4 pt-1 select-none"
        style={{
          maskImage:
            'linear-gradient(to bottom, rgba(0,0,0,0.34) 0%, rgba(0,0,0,0.08) 72%, transparent 100%)',
          WebkitMaskImage:
            'linear-gradient(to bottom, rgba(0,0,0,0.34) 0%, rgba(0,0,0,0.08) 72%, transparent 100%)',
        }}
      >
        <GokottaMark className="h-[clamp(2.2rem,8.5vw,6.8rem)] w-[clamp(2.2rem,8.5vw,6.8rem)] shrink-0 opacity-85" />
        <span
          className="font-bold tracking-[-0.055em] leading-[0.82] text-[var(--text-primary)]"
          style={{
            fontFamily: '"Bricolage Grotesque", var(--font-display)',
            fontSize: 'clamp(2.8rem, 11.5vw, 9rem)',
          }}
        >
          gökotta
        </span>
      </div>
    </footer>
  );
}
