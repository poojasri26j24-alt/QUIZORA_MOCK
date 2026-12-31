import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { RADIUS, SPACING, TYPOGRAPHY } from '../app/theme';
import { AppCard, FadeInView, PrimaryButton, StatPill } from '../components';
import { ACHIEVEMENT_BADGES } from '../data';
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
  const { contentMaxWidth, gridColumns } = useResponsiveLayout();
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
            <View
              style={[
                styles.avatar,
                { backgroundColor: theme.primarySoft, borderColor: theme.glassHighlight },
              ]}
            >
              <Text style={[styles.avatarGlyph, { color: theme.gold }]}>✦</Text>
            </View>
            <Text style={[TYPOGRAPHY.h1, { color: theme.text }]}>{explorerRank}</Text>
            <Text style={[TYPOGRAPHY.caption, { color: theme.textMuted }]}>
              ★ {state.userStats.totalPoints} Total Points • {state.unlockedBadgeIds.length}/
              {ACHIEVEMENT_BADGES.length} Badges
            </Text>
          </AppCard>
        </FadeInView>

        <FadeInView delay={60}>
          <View style={styles.statsRow}>
            <StatPill
              label="Quizzes"
              value={`${state.userStats.totalQuizzesCompleted}`}
              accent={theme.primary}
            />
            <StatPill
              label="Streak"
              value={`${state.userStats.currentStreakDays}d`}
              accent={theme.gold}
            />
            <StatPill label="Accuracy" value={`${overallAccuracy}%`} accent={theme.success} />
          </View>
        </FadeInView>

        <FadeInView delay={100}>
          <Text style={[TYPOGRAPHY.h2, { color: theme.text }]}>
            Achievement Badges & Rewards
          </Text>
        </FadeInView>

        <View style={[styles.badgeGrid, gridColumns === 2 && styles.badgeGridTwo]}>
          {ACHIEVEMENT_BADGES.map((badge, idx) => {
            const unlocked = state.unlockedBadgeIds.includes(badge.id);
            return (
              <FadeInView
                key={badge.id}
                delay={120 + idx * 40}
                style={gridColumns === 2 ? styles.badgeHalf : styles.badgeFull}
              >
                <AppCard
                  elevated={unlocked}
                  style={[
                    styles.badgeCard,
                    {
                      borderColor: unlocked ? theme.gold : theme.glassBorder,
                      opacity: unlocked ? 1 : 0.65,
                    },
                  ]}
                >
                  <View style={styles.badgeHeader}>
                    <Text style={styles.badgeIcon}>{badge.icon}</Text>
                    <View
                      style={[
                        styles.rewardPill,
                        { backgroundColor: unlocked ? theme.goldSoft : theme.glassSurface },
                      ]}
                    >
                      <Text
                        style={[
                          styles.rewardText,
                          { color: unlocked ? theme.gold : theme.textMuted },
                        ]}
                      >
                        {unlocked ? `Claimed +${badge.rewardPoints} pts ✓` : `+${badge.rewardPoints} pts`}
                      </Text>
                    </View>
                  </View>
                  <Text style={[styles.badgeTitle, { color: theme.text }]}>{badge.title}</Text>
                  <Text style={[TYPOGRAPHY.caption, { color: theme.textMuted }]}>
                    {badge.description}
                  </Text>
                </AppCard>
              </FadeInView>
            );
          })}
        </View>

        <FadeInView delay={220}>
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

        <FadeInView delay={260}>
          <AppCard style={styles.card}>
            <Text style={[TYPOGRAPHY.h2, { color: theme.text }]}>Learning Studio Controls</Text>
            <Text style={[TYPOGRAPHY.caption, { color: theme.textMuted }]}>
              Revisit the cultural onboarding tour or reset local progress
            </Text>
            <PrimaryButton
              label="Replay Cultural Onboarding"
              variant="outline"
              onPress={replayOnboarding}
            />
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
  badgeGrid: {
    gap: SPACING.sm,
  },
  badgeGridTwo: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  badgeFull: {
    width: '100%',
  },
  badgeHalf: {
    width: '48.8%',
  },
  badgeCard: {
    gap: 6,
  },
  badgeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  badgeIcon: {
    fontSize: 24,
  },
  rewardPill: {
    borderRadius: RADIUS.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  rewardText: {
    fontSize: 11,
    fontWeight: '800',
  },
  badgeTitle: {
    fontSize: 15,
    fontWeight: '700',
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
