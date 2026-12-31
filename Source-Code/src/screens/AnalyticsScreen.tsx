import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { RADIUS, SPACING, TYPOGRAPHY } from '../app/theme';
import { AppCard, FadeInView, ProgressBar, StatPill } from '../components';
import { QUIZ_CATEGORIES } from '../data';
import { useAppTheme, useResponsiveLayout, useSmartInsights } from '../hooks';
import { useQuizStore } from '../stores';
import { formatDuration } from '../utils';

export function AnalyticsScreen() {
  const theme = useAppTheme();
  const { contentMaxWidth } = useResponsiveLayout();
  const { state } = useQuizStore();
  const { topicMastery, overallAccuracy, dueReviewCount } = useSmartInsights();

  const completedTopicsCount = state.completedCategoryIds.length;
  const totalTopicsCount = QUIZ_CATEGORIES.length;

  return (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={[styles.scrollContent, { alignItems: 'center' }]}
    >
      <View style={[styles.container, { maxWidth: contentMaxWidth, width: '100%' }]}>
        <FadeInView delay={0}>
          <Text style={[TYPOGRAPHY.eyebrow, { color: theme.gold }]}>REAL-TIME ANALYTICS</Text>
          <Text style={[TYPOGRAPHY.h1, { color: theme.text }]}>Progress Dashboard</Text>
          <Text style={[TYPOGRAPHY.caption, { color: theme.textMuted }]}>
            Live quiz statistics, accuracy, points, completed topics, streaks & performance history
          </Text>
        </FadeInView>

        <FadeInView delay={60}>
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

        <FadeInView delay={110}>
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
            {completedTopicsCount === 0 ? (
              <Text style={[TYPOGRAPHY.caption, { color: theme.textMuted }]}>
                Mark any cultural guide as completed in Learn → Topic Details to track mastery.
              </Text>
            ) : (
              <View style={styles.chipsWrap}>
                {state.completedCategoryIds.map((catId) => {
                  const cat = QUIZ_CATEGORIES.find((c) => c.id === catId);
                  if (!cat) return null;
                  return (
                    <View
                      key={catId}
                      style={[
                        styles.topicChip,
                        { backgroundColor: theme.successSoft, borderColor: theme.success },
                      ]}
                    >
                      <Text style={[styles.topicChipText, { color: theme.success }]}>
                        {cat.icon} {cat.title} ✓
                      </Text>
                    </View>
                  );
                })}
              </View>
            )}
          </AppCard>
        </FadeInView>

        <FadeInView delay={150}>
          <AppCard elevated style={styles.sectionCard}>
            <Text style={[TYPOGRAPHY.h2, { color: theme.text }]}>
              Learning Streaks & Recall Queue
            </Text>
            <Text style={[TYPOGRAPHY.caption, { color: theme.textMuted }]}>
              Current Streak: {state.userStats.currentStreakDays} day(s) • Best Streak:{' '}
              {state.userStats.bestStreakDays} day(s) • Readiness: {state.userStats.readinessScore}%
            </Text>
            <Text style={[TYPOGRAPHY.caption, { color: theme.gold }]}>
              {dueReviewCount === 0
                ? 'Spaced Repetition Queue: All caught up!'
                : `Spaced Repetition Queue: ${dueReviewCount} item(s) due for review`}
            </Text>
          </AppCard>
        </FadeInView>

        <FadeInView delay={190}>
          <Text style={[TYPOGRAPHY.h2, { color: theme.text }]}>
            Performance History ({state.quizHistory.length})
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
                : QUIZ_CATEGORIES.find((c) => c.id === entry.categoryId);
            return (
              <FadeInView key={entry.id} delay={210 + idx * 35}>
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
                    {formatDuration(entry.durationSeconds)} •{' '}
                    {entry.completedAt.slice(0, 10)}
                  </Text>
                </AppCard>
              </FadeInView>
            );
          })
        )}

        <Text style={[TYPOGRAPHY.h2, { color: theme.text, marginTop: SPACING.xs }]}>
          Topic Mastery Breakdown
        </Text>
        {topicMastery.map((item, idx) => {
          const category = QUIZ_CATEGORIES.find((c) => c.id === item.categoryId);
          return (
            <FadeInView key={item.categoryId} delay={240 + idx * 30}>
              <AppCard style={styles.topicCard}>
                <View style={styles.rowBetween}>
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
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  topicChip: {
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  topicChipText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  historyCard: {
    gap: 4,
  },
  historyTitle: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  historyPoints: {
    fontSize: 12.5,
    fontWeight: '800',
  },
  topicCard: {
    gap: SPACING.sm,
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
