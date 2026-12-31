export interface AppThemeColors {
  isDark: boolean;
  background: string;
  surface: string;
  surfaceElevated: string;
  primary: string;
  primarySoft: string;
  secondary: string;
  text: string;
  textMuted: string;
  border: string;
  success: string;
  successSoft: string;
  danger: string;
  dangerSoft: string;
  warning: string;
}

export const LIGHT_THEME: AppThemeColors = {
  isDark: false,
  background: '#F4F6FB',
  surface: '#FFFFFF',
  surfaceElevated: '#EEF2FF',
  primary: '#4F46E5',
  primarySoft: '#E0E7FF',
  secondary: '#0EA5E9',
  text: '#0F172A',
  textMuted: '#64748B',
  border: '#E2E8F0',
  success: '#10B981',
  successSoft: '#D1FAE5',
  danger: '#EF4444',
  dangerSoft: '#FEE2E2',
  warning: '#F59E0B',
};

export const DARK_THEME: AppThemeColors = {
  isDark: true,
  background: '#0B1120',
  surface: '#111827',
  surfaceElevated: '#1E293B',
  primary: '#818CF8',
  primarySoft: '#1E1B4B',
  secondary: '#38BDF8',
  text: '#F8FAFC',
  textMuted: '#94A3B8',
  border: '#1F2937',
  success: '#34D399',
  successSoft: '#064E3B',
  danger: '#F87171',
  dangerSoft: '#7F1D1D',
  warning: '#FBBF24',
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

export const RADIUS = {
  sm: 8,
  md: 14,
  lg: 20,
  pill: 999,
} as const;
