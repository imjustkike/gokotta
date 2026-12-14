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
      bgCanvas: '#fafafa',
      bgSurface: '#ffffff',
      bgElevated: '#f4f4f5',
      textPrimary: '#09090b',
      textMuted: '#52525b',
      border: '#e4e4e7',
      accent: '#d97706',
      accentForeground: '#ffffff',
      danger: '#dc2626',
      warning: '#d97706',
      success: '#059669',
    },
  },
  {
    id: 'dark',
    nameKey: 'theme.presets.dark',
    isDark: true,
    tokens: {
      bgCanvas: '#09090b',
      bgSurface: '#111114',
      bgElevated: '#18181c',
      textPrimary: '#fafafa',
      textMuted: '#a1a1aa',
      border: '#27272a',
      accent: '#f59e0b',
      accentForeground: '#09090b',
      danger: '#ef4444',
      warning: '#f59e0b',
      success: '#10b981',
    },
  },
  {
    id: 'nord',
    nameKey: 'theme.presets.nord',
    isDark: true,
    tokens: {
      bgCanvas: '#1e222a',
      bgSurface: '#252a34',
      bgElevated: '#2e3440',
      textPrimary: '#eceff4',
      textMuted: '#9aa5b5',
      border: '#3b4252',
      accent: '#88c0d0',
      accentForeground: '#1e222a',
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
      bgCanvas: '#050e0c',
      bgSurface: '#091714',
      bgElevated: '#0f231e',
      textPrimary: '#ecfdf5',
      textMuted: '#6ee7b7',
      border: '#18362e',
      accent: '#10b981',
      accentForeground: '#050e0c',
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
