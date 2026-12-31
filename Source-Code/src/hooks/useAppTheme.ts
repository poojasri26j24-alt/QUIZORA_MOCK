import { useColorScheme } from 'react-native';
import { AppThemeColors, DARK_THEME, LIGHT_THEME } from '../theme/theme';
import { useQuizStore } from '../stores';

export function useAppTheme(): AppThemeColors {
  const systemScheme = useColorScheme();
  const { state } = useQuizStore();

  if (state.themePreference === 'light') return LIGHT_THEME;
  if (state.themePreference === 'dark') return DARK_THEME;
  return systemScheme === 'dark' ? DARK_THEME : LIGHT_THEME;
}
