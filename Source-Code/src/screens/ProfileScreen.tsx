import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { RADIUS, SPACING, TYPOGRAPHY } from '../app/theme';
import { AppCard, FadeInView, PrimaryButton, StatPill } from '../components';
import { useAppTheme, useResponsiveLayout, useSmartInsights } from '../hooks';
import { useQuizStore } from '../stores';
import { ThemePreference } from '../types';

const THEME_OPTIONS: readonly { label: string; value: ThemePreference }[] = [
  { label: 'System', value: 'system' },
  { label: 'Light', value: 'light' },
  { label: 'Dark', value: 'dark' },
];

export function ProfileScreen() {
  const theme = useAppTheme();
  const { contentMaxWidth } = useResponsiveLayout();
  const { state, setThemePreference, replayOnboarding, resetProgress } = useQuizStore();
  const { overallAccuracy } = useSmartInsights();

  const explorerRank =
    state.userStats.readinessScore >= 80
      ? 'Cultural Laureate'
      : state.userStats.readinessScore >= 45
        ? 'Heritage Scholar'
        : 'Cultural Explorer';

  return (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={[styles.scrollContent, { alignItems: 'center' }]}
    >
      <View style={[styles.container, { maxWidth: contentMaxWidth, width: '100%' }]}>
        <FadeInView delay={0}>
          <AppCard elevated style={styles.profileHero}>
            <View style={[styles.avatar, { backgroundColor: theme.primarySoft, borderColor: theme.glassHighlight }]}>
              <Text style={[styles.avatarGlyph, { color: theme.gold }]}>✦</Text>
            </View>
            <Text style={[TYPOGRAPHY.h1, { color: theme.text }]}>{explorerRank}</Text>
            <Text style={[TYPOGRAPHY.caption, { color: theme.textMuted }]}>
              QUIZORA • Explore Culture. Learn. Play.
            </Text>
          </AppCard>
        </FadeInView>

        <FadeInView delay={60}>
          <View style={styles.statsRow}>
            <StatPill label="Quizzes" value={`${state.userStats.totalQuizzesCompleted}`} accent={theme.primary} />
            <StatPill label="Best Streak" value={`${state.userStats.bestStreakDays}d`} accent={theme.gold} />
            <StatPill label="Accuracy" value={`${overallAccuracy}%`} accent={theme.success} />
          </View>
        </FadeInView>

        <FadeInView delay={120}>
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

        <FadeInView delay={180}>
          <AppCard style={styles.card}>
            <Text style={[TYPOGRAPHY.h2, { color: theme.text }]}>Learning Studio Controls</Text>
            <Text style={[TYPOGRAPHY.caption, { color: theme.textMuted }]}>
              Revisit the cultural onboarding tour or reset local progress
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
    paddingBottom: 115,
  },
  container: {
    gap: SPACING.md,
  },
  profileHero: {
    alignItems: 'center',
    gap: 6,
    paddingVertical: SPACING.lg,
  },
  avatar: {
    width: 68,
    height: 68,
    borderRadius: RADIUS.lg,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  avatarGlyph: {
    fontSize: 30,
  },
  statsRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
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
