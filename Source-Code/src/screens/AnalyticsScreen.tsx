import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SPACING } from '../app/theme';
import { AppCard, ProgressBar, StatPill } from '../components';
import { QUIZ_CATEGORIES } from '../data';
import { useAppTheme, useSmartInsights } from '../hooks';
import { useQuizStore } from '../stores';

export function AnalyticsScreen() {
  const theme = useAppTheme();
  const { state } = useQuizStore();
  const { topicMastery, overallAccuracy, dueReviewCount } = useSmartInsights();

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.background }}
      contentContainerStyle={styles.container}
    >
      <Text style={[styles.title, { color: theme.text }]}>Smart Analytics</Text>
      <Text style={[styles.subtitle, { color: theme.textMuted }]}>
        Topic mastery, spaced-repetition queue & readiness metrics
      </Text>

      <View style={styles.statsRow}>
        <StatPill label="Answered" value={`${state.userStats.totalQuestionsAnswered}`} />
        <StatPill label="Accuracy" value={`${overallAccuracy}%`} />
        <StatPill label="Readiness" value={`${state.userStats.readinessScore}%`} />
      </View>

      <AppCard>
        <Text style={[styles.cardTitle, { color: theme.text }]}>Spaced Repetition Queue</Text>
        <Text style={[styles.cardSub, { color: theme.textMuted }]}>
          {dueReviewCount === 0
            ? 'All caught up! Missed or due questions will appear here automatically.'
            : `${dueReviewCount} question(s) scheduled for optimal recall review.`}
        </Text>
      </AppCard>

      <Text style={[styles.sectionTitle, { color: theme.text }]}>Topic Mastery</Text>
      {topicMastery.map((item) => {
        const category = QUIZ_CATEGORIES.find((c) => c.id === item.categoryId);
        return (
          <AppCard key={item.categoryId} style={styles.topicCard}>
            <View style={styles.topicHeader}>
              <Text style={[styles.topicName, { color: theme.text }]}>
                {category?.title ?? item.categoryId}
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
              {item.attempts} attempts • {item.accuracyPercent}% accuracy • avg {item.averageSeconds}s/q
            </Text>
          </AppCard>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: SPACING.md,
    gap: SPACING.md,
    paddingBottom: SPACING.xl,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
  },
  subtitle: {
    fontSize: 13,
    marginTop: -8,
  },
  statsRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  cardSub: {
    fontSize: 13,
    marginTop: 4,
    lineHeight: 19,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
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
    fontWeight: '700',
  },
  topicMeta: {
    fontSize: 12,
  },
});
