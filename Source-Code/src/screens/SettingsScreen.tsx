import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SPACING, TYPOGRAPHY } from '../app/theme';
import { AppCard, FadeInView, PrimaryButton } from '../components';
import { useAppTheme, useResponsiveLayout } from '../hooks';
import { useQuizStore } from '../stores';
import { ThemePreference } from '../types';

const THEME_OPTIONS: readonly { label: string; value: ThemePreference }[] = [
  { label: 'System', value: 'system' },
  { label: 'Light', value: 'light' },
  { label: 'Dark', value: 'dark' },
];

export function SettingsScreen() {
  const theme = useAppTheme();
  const { contentMaxWidth } = useResponsiveLayout();
  const { state, setThemePreference, replayOnboarding, resetProgress } = useQuizStore();

  return (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={[styles.scrollContent, { alignItems: 'center' }]}
    >
      <View style={[styles.container, { maxWidth: contentMaxWidth, width: '100%' }]}>
        <FadeInView delay={0}>
          <Text style={[TYPOGRAPHY.eyebrow, { color: theme.gold }]}>PREFERENCES</Text>
          <Text style={[TYPOGRAPHY.h1, { color: theme.text }]}>Settings</Text>
        </FadeInView>

        <FadeInView delay={70}>
          <AppCard elevated style={styles.card}>
            <Text style={[TYPOGRAPHY.h2, { color: theme.text }]}>Glass Appearance</Text>
            <Text style={[TYPOGRAPHY.caption, { color: theme.textMuted }]}>
              Switch seamlessly between System, Light, and Dark glass themes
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
        </FadeInView>

        <FadeInView delay={140}>
          <AppCard style={styles.card}>
            <Text style={[TYPOGRAPHY.h2, { color: theme.text }]}>Local Learning Data</Text>
            <Text style={[TYPOGRAPHY.caption, { color: theme.textMuted }]}>
              Quizzes completed: {state.userStats.totalQuizzesCompleted} • Best streak:{' '}
              {state.userStats.bestStreakDays}d
            </Text>
            <PrimaryButton label="Replay Cultural Onboarding" variant="outline" onPress={replayOnboarding} />
            <PrimaryButton label="Reset All Progress" variant="secondary" onPress={resetProgress} />
          </AppCard>
        </FadeInView>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    padding: SPACING.md,
    paddingBottom: 110,
  },
  container: {
    gap: SPACING.md,
  },
  card: {
    gap: SPACING.sm,
  },
  row: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginTop: SPACING.xs,
  },
});
