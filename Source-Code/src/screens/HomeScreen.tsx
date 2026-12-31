import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SPACING } from '../app/theme';
import { AppCard, SmartInsightBanner, StatPill } from '../components';
import { QUIZ_CATEGORIES } from '../data';
import { useAppTheme, useSmartInsights } from '../hooks';
import { useQuizStore } from '../stores';

export function HomeScreen() {
  const theme = useAppTheme();
  const { state, startQuiz } = useQuizStore();
  const { recommendation, dueReviewCount, overallAccuracy } = useSmartInsights();

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.background }}
      contentContainerStyle={styles.container}
    >
      <View style={styles.header}>
        <Text style={[styles.brand, { color: theme.primary }]}>QUIZORA</Text>
        <Text style={[styles.subtitle, { color: theme.textMuted }]}>
          Adaptive learning & smart recall engine
        </Text>
      </View>

      <View style={styles.statsRow}>
        <StatPill label="Streak" value={`${state.userStats.currentStreakDays}d`} />
        <StatPill label="Accuracy" value={`${overallAccuracy}%`} />
        <StatPill label="Due Review" value={`${dueReviewCount}`} />
      </View>

      <SmartInsightBanner
        recommendation={recommendation}
        readinessScore={state.userStats.readinessScore}
        onStartRecommended={() =>
          startQuiz(recommendation.recommendedMode, recommendation.targetCategoryId)
        }
      />

      <Text style={[styles.sectionTitle, { color: theme.text }]}>Practice by Topic</Text>
      {QUIZ_CATEGORIES.map((category) => (
        <AppCard
          key={category.id}
          onPress={() => startQuiz('smart_adaptive', category.id)}
          style={styles.categoryCard}
        >
          <View style={styles.categoryRow}>
            <View
              style={[
                styles.iconBadge,
                { backgroundColor: `${category.accentColor}22` },
              ]}
            >
              <Text style={[styles.iconText, { color: category.accentColor }]}>
                {category.icon}
              </Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.categoryTitle, { color: theme.text }]}>
                {category.title}
              </Text>
              <Text style={[styles.categorySub, { color: theme.textMuted }]}>
                {category.subtitle}
              </Text>
            </View>
            <Text style={[styles.startArrow, { color: theme.primary }]}>Start →</Text>
          </View>
        </AppCard>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: SPACING.md,
    gap: SPACING.md,
    paddingBottom: SPACING.xl,
  },
  header: {
    gap: 2,
  },
  brand: {
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  subtitle: {
    fontSize: 13,
  },
  statsRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    marginTop: SPACING.xs,
  },
  categoryCard: {
    paddingVertical: 14,
  },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  iconBadge: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconText: {
    fontSize: 13,
    fontWeight: '800',
  },
  categoryTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  categorySub: {
    fontSize: 12,
    marginTop: 2,
  },
  startArrow: {
    fontSize: 13,
    fontWeight: '700',
  },
});
