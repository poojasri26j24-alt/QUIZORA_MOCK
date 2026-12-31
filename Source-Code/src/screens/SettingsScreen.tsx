import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SPACING } from '../app/theme';
import { AppCard, PrimaryButton } from '../components';
import { useAppTheme } from '../hooks';
import { useQuizStore } from '../stores';
import { ThemePreference } from '../types';

const THEME_OPTIONS: readonly { label: string; value: ThemePreference }[] = [
  { label: 'System', value: 'system' },
  { label: 'Light', value: 'light' },
  { label: 'Dark', value: 'dark' },
];

export function SettingsScreen() {
  const theme = useAppTheme();
  const { state, setThemePreference, resetProgress } = useQuizStore();

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.background }}
      contentContainerStyle={styles.container}
    >
      <Text style={[styles.title, { color: theme.text }]}>Settings</Text>

      <AppCard style={styles.card}>
        <Text style={[styles.cardTitle, { color: theme.text }]}>Appearance</Text>
        <Text style={[styles.cardSub, { color: theme.textMuted }]}>
          Switch between System, Light, and Dark modes
        </Text>
        <View style={styles.row}>
          {THEME_OPTIONS.map((opt) => (
            <View key={opt.value} style={{ flex: 1 }}>
              <PrimaryButton
                label={opt.label}
                variant={state.themePreference === opt.value ? 'primary' : 'outline'}
                onPress={() => setThemePreference(opt.value)}
              />
            </View>
          ))}
        </View>
      </AppCard>

      <AppCard style={styles.card}>
        <Text style={[styles.cardTitle, { color: theme.text }]}>Local Learning Data</Text>
        <Text style={[styles.cardSub, { color: theme.textMuted }]}>
          Quizzes completed: {state.userStats.totalQuizzesCompleted} • Best streak:{' '}
          {state.userStats.bestStreakDays}d
        </Text>
        <PrimaryButton label="Reset All Progress" variant="secondary" onPress={resetProgress} />
      </AppCard>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: SPACING.md,
    gap: SPACING.md,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
  },
  card: {
    gap: SPACING.sm,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  cardSub: {
    fontSize: 13,
  },
  row: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginTop: SPACING.xs,
  },
});
