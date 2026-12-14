import { create } from 'zustand';
import type {
  BuiltInThemeId,
  ThemeId,
  ThemePreset,
  ThemeTokens,
} from '@/features/theme-system/types/theme';

export const BUILT_IN_THEMES: ThemePreset[] = [
  {
    id: 'light',
    nameKey: 'theme.presets.light',
    isDark: false,
    tokens: {
      bgCanvas: '#f4f6f9',
      bgSurface: '#ffffff',
      bgElevated: '#f8fafc',
      textPrimary: '#0f172a',
      textMuted: '#64748b',
      border: '#e2e8f0',
      accent: '#2563eb',
      accentForeground: '#ffffff',
      danger: '#dc2626',
      warning: '#d97706',
      success: '#16a34a',
    },
  },
  {
    id: 'dark',
    nameKey: 'theme.presets.dark',
    isDark: true,
    tokens: {
      bgCanvas: '#090d16',
      bgSurface: '#111827',
      bgElevated: '#1e293b',
      textPrimary: '#f8fafc',
      textMuted: '#94a3b8',
      border: '#1f2937',
      accent: '#3b82f6',
      accentForeground: '#ffffff',
      danger: '#ef4444',
      warning: '#f59e0b',
      success: '#22c55e',
    },
  },
  {
    id: 'nord',
    nameKey: 'theme.presets.nord',
    isDark: true,
    tokens: {
      bgCanvas: '#242933',
      bgSurface: '#2e3440',
      bgElevated: '#3b4252',
      textPrimary: '#eceff4',
      textMuted: '#a5b1c2',
      border: '#434c5e',
      accent: '#88c0d0',
      accentForeground: '#2e3440',
      danger: '#bf616a',
      warning: '#ebcb8b',
      success: '#a3be8c',
    },
  },
  {
    id: 'emerald',
    nameKey: 'theme.presets.emerald',
    isDark: true,
    tokens: {
      bgCanvas: '#051410',
      bgSurface: '#0a1f1a',
      bgElevated: '#112e26',
      textPrimary: '#ecfdf5',
      textMuted: '#6ee7b7',
      border: '#164236',
      accent: '#10b981',
      accentForeground: '#042f2e',
      danger: '#f43f5e',
      warning: '#fbbf24',
      success: '#34d399',
    },
  },
];

const THEME_ID_KEY = 'gokotta-theme-id';
const CUSTOM_THEME_KEY = 'gokotta-custom-theme';

const DEFAULT_CUSTOM_TOKENS: ThemeTokens = {
  ...BUILT_IN_THEMES[1].tokens,
  accent: '#8b5cf6',
};

function loadSavedThemeId(): ThemeId {
  if (typeof window === 'undefined') return 'dark';
  const saved = window.localStorage.getItem(THEME_ID_KEY);
  if (
    saved === 'light' ||
    saved === 'dark' ||
    saved === 'nord' ||
    saved === 'emerald' ||
    saved === 'custom'
  ) {
    return saved;
  }
  return 'dark';
}

function loadSavedCustomTokens(): ThemeTokens {
  if (typeof window === 'undefined') return DEFAULT_CUSTOM_TOKENS;
  try {
    const raw = window.localStorage.getItem(CUSTOM_THEME_KEY);
    if (!raw) return DEFAULT_CUSTOM_TOKENS;
    return { ...DEFAULT_CUSTOM_TOKENS, ...(JSON.parse(raw) as Partial<ThemeTokens>) };
  } catch {
    return DEFAULT_CUSTOM_TOKENS;
  }
}

export function applyThemeTokensToDom(tokens: ThemeTokens, isDark: boolean) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.style.setProperty('--bg-canvas', tokens.bgCanvas);
  root.style.setProperty('--bg-surface', tokens.bgSurface);
  root.style.setProperty('--bg-elevated', tokens.bgElevated);
  root.style.setProperty('--text-primary', tokens.textPrimary);
  root.style.setProperty('--text-muted', tokens.textMuted);
  root.style.setProperty('--border-color', tokens.border);
  root.style.setProperty('--accent', tokens.accent);
  root.style.setProperty('--accent-foreground', tokens.accentForeground);
  root.style.setProperty('--danger', tokens.danger);
  root.style.setProperty('--warning', tokens.warning);
  root.style.setProperty('--success', tokens.success);
  root.style.colorScheme = isDark ? 'dark' : 'light';
}

function resolveTokens(themeId: ThemeId, customTokens: ThemeTokens): { tokens: ThemeTokens; isDark: boolean } {
  if (themeId === 'custom') {
    return { tokens: customTokens, isDark: true };
  }
  const preset = BUILT_IN_THEMES.find((t) => t.id === themeId) ?? BUILT_IN_THEMES[1];
  return { tokens: preset.tokens, isDark: preset.isDark };
}

interface ThemeState {
  activeThemeId: ThemeId;
  customTokens: ThemeTokens;
  setTheme: (id: ThemeId) => void;
  updateCustomToken: (key: keyof ThemeTokens, value: string) => void;
  resetCustomTokens: () => void;
  initTheme: () => void;
}

export const useThemeStore = create<ThemeState>((set, get) => ({
  activeThemeId: loadSavedThemeId(),
  customTokens: loadSavedCustomTokens(),

  setTheme: (id: ThemeId) => {
    const { customTokens } = get();
    const { tokens, isDark } = resolveTokens(id, customTokens);
    applyThemeTokensToDom(tokens, isDark);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(THEME_ID_KEY, id);
    }
    set({ activeThemeId: id });
  },

  updateCustomToken: (key, value) => {
    const nextCustom = { ...get().customTokens, [key]: value };
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(CUSTOM_THEME_KEY, JSON.stringify(nextCustom));
      window.localStorage.setItem(THEME_ID_KEY, 'custom');
    }
    applyThemeTokensToDom(nextCustom, true);
    set({ customTokens: nextCustom, activeThemeId: 'custom' });
  },

  resetCustomTokens: () => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(
        CUSTOM_THEME_KEY,
        JSON.stringify(DEFAULT_CUSTOM_TOKENS)
      );
    }
    if (get().activeThemeId === 'custom') {
      applyThemeTokensToDom(DEFAULT_CUSTOM_TOKENS, true);
    }
    set({ customTokens: DEFAULT_CUSTOM_TOKENS });
  },

  initTheme: () => {
    const { activeThemeId, customTokens } = get();
    const { tokens, isDark } = resolveTokens(activeThemeId, customTokens);
    applyThemeTokensToDom(tokens, isDark);
  },
}));

export type { BuiltInThemeId };
