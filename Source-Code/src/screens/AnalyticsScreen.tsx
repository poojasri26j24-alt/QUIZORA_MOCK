import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { RADIUS, SPACING, TYPOGRAPHY } from '../theme/theme';
import {
  AppCard,
  ChartBarDatum,
  FadeInView,
  InteractiveBarChart,
  ProgressBar,
  StatPill,
} from '../components';
import { useAppTheme, useResponsiveLayout, useSmartInsights } from '../hooks';
import { computeScoreImprovement, computeWeeklyActivity, getCategories } from '../services';
import { useQuizStore } from '../stores';
import { formatDuration } from '../utils';

export function AnalyticsScreen() {
  const theme = useAppTheme();
  const { contentMaxWidth } = useResponsiveLayout();
  const { state } = useQuizStore();
  const { topicMastery, overallAccuracy, dueReviewCount } = useSmartInsights();

  const categories = getCategories();
  const completedTopicsCount = state.completedCategoryIds.length;
  const totalTopicsCount = categories.length;

  const categoryChartData: ChartBarDatum[] = useMemo(() => {
    return topicMastery
      .filter((m) => m.attempts > 0)
      .map((m) => {
        const cat = categories.find((c) => c.id === m.categoryId);
        return {
          id: m.categoryId,
          label: cat?.icon ?? m.categoryId.slice(0, 4),
          value: m.accuracyPercent,
          maxValue: 100,
          color: cat?.accentColor ?? theme.primary,
          detail: `${cat?.title ?? m.categoryId}: ${m.accuracyPercent}% accuracy (${m.correct}/${m.attempts}, avg ${m.averageSeconds}s)`,
        };
      });
  }, [categories, theme.primary, topicMastery]);

  const weeklyChartData: ChartBarDatum[] = useMemo(() => {
    return computeWeeklyActivity(state.answerHistory).map((day) => ({
      id: day.date,
      label: day.dayLabel,
      value: day.answeredCount,
      maxValue: 15,
      color: day.answeredCount > 0 ? theme.secondary : theme.border,
      detail: `${day.dayLabel} (${day.date}): ${day.answeredCount} answered • ${day.accuracyPercent}% accuracy`,
    }));
  }, [state.answerHistory, theme.border, theme.secondary]);

  const { chronological, improvementDelta } = useMemo(
    () => computeScoreImprovement(state.quizHistory),
    [state.quizHistory]
  );

  const scoreTrendData: ChartBarDatum[] = useMemo(() => {
    return chronological.slice(-7).map((entry, idx) => ({
      id: entry.id,
      label: `#${idx + 1}`,
      value: entry.accuracyPercent,
      maxValue: 100,
      color: entry.accuracyPercent >= 70 ? theme.success : theme.gold,
      detail: `Quiz #${idx + 1} (${entry.completedAt.slice(0, 10)}): ${entry.correctCount}/${entry.totalCount} (${entry.accuracyPercent}%) • +${entry.pointsEarned} pts`,
    }));
  }, [chronological, theme.gold, theme.success]);

  return (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={[styles.scrollContent, { alignItems: 'center' }]}
    >
      <View style={[styles.container, { maxWidth: contentMaxWidth, width: '100%' }]}>
        <FadeInView delay={0}>
          <Text style={[TYPOGRAPHY.eyebrow, { color: theme.gold }]}>PERFORMANCE ANALYTICS</Text>
          <Text style={[TYPOGRAPHY.h1, { color: theme.text }]}>Progress & Charts</Text>
          <Text style={[TYPOGRAPHY.caption, { color: theme.textMuted }]}>
            Interactive analytics generated from your saved cultural quiz sessions
          </Text>
        </FadeInView>

        <FadeInView delay={50}>
          <View style={styles.statsRow}>
            <StatPill
              label="Total Points"
              value={`${state.userStats.totalPoints}`}
              accent={theme.gold}
            />
            <StatPill label="Accuracy" value={`${overallAccuracy}%`} accent={theme.success} />
            <StatPill
              label="Streak"
              value={`${state.userStats.currentStreakDays}d`}
              accent={theme.primary}
            />
            <StatPill
              label="Quizzes"
              value={`${state.userStats.totalQuizzesCompleted}`}
              accent={theme.secondary}
            />
          </View>
        </FadeInView>

        <FadeInView delay={90}>
          <InteractiveBarChart
            title="Category Performance (%)"
            subtitle="Tap or hover any cultural bar to inspect accuracy & speed"
            data={categoryChartData}
            emptyMessage="Answer questions in any category to unlock category performance charts."
          />
        </FadeInView>

        <FadeInView delay={130}>
          <InteractiveBarChart
            title="Weekly Activity (7 Days)"
            subtitle="Questions answered per day over the last 7 days"
            badgeText={`${state.userStats.currentStreakDays}d streak`}
            badgeColor={theme.primary}
            data={weeklyChartData}
          />
        </FadeInView>

        <FadeInView delay={170}>
          <InteractiveBarChart
            title="Score Improvement Trend (%)"
            subtitle="Chronological accuracy across your recent quiz sessions"
            badgeText={
              chronological.length >= 2
                ? `${improvementDelta >= 0 ? '+' : ''}${improvementDelta}%`
                : undefined
            }
            badgeColor={improvementDelta >= 0 ? theme.success : theme.danger}
            data={scoreTrendData}
            emptyMessage="Complete at least 1 quiz to track your score improvement trend."
          />
        </FadeInView>

        <FadeInView delay={210}>
          <AppCard elevated style={styles.sectionCard}>
            <View style={styles.rowBetween}>
              <Text style={[TYPOGRAPHY.h2, { color: theme.text }]}>Completed Topics</Text>
              <Text style={[styles.highlightNum, { color: theme.success }]}>
                {completedTopicsCount} / {totalTopicsCount}
              </Text>
            </View>
            <ProgressBar
              progress={completedTopicsCount / Math.max(1, totalTopicsCount)}
              color={theme.success}
            />
            <Text style={[TYPOGRAPHY.caption, { color: theme.gold }]}>
              {dueReviewCount === 0
                ? 'Spaced Repetition Queue: All caught up!'
                : `Spaced Repetition Queue: ${dueReviewCount} item(s) due for review`}
            </Text>
          </AppCard>
        </FadeInView>

        <FadeInView delay={240}>
          <Text style={[TYPOGRAPHY.h2, { color: theme.text }]}>
            Quiz History ({state.quizHistory.length})
          </Text>
        </FadeInView>

        {state.quizHistory.length === 0 ? (
          <AppCard>
            <Text style={[TYPOGRAPHY.caption, { color: theme.textMuted, textAlign: 'center' }]}>
              No completed quizzes yet. Finish a quiz to see your score history here.
            </Text>
          </AppCard>
        ) : (
          state.quizHistory.slice(0, 6).map((entry, idx) => {
            const cat =
              entry.categoryId === 'mixed'
                ? null
                : categories.find((c) => c.id === entry.categoryId);
            return (
              <FadeInView key={entry.id} delay={260 + idx * 30}>
                <AppCard style={styles.historyCard}>
                  <View style={styles.rowBetween}>
                    <Text style={[styles.historyTitle, { color: theme.text }]}>
                      {cat ? `${cat.icon} ${cat.title}` : '🌍 Mixed Cultural Quiz'}
                    </Text>
                    <Text style={[styles.historyPoints, { color: theme.gold }]}>
                      +{entry.pointsEarned} pts
                    </Text>
                  </View>
                  <Text style={[TYPOGRAPHY.caption, { color: theme.textMuted }]}>
                    Score: {entry.correctCount}/{entry.totalCount} ({entry.accuracyPercent}%) •{' '}
                    {formatDuration(entry.durationSeconds)} • {entry.completedAt.slice(0, 10)}
                  </Text>
                </AppCard>
              </FadeInView>
            );
          })
        )}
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
  statsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  sectionCard: {
    gap: SPACING.sm,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  highlightNum: {
    fontSize: 15,
    fontWeight: '800',
  },
  historyCard: {
    gap: 4,
    borderRadius: RADIUS.lg,
  },
  historyTitle: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  historyPoints: {
    fontSize: 12.5,
    fontWeight: '800',
  },
});
