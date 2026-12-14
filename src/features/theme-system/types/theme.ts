export interface ThemeTokens {
  bgCanvas: string;
  bgSurface: string;
  bgElevated: string;
  textPrimary: string;
  textMuted: string;
  border: string;
  accent: string;
  accentForeground: string;
  danger: string;
  warning: string;
  success: string;
}

export type BuiltInThemeId = 'light' | 'dark' | 'nord' | 'emerald';
export type ThemeId = BuiltInThemeId | 'custom';

export interface ThemePreset {
  id: BuiltInThemeId;
  nameKey: string;
  isDark: boolean;
  tokens: ThemeTokens;
}
