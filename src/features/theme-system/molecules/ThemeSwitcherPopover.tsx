import { useState } from 'react';
import { Palette, RotateCcw, Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  BUILT_IN_THEMES,
  useThemeStore,
} from '@/features/theme-system/store/useThemeStore';
import type { ThemeTokens } from '@/features/theme-system/types/theme';
import { Button } from '@/shared/ui/atoms/Button';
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
  const {
    activeThemeId,
    customTokens,
    setTheme,
    updateCustomToken,
    resetCustomTokens,
  } = useThemeStore();

  return (
    <div className="relative">
      <Button
        variant="secondary"
        size="sm"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={t('topbar.theme')}
      >
        <Palette className="h-3.5 w-3.5 text-[var(--accent)]" />
        <span className="hidden sm:inline">{t('topbar.theme')}</span>
      </Button>

      {open && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setOpen(false)}
          />
          <Card className="absolute right-0 top-full z-50 mt-2 w-72 p-3 shadow-2xl">
            <div className="mb-2.5 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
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
                    className={`flex items-center justify-between rounded-md border px-2.5 py-1.5 text-xs font-medium cursor-pointer transition ${
                      isActive
                        ? 'border-[var(--accent)] bg-[color-mix(in_srgb,var(--accent)_14%,transparent)] text-[var(--text-primary)]'
                        : 'border-[var(--border-color)] bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <span className="flex items-center gap-1.5 truncate">
                      <span
                        className="h-3 w-3 rounded-full border border-white/20 shrink-0"
                        style={{ backgroundColor: preset.tokens.accent }}
                      />
                      <span className="truncate">{t(preset.nameKey)}</span>
                    </span>
                    {isActive && <Check className="h-3 w-3 text-[var(--accent)] shrink-0" />}
                  </button>
                );
              })}
            </div>

            <div className="border-t border-[var(--border-color)] pt-2.5">
              <div className="mb-2 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setTheme('custom')}
                  className={`text-xs font-semibold uppercase tracking-wider cursor-pointer ${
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
        </>
      )}
    </div>
  );
}
