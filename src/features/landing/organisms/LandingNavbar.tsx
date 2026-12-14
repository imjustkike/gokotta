import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ArrowUpRight, ChevronRight, Menu, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { LanguageSwitcher } from '@/features/i18n/molecules/LanguageSwitcher';
import { ThemeSwitcherPopover } from '@/features/theme-system/molecules/ThemeSwitcherPopover';
import { GokottaLogo } from '@/shared/ui/atoms/GokottaLogo';
import { MagneticButton } from '@/shared/ui/atoms/MagneticButton';

interface LandingNavbarProps {
  onOpenSandbox: () => void;
}

export function LandingNavbar({ onOpenSandbox }: LandingNavbarProps) {
  const { t } = useTranslation();
  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const hoverPillRef = useRef<HTMLSpanElement>(null);
  const drawerPanelRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [drawerOpen]);

  useLayoutEffect(() => {
    if (!drawerOpen || !drawerPanelRef.current) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.from('[data-drawer-item]', {
        x: 16,
        opacity: 0,
        duration: 0.22,
        stagger: 0.035,
        delay: 0.04,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      });
    }, drawerPanelRef.current);

    return () => ctx.revert();
  }, [drawerOpen]);

  const moveHoverPill = (target: HTMLElement) => {
    if (!hoverPillRef.current || !navRef.current) return;
    const navRect = navRef.current.getBoundingClientRect();
    const itemRect = target.getBoundingClientRect();
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    gsap.to(hoverPillRef.current, {
      x: itemRect.left - navRect.left - 4,
      width: itemRect.width,
      opacity: 1,
      duration: prefersReduced ? 0 : 0.2,
      ease: 'power3.out',
    });
  };

  const hideHoverPill = () => {
    if (!hoverPillRef.current) return;
    gsap.to(hoverPillRef.current, {
      opacity: 0,
      duration: 0.15,
      ease: 'power2.out',
    });
  };

  const navItems = [
    { href: '#impact', label: t('landing.footer.links.impact') },
    { href: '#features', label: t('landing.nav.features') },
    { href: '#how-it-works', label: t('landing.nav.howItWorks') },
    { href: '#presets', label: t('landing.nav.presets') },
  ];

  return (
    <>
      <header
        className={`sticky top-0 z-40 w-full border-b transition-colors duration-200 ${
          scrolled
            ? 'border-[var(--border-color)] bg-[color-mix(in_oklab,var(--bg-canvas)_88%,transparent)] backdrop-blur-xl shadow-sm'
            : 'border-[color-mix(in_oklab,var(--border-color)_60%,transparent)] bg-[color-mix(in_oklab,var(--bg-canvas)_78%,transparent)] backdrop-blur-md'
        }`}
      >
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
          <a href="#top" className="no-underline shrink-0">
            <GokottaLogo size="sm" />
          </a>

          {/* Centered Navigation Track — exact h-8 & rounded-lg */}
          <nav
            ref={navRef}
            aria-label="Primary"
            onMouseLeave={hideHoverPill}
            className="relative hidden lg:flex h-8 items-center gap-0.5 rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] p-1"
          >
            <span
              ref={hoverPillRef}
              aria-hidden="true"
              className="pointer-events-none absolute left-1 top-1 bottom-1 rounded-md bg-[var(--bg-elevated)] opacity-0"
            />
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onMouseEnter={(e) => moveHoverPill(e.currentTarget)}
                className="relative z-10 inline-flex h-6 items-center rounded-md px-2.5 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors whitespace-nowrap"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Right Controls — all uniform h-8 & rounded-lg */}
          <div className="flex items-center gap-2">
            <div className="hidden sm:flex items-center gap-2">
              <ThemeSwitcherPopover />
              <LanguageSwitcher />
            </div>

            <MagneticButton size="sm" onClick={onOpenSandbox}>
              <span>{t('landing.nav.openSandbox')}</span>
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </MagneticButton>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label={t('landing.nav.menu')}
              aria-expanded={drawerOpen}
              className="inline-flex lg:hidden h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent)] cursor-pointer transition-colors"
            >
              <Menu className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Slide-Over Mobile / Tablet Drawer */}
      <div
        aria-hidden={!drawerOpen}
        className={`fixed inset-0 z-50 lg:hidden transition-opacity duration-200 ${
          drawerOpen
            ? 'pointer-events-auto opacity-100'
            : 'pointer-events-none opacity-0'
        }`}
      >
        <div
          onClick={() => setDrawerOpen(false)}
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        />

        <aside
          ref={drawerPanelRef}
          role="dialog"
          aria-modal="true"
          aria-label={t('landing.nav.menu')}
          className={`absolute right-0 top-0 flex h-full w-[82vw] max-w-xs flex-col justify-between border-l border-[var(--border-color)] bg-[var(--bg-surface)] p-5 shadow-2xl transition-transform duration-200 ease-out ${
            drawerOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-4">
              <GokottaLogo size="sm" />
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label={t('canvas.inspector.close')}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-color)] bg-[var(--bg-elevated)] text-[var(--text-primary)] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <nav className="flex flex-col gap-1.5">
              {navItems.map((item) => (
                <a
                  key={item.href}
                  data-drawer-item
                  href={item.href}
                  onClick={() => setDrawerOpen(false)}
                  className="flex items-center justify-between rounded-lg border border-transparent px-3 py-2.5 text-sm font-medium text-[var(--text-primary)] hover:border-[var(--border-color)] hover:bg-[var(--bg-elevated)] transition-colors"
                >
                  <span>{item.label}</span>
                  <ChevronRight className="h-4 w-4 text-[var(--text-muted)]" />
                </a>
              ))}
            </nav>

            <div
              data-drawer-item
              className="space-y-3 border-t border-[var(--border-color)] pt-4"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[var(--text-muted)]">
                  {t('topbar.theme')}
                </span>
                <ThemeSwitcherPopover />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[var(--text-muted)]">
                  {t('topbar.language')}
                </span>
                <LanguageSwitcher />
              </div>
            </div>
          </div>

          <div
            data-drawer-item
            className="border-t border-[var(--border-color)] pt-4"
          >
            <MagneticButton
              className="w-full"
              onClick={() => {
                setDrawerOpen(false);
                onOpenSandbox();
              }}
            >
              <span>{t('landing.nav.openSandbox')}</span>
              <ArrowUpRight className="h-4 w-4" />
            </MagneticButton>
          </div>
        </aside>
      </div>
    </>
  );
}
