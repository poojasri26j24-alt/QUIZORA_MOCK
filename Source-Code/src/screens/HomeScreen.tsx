import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { RADIUS, SPACING, TYPOGRAPHY } from '../theme/theme';
import {
  AppCard,
  FadeInView,
  PrimaryButton,
  ProgressBar,
  SmartInsightBanner,
  StatPill,
} from '../components';
import { getCategories } from '../services';
import { useAppTheme, useResponsiveLayout, useSmartInsights } from '../hooks';
import { useQuizStore } from '../stores';

const GOAL_PRESETS = [5, 10, 15] as const;

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good Morning, Explorer';
  if (hour < 17) return 'Good Afternoon, Explorer';
  return 'Good Evening, Explorer';
}

export function HomeScreen() {
  const theme = useAppTheme();
  const router = useRouter();
  const { contentMaxWidth, gridColumns } = useResponsiveLayout();
  const { state, startQuiz, setDailyGoal, toggleFavoriteCategory, recordViewedCategory } = useQuizStore();
  const { topicMastery, recommendation, overallAccuracy } = useSmartInsights();

  const today = new Date().toISOString().slice(0, 10);
  const dailyDone =
    state.userStats.dailyProgressDate === today
      ? state.userStats.dailyProgressCount
      : 0;
  const dailyTarget = state.userStats.dailyGoalTarget;
  const goalProgress = Math.min(1, dailyDone / Math.max(1, dailyTarget));
  const dailyChallengeDone = state.userStats.dailyChallengeCompletedDate === today;

  return (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={[styles.scrollContent, { alignItems: 'center' }]}
    >
      <View style={[styles.container, { maxWidth: contentMaxWidth, width: '100%' }]}>
        <FadeInView delay={0}>
          <View style={styles.headerRow}>
            <View style={{ flex: 1 }}>
              <Text style={[TYPOGRAPHY.eyebrow, { color: theme.gold }]}>
                {getGreeting()}
              </Text>
              <Text style={[TYPOGRAPHY.display, { color: theme.text }]}>QUIZORA</Text>
              <Text style={[TYPOGRAPHY.caption, { color: theme.textMuted }]}>
                Explore Culture. Learn. Play.
              </Text>
            </View>
            <Pressable
              onPress={() => router.replace('/progress')}
              style={[styles.pointsBadge, { backgroundColor: theme.goldSoft, borderColor: theme.glassHighlight }]}
            >
              <Text style={[styles.pointsValue, { color: theme.gold }]}>
                ★ {state.userStats.totalPoints} pts
              </Text>
            </Pressable>
          </View>
        </FadeInView>

        <FadeInView delay={60}>
          <View style={styles.statsRow}>
            <StatPill
              label="Total Points"
              value={`${state.userStats.totalPoints}`}
              accent={theme.gold}
            />
            <StatPill
              label="Streak"
              value={`${state.userStats.currentStreakDays}d`}
              accent={theme.primary}
            />
            <StatPill
              label="Accuracy"
              value={`${overallAccuracy}%`}
              accent={theme.success}
            />
            <StatPill
              label="Readiness"
              value={`${state.userStats.readinessScore}%`}
              accent={theme.secondary}
            />
          </View>
        </FadeInView>

        <FadeInView delay={110}>
          <AppCard elevated style={styles.goalCard}>
            <View style={styles.goalHeader}>
              <View>
                <Text style={[TYPOGRAPHY.eyebrow, { color: theme.primary }]}>
                  LEARNING GOAL
                </Text>
                <Text style={[TYPOGRAPHY.h2, { color: theme.text }]}>
                  {dailyDone} / {dailyTarget} Questions Today
                </Text>
              </View>
              <View style={styles.goalChips}>
                {GOAL_PRESETS.map((preset) => {
                  const active = dailyTarget === preset;
                  return (
                    <Pressable
                      key={preset}
                      onPress={() => setDailyGoal(preset)}
                      style={[
                        styles.goalChip,
                        {
                          backgroundColor: active ? theme.primarySoft : theme.glassSurface,
                          borderColor: active ? theme.primary : theme.glassBorder,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.goalChipText,
                          { color: active ? theme.primary : theme.textMuted },
                        ]}
                      >
                        {preset}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
            <ProgressBar progress={goalProgress} color={theme.success} />
            <Text style={[TYPOGRAPHY.caption, { color: theme.textMuted }]}>
              {goalProgress >= 1
                ? 'Daily goal reached! Keep going to boost your Cultural Readiness.'
                : `${dailyTarget - dailyDone} more question(s) to complete today’s goal.`}
            </Text>
          </AppCard>
        </FadeInView>

        <FadeInView delay={160}>
          <AppCard
            elevated
            style={[
              styles.challengeCard,
              { borderColor: dailyChallengeDone ? theme.success : theme.gold },
            ]}
          >
            <View style={styles.challengeTop}>
              <View style={[styles.badge, { backgroundColor: theme.goldSoft }]}>
                <Text style={[TYPOGRAPHY.eyebrow, { color: theme.gold }]}>
                  DAILY CHALLENGE
                </Text>
              </View>
              <Text
                style={[
                  styles.bonusText,
                  { color: dailyChallengeDone ? theme.success : theme.gold },
                ]}
              >
                {dailyChallengeDone ? 'Completed ✓' : '+50 Bonus Pts'}
              </Text>
            </View>
            <Text style={[TYPOGRAPHY.h2, { color: theme.text }]}>
              Global Heritage Speed Sprint
            </Text>
            <Text style={[TYPOGRAPHY.caption, { color: theme.textMuted }]}>
              Complete a 5-question mixed cultural sprint today to claim your daily bonus.
            </Text>
            <PrimaryButton
              label={dailyChallengeDone ? 'Play Again for Practice' : 'Accept Daily Challenge →'}
              variant={dailyChallengeDone ? 'outline' : 'primary'}
              onPress={() => startQuiz('timed_sprint', 'mixed')}
            />
          </AppCard>
        </FadeInView>

        <FadeInView delay={210}>
          <SmartInsightBanner
            recommendation={recommendation}
            readinessScore={state.userStats.readinessScore}
            onStartRecommended={() =>
              startQuiz(recommendation.recommendedMode, recommendation.targetCategoryId)
            }
          />
        </FadeInView>

        <FadeInView delay={250}>
          <Text style={[TYPOGRAPHY.h2, styles.sectionTitle, { color: theme.text }]}>
            Popular Topics
          </Text>
        </FadeInView>

        <View style={[styles.grid, gridColumns === 2 && styles.gridTwoCol]}>
          {getCategories().map((category, idx) => {
            const mastery = topicMastery.find((m) => m.categoryId === category.id);
            const topicAccuracy = mastery?.accuracyPercent ?? 0;

            return (
              <FadeInView
                key={category.id}
                delay={280 + idx * 45}
                style={gridColumns === 2 ? styles.gridItemHalf : styles.gridItemFull}
              >
                <AppCard
                  onPress={() => {
                    recordViewedCategory(category.id);
                    router.push(`/topic/${category.id}`);
                  }}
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
                    <View style={{ flex: 1, gap: 4 }}>
                      <View style={styles.titleRow}>
                        <Text style={[styles.categoryTitle, { color: theme.text }]}>
                          {category.title}
                        </Text>
                        <Pressable
                          onPress={() => toggleFavoriteCategory(category.id)}
                          style={[
                            styles.regionPill,
                            {
                              backgroundColor: state.favoriteCategoryIds.includes(category.id)
                                ? theme.dangerSoft
                                : theme.primarySoft,
                            },
                          ]}
                        >
                          <Text
                            style={[
                              styles.regionText,
                              {
                                color: state.favoriteCategoryIds.includes(category.id)
                                  ? theme.danger
                                  : theme.primary,
                              },
                            ]}
                          >
                            {state.favoriteCategoryIds.includes(category.id)
                              ? '♥ Fav'
                              : idx < 2
                                ? 'Popular'
                                : category.regionTag}
                          </Text>
                        </Pressable>
                      </View>
                      <Text style={[styles.categorySub, { color: theme.textMuted }]}>
                        {category.subtitle}
                      </Text>
                      <ProgressBar
                        progress={topicAccuracy / 100}
                        color={category.accentColor}
                      />
                      <View style={styles.topicActions}>
                        <Pressable
                          onPress={() => {
                            recordViewedCategory(category.id);
                            router.push(`/topic/${category.id}`);
                          }}
                          style={[styles.miniAction, { backgroundColor: theme.glassSurface, borderColor: theme.glassBorder }]}
                        >
                          <Text style={[styles.miniActionText, { color: theme.text }]}>📖 Study</Text>
                        </Pressable>
                        <Pressable
                          onPress={() => {
                            recordViewedCategory(category.id);
                            startQuiz('smart_adaptive', category.id);
                          }}
                          style={[styles.miniAction, { backgroundColor: theme.primarySoft, borderColor: theme.primary }]}
                        >
                          <Text style={[styles.miniActionText, { color: theme.primary }]}>⚡ Quiz</Text>
                        </Pressable>
                      </View>
                    </View>
                  </View>
                </AppCard>
              </FadeInView>
            );
          })}
        </View>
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
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
    paddingTop: SPACING.xs,
  },
  pointsBadge: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
  },
  pointsValue: {
    fontSize: 13.5,
    fontWeight: '800',
  },
  statsRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  goalCard: {
    gap: SPACING.sm,
  },
  goalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  goalChips: {
    flexDirection: 'row',
    gap: 6,
  },
  goalChip: {
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  goalChipText: {
    fontSize: 12,
    fontWeight: '800',
  },
  challengeCard: {
    gap: SPACING.sm,
  },
  challengeTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
  },
  bonusText: {
    fontSize: 12.5,
    fontWeight: '800',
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
    paddingVertical: 14,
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
    fontSize: 12,
  },
  topicActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  miniAction: {
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  miniActionText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
});
