import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Check, Palette, RotateCcw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  BUILT_IN_THEMES,
  useThemeStore,
} from '@/features/theme-system/store/useThemeStore';
import type { ThemeTokens } from '@/features/theme-system/types/theme';
import { Card } from '@/shared/ui/atoms/Card';

const EDITABLE_TOKENS: Array<{ key: keyof ThemeTokens; labelKey: string }> = [
  { key: 'bgCanvas', labelKey: 'theme.tokens.bgCanvas' },
  { key: 'bgSurface', labelKey: 'theme.tokens.bgSurface' },
  { key: 'bgElevated', labelKey: 'theme.tokens.bgElevated' },
  { key: 'textPrimary', labelKey: 'theme.tokens.textPrimary' },
  { key: 'textMuted', labelKey: 'theme.tokens.textMuted' },
  { key: 'border', labelKey: 'theme.tokens.border' },
  { key: 'accent', labelKey: 'theme.tokens.accent' },
  { key: 'danger', labelKey: 'theme.tokens.danger' },
  { key: 'warning', labelKey: 'theme.tokens.warning' },
];

export function ThemeSwitcherPopover() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  const {
    activeThemeId,
    customTokens,
    setTheme,
    updateCustomToken,
    resetCustomTokens,
  } = useThemeStore();

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  useLayoutEffect(() => {
    if (!open || !popoverRef.current) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    gsap.fromTo(
      popoverRef.current,
      { opacity: 0, y: -4, scale: 0.985 },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.16,
        ease: 'power2.out',
        transformOrigin: 'top right',
        clearProps: 'transform,opacity',
      }
    );
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={t('topbar.theme')}
        aria-expanded={open}
        className={`inline-flex h-8 items-center gap-1.5 rounded-lg border bg-[var(--bg-surface)] px-2.5 text-xs font-medium text-[var(--text-primary)] cursor-pointer transition-colors ${
          open
            ? 'border-[var(--accent)]'
            : 'border-[var(--border-color)] hover:border-[color-mix(in_oklab,var(--text-muted)_45%,var(--border-color))]'
        }`}
      >
        <Palette className="h-3.5 w-3.5 text-[var(--accent)]" />
        <span className="hidden sm:inline">{t('topbar.theme')}</span>
      </button>

      {open && (
        <div
          ref={popoverRef}
          className="absolute right-0 top-full z-50 mt-1.5 w-72 max-w-[calc(100vw-2rem)]"
        >
          <Card className="p-3 shadow-2xl">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                {t('theme.builtIn')}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-1.5 mb-3">
              {BUILT_IN_THEMES.map((preset) => {
                const isActive = activeThemeId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setTheme(preset.id)}
                    className={`flex h-8 items-center justify-between rounded-lg border px-2.5 text-xs font-medium cursor-pointer transition-colors duration-150 ${
                      isActive
                        ? 'border-[var(--accent)] bg-[color-mix(in_oklab,var(--accent)_14%,var(--bg-elevated))] text-[var(--text-primary)]'
                        : 'border-[var(--border-color)] bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <span className="flex items-center gap-1.5 truncate">
                      <span
                        className="h-2.5 w-2.5 rounded-full border border-white/20 shrink-0"
                        style={{ backgroundColor: preset.tokens.accent }}
                      />
                      <span className="truncate">{t(preset.nameKey)}</span>
                    </span>
                    {isActive && (
                      <Check className="h-3 w-3 text-[var(--accent)] shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="border-t border-[var(--border-color)] pt-2.5">
              <div className="mb-2 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setTheme('custom')}
                  className={`text-[11px] font-semibold uppercase tracking-wider cursor-pointer ${
                    activeThemeId === 'custom'
                      ? 'text-[var(--accent)]'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {t('theme.custom')} {activeThemeId === 'custom' ? '•' : ''}
                </button>
                <button
                  type="button"
                  onClick={resetCustomTokens}
                  className="inline-flex items-center gap-1 text-[11px] text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" />
                  {t('theme.resetCustom')}
                </button>
              </div>

              <div className="grid grid-cols-1 gap-1.5 max-h-52 overflow-y-auto pr-1">
                {EDITABLE_TOKENS.map(({ key, labelKey }) => (
                  <label
                    key={key}
                    className="flex items-center justify-between gap-2 text-xs text-[var(--text-muted)]"
                  >
                    <span className="truncate">{t(labelKey)}</span>
                    <input
                      type="color"
                      value={customTokens[key]}
                      onChange={(e) => updateCustomToken(key, e.target.value)}
                      className="h-5 w-8 cursor-pointer rounded border border-[var(--border-color)] bg-transparent p-0"
                    />
                  </label>
                ))}
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
