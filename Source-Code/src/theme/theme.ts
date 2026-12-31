import { Platform, ViewStyle } from 'react-native';

export interface AppThemeColors {
  isDark: boolean;
  background: string;
  surface: string;
  surfaceElevated: string;
  glassSurface: string;
  glassHover: string;
  glassBorder: string;
  glassHighlight: string;
  orbPrimary: string;
  orbSecondary: string;
  orbAccent: string;
  primary: string;
  primarySoft: string;
  secondary: string;
  gold: string;
  goldSoft: string;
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
  background: '#F4F3FA',
  surface: 'rgba(255, 255, 255, 0.78)',
  surfaceElevated: 'rgba(255, 255, 255, 0.90)',
  glassSurface: 'rgba(255, 255, 255, 0.68)',
  glassHover: 'rgba(255, 255, 255, 0.88)',
  glassBorder: 'rgba(255, 255, 255, 0.85)',
  glassHighlight: 'rgba(99, 102, 241, 0.22)',
  orbPrimary: 'rgba(99, 102, 241, 0.22)',
  orbSecondary: 'rgba(245, 158, 11, 0.18)',
  orbAccent: 'rgba(16, 185, 129, 0.16)',
  primary: '#4338CA',
  primarySoft: 'rgba(67, 56, 202, 0.12)',
  secondary: '#0284C7',
  gold: '#D97706',
  goldSoft: 'rgba(217, 119, 6, 0.14)',
  text: '#0F172A',
  textMuted: '#475569',
  border: 'rgba(148, 163, 184, 0.28)',
  success: '#059669',
  successSoft: 'rgba(16, 185, 129, 0.16)',
  danger: '#E11D48',
  dangerSoft: 'rgba(225, 29, 72, 0.14)',
  warning: '#D97706',
};

export const DARK_THEME: AppThemeColors = {
  isDark: true,
  background: '#060916',
  surface: 'rgba(17, 24, 39, 0.72)',
  surfaceElevated: 'rgba(30, 41, 59, 0.84)',
  glassSurface: 'rgba(20, 28, 48, 0.62)',
  glassHover: 'rgba(32, 43, 72, 0.80)',
  glassBorder: 'rgba(255, 255, 255, 0.14)',
  glassHighlight: 'rgba(129, 140, 248, 0.45)',
  orbPrimary: 'rgba(99, 102, 241, 0.28)',
  orbSecondary: 'rgba(245, 158, 11, 0.18)',
  orbAccent: 'rgba(236, 72, 153, 0.18)',
  primary: '#818CF8',
  primarySoft: 'rgba(129, 140, 248, 0.18)',
  secondary: '#38BDF8',
  gold: '#FBBF24',
  goldSoft: 'rgba(251, 191, 36, 0.16)',
  text: '#F8FAFC',
  textMuted: '#94A3B8',
  border: 'rgba(255, 255, 255, 0.12)',
  success: '#34D399',
  successSoft: 'rgba(52, 211, 153, 0.18)',
  danger: '#FB7185',
  dangerSoft: 'rgba(251, 113, 133, 0.18)',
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
  sm: 10,
  md: 16,
  lg: 24,
  pill: 999,
} as const;

export const TYPOGRAPHY = {
  display: {
    fontSize: 30,
    fontWeight: '900' as const,
    letterSpacing: -0.5,
  },
  h1: {
    fontSize: 24,
    fontWeight: '800' as const,
    letterSpacing: -0.3,
  },
  h2: {
    fontSize: 18,
    fontWeight: '700' as const,
    letterSpacing: -0.1,
  },
  body: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '500' as const,
  },
  caption: {
    fontSize: 12,
    lineHeight: 17,
    fontWeight: '600' as const,
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: '800' as const,
    letterSpacing: 1.1,
    textTransform: 'uppercase' as const,
  },
};

export function getWebGlassStyle(blurPx: number = 18): ViewStyle {
  if (Platform.OS !== 'web') return {};
  return {
    backdropFilter: `blur(${blurPx}px)`,
    WebkitBackdropFilter: `blur(${blurPx}px)`,
  } as ViewStyle;
}

export function getGlassShadow(isDark: boolean): ViewStyle {
  return Platform.select({
    ios: {
      shadowColor: isDark ? '#000000' : '#312E81',
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: isDark ? 0.45 : 0.12,
      shadowRadius: 20,
    },
    android: {
      elevation: isDark ? 6 : 4,
    },
    default: {
      shadowColor: isDark ? '#000000' : '#312E81',
      shadowOffset: { width: 0, height: 12 },
      shadowOpacity: isDark ? 0.45 : 0.1,
      shadowRadius: 24,
    },
  }) as ViewStyle;
}
