import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { RADIUS, SPACING, TYPOGRAPHY } from '../app/theme';
import {
  AppCard,
  FadeInView,
  SmartInsightBanner,
  StatPill,
} from '../components';
import { QUIZ_CATEGORIES } from '../data';
import { useAppTheme, useResponsiveLayout, useSmartInsights } from '../hooks';
import { useQuizStore } from '../stores';

export function HomeScreen() {
  const theme = useAppTheme();
  const { contentMaxWidth, gridColumns } = useResponsiveLayout();
  const { state, startQuiz } = useQuizStore();
  const { recommendation, dueReviewCount, overallAccuracy } = useSmartInsights();

  return (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={[styles.scrollContent, { alignItems: 'center' }]}
    >
      <View style={[styles.container, { maxWidth: contentMaxWidth, width: '100%' }]}>
        <FadeInView delay={0}>
          <View style={styles.header}>
            <Text style={[TYPOGRAPHY.eyebrow, { color: theme.gold }]}>
              CULTURAL INTELLIGENCE
            </Text>
            <Text style={[TYPOGRAPHY.display, { color: theme.text }]}>QUIZORA</Text>
            <Text style={[TYPOGRAPHY.caption, { color: theme.textMuted }]}>
              Explore world heritage, scripts, arts & living traditions
            </Text>
          </View>
        </FadeInView>

        <FadeInView delay={70}>
          <View style={styles.statsRow}>
            <StatPill
              label="Streak"
              value={`${state.userStats.currentStreakDays}d`}
              accent={theme.gold}
            />
            <StatPill
              label="Accuracy"
              value={`${overallAccuracy}%`}
              accent={theme.success}
            />
            <StatPill
              label="Due Review"
              value={`${dueReviewCount}`}
              accent={theme.primary}
            />
          </View>
        </FadeInView>

        <FadeInView delay={140}>
          <SmartInsightBanner
            recommendation={recommendation}
            readinessScore={state.userStats.readinessScore}
            onStartRecommended={() =>
              startQuiz(recommendation.recommendedMode, recommendation.targetCategoryId)
            }
          />
        </FadeInView>

        <FadeInView delay={200}>
          <Text style={[TYPOGRAPHY.h2, styles.sectionTitle, { color: theme.text }]}>
            Cultural Pathways
          </Text>
        </FadeInView>

        <View
          style={[
            styles.grid,
            gridColumns === 2 && styles.gridTwoCol,
          ]}
        >
          {QUIZ_CATEGORIES.map((category, idx) => (
            <FadeInView
              key={category.id}
              delay={240 + idx * 50}
              style={gridColumns === 2 ? styles.gridItemHalf : styles.gridItemFull}
            >
              <AppCard
                onPress={() => startQuiz('smart_adaptive', category.id)}
                style={styles.categoryCard}
              >
                <View style={styles.categoryRow}>
                  <View
                    style={[
                      styles.iconBadge,
                      {
                        backgroundColor: `${category.accentColor}22`,
                        borderColor: `${category.accentColor}44`,
                      },
                    ]}
                  >
                    <Text style={styles.iconEmoji}>{category.icon}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <View style={styles.titleRow}>
                      <Text style={[styles.categoryTitle, { color: theme.text }]}>
                        {category.title}
                      </Text>
                      <View
                        style={[
                          styles.regionPill,
                          { backgroundColor: theme.primarySoft },
                        ]}
                      >
                        <Text style={[styles.regionText, { color: theme.primary }]}>
                          {category.regionTag}
                        </Text>
                      </View>
                    </View>
                    <Text style={[styles.categorySub, { color: theme.textMuted }]}>
                      {category.subtitle}
                    </Text>
                  </View>
                </View>
              </AppCard>
            </FadeInView>
          ))}
        </View>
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
  header: {
    gap: 3,
    paddingTop: SPACING.xs,
  },
  statsRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  sectionTitle: {
    marginTop: SPACING.xs,
  },
  grid: {
    gap: SPACING.sm,
  },
  gridTwoCol: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  gridItemFull: {
    width: '100%',
  },
  gridItemHalf: {
    width: '48.8%',
  },
  categoryCard: {
    paddingVertical: 15,
  },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  iconBadge: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconEmoji: {
    fontSize: 22,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  categoryTitle: {
    fontSize: 15.5,
    fontWeight: '700',
    flexShrink: 1,
  },
  regionPill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: RADIUS.pill,
  },
  regionText: {
    fontSize: 10,
    fontWeight: '800',
  },
  categorySub: {
    fontSize: 12.5,
    marginTop: 3,
  },
});
