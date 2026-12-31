import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SPACING, TYPOGRAPHY } from '../app/theme';
import { AppCard, FadeInView, ProgressBar, StatPill } from '../components';
import { QUIZ_CATEGORIES } from '../data';
import { useAppTheme, useResponsiveLayout, useSmartInsights } from '../hooks';
import { useQuizStore } from '../stores';

export function AnalyticsScreen() {
  const theme = useAppTheme();
  const { contentMaxWidth } = useResponsiveLayout();
  const { state } = useQuizStore();
  const { topicMastery, overallAccuracy, dueReviewCount } = useSmartInsights();

  return (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={[styles.scrollContent, { alignItems: 'center' }]}
    >
      <View style={[styles.container, { maxWidth: contentMaxWidth, width: '100%' }]}>
        <FadeInView delay={0}>
          <Text style={[TYPOGRAPHY.eyebrow, { color: theme.gold }]}>MASTERY OVERVIEW</Text>
          <Text style={[TYPOGRAPHY.h1, { color: theme.text }]}>Smart Analytics</Text>
          <Text style={[TYPOGRAPHY.caption, { color: theme.textMuted }]}>
            Cultural topic mastery, spaced-repetition queue & readiness
          </Text>
        </FadeInView>

        <FadeInView delay={70}>
          <View style={styles.statsRow}>
            <StatPill
              label="Answered"
              value={`${state.userStats.totalQuestionsAnswered}`}
              accent={theme.secondary}
            />
            <StatPill label="Accuracy" value={`${overallAccuracy}%`} accent={theme.success} />
            <StatPill
              label="Readiness"
              value={`${state.userStats.readinessScore}%`}
              accent={theme.gold}
            />
          </View>
        </FadeInView>

        <FadeInView delay={130}>
          <AppCard elevated>
            <Text style={[TYPOGRAPHY.h2, { color: theme.text }]}>Spaced Repetition Queue</Text>
            <Text style={[TYPOGRAPHY.body, styles.cardSub, { color: theme.textMuted }]}>
              {dueReviewCount === 0
                ? 'All caught up! Missed or due cultural items will appear here automatically.'
                : `${dueReviewCount} question(s) scheduled for optimal recall review.`}
            </Text>
          </AppCard>
        </FadeInView>

        <Text style={[TYPOGRAPHY.h2, { color: theme.text }]}>Pathway Mastery</Text>
        {topicMastery.map((item, idx) => {
          const category = QUIZ_CATEGORIES.find((c) => c.id === item.categoryId);
          return (
            <FadeInView key={item.categoryId} delay={170 + idx * 45}>
              <AppCard style={styles.topicCard}>
                <View style={styles.topicHeader}>
                  <Text style={[styles.topicName, { color: theme.text }]}>
                    {category?.icon} {category?.title ?? item.categoryId}
                  </Text>
                  <Text style={[styles.masteryBadge, { color: theme.primary }]}>
                    {item.masteryLevel}
                  </Text>
                </View>
                <ProgressBar
                  progress={item.accuracyPercent / 100}
                  color={category?.accentColor ?? theme.primary}
                />
                <Text style={[styles.topicMeta, { color: theme.textMuted }]}>
                  {item.attempts} attempts • {item.accuracyPercent}% accuracy • avg{' '}
                  {item.averageSeconds}s/q
                </Text>
              </AppCard>
            </FadeInView>
          );
        })}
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
  statsRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  cardSub: {
    fontSize: 13.5,
    marginTop: 4,
  },
  topicCard: {
    gap: SPACING.sm,
  },
  topicHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  topicName: {
    fontSize: 15,
    fontWeight: '700',
  },
  masteryBadge: {
    fontSize: 12,
    fontWeight: '800',
  },
  topicMeta: {
    fontSize: 12,
  },
});
