import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { RADIUS, SPACING, TYPOGRAPHY, getWebGlassStyle } from '../theme/theme';
import { AppCard, FadeInView, PrimaryButton } from '../components';
import { useAppTheme, useResponsiveLayout } from '../hooks';
import { useQuizStore } from '../stores';

interface OnboardingSlide {
  id: string;
  eyebrow: string;
  icon: string;
  accent: string;
  title: string;
  description: string;
  highlights: readonly string[];
}

const ONBOARDING_SLIDES: readonly OnboardingSlide[] = [
  {
    id: 'discover',
    eyebrow: '01 • DISCOVER',
    icon: '🏛️',
    accent: '#6366F1',
    title: 'Explore Living World Cultures',
    description:
      'Journey through World Heritage, Ancient Scripts, Sacred Architecture, Culinary Rituals, and Global Festivals in bite-sized interactive rounds.',
    highlights: ['5 Curated Cultural Pathways', 'Rich Cultural Notes on Every Answer', '100% Offline-First'],
  },
  {
    id: 'adaptive',
    eyebrow: '02 • SMART COACH',
    icon: '✦',
    accent: '#F59E0B',
    title: 'Adaptive Difficulty & Recall',
    description:
      'QUIZORA learns how you play—scaling challenge in real time from your accuracy and speed, while scheduling missed topics with spaced repetition.',
    highlights: ['Real-Time Difficulty Calibration', 'SM-2 Spaced Repetition Queue', 'Zero-Friction Smart Sessions'],
  },
  {
    id: 'mastery',
    eyebrow: '03 • PLAY & GROW',
    icon: '◈',
    accent: '#10B981',
    title: 'Build Streaks & Cultural Mastery',
    description:
      'Watch your Readiness Score rise as you unlock deeper cultural insights across Light and Dark frosted-glass themes.',
    highlights: ['Topic Mastery Breakdown', 'Daily Streak & Readiness Score', 'Light, Dark & System Glass Themes'],
  },
];

const FOCUS_GOALS = ['Daily Explorer', 'Heritage Scholar', 'Speed Challenger'] as const;

export function OnboardingScreen() {
  const theme = useAppTheme();
  const { contentMaxWidth } = useResponsiveLayout();
  const { completeOnboarding } = useQuizStore();

  const [stepIndex, setStepIndex] = useState(0);
  const [selectedGoal, setSelectedGoal] = useState<(typeof FOCUS_GOALS)[number]>('Daily Explorer');

  const slide = ONBOARDING_SLIDES[stepIndex];
  const isLast = stepIndex === ONBOARDING_SLIDES.length - 1;

  return (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={[styles.scrollContent, { alignItems: 'center' }]}
    >
      <View style={[styles.container, { maxWidth: Math.min(contentMaxWidth, 560), width: '100%' }]}>
        <View style={styles.topRow}>
          <Text style={[TYPOGRAPHY.eyebrow, { color: theme.gold }]}>
            Explore Culture. Learn. Play.
          </Text>
          <Pressable onPress={completeOnboarding}>
            <Text style={[styles.skipText, { color: theme.textMuted }]}>Skip</Text>
          </Pressable>
        </View>

        <FadeInView key={slide.id} style={styles.slideBody}>
          <AppCard elevated style={[styles.heroCard, { borderColor: theme.glassHighlight }]}>
            <View
              style={[
                styles.iconCircle,
                {
                  backgroundColor: `${slide.accent}22`,
                  borderColor: `${slide.accent}55`,
                },
              ]}
            >
              <Text style={styles.iconEmoji}>{slide.icon}</Text>
            </View>

            <Text style={[TYPOGRAPHY.eyebrow, { color: theme.primary }]}>
              {slide.eyebrow}
            </Text>
            <Text style={[TYPOGRAPHY.h1, styles.slideTitle, { color: theme.text }]}>
              {slide.title}
            </Text>
            <Text style={[TYPOGRAPHY.body, styles.slideDesc, { color: theme.textMuted }]}>
              {slide.description}
            </Text>

            <View style={styles.highlightsBox}>
              {slide.highlights.map((item) => (
                <View
                  key={item}
                  style={[
                    styles.highlightChip,
                    getWebGlassStyle(10),
                    { backgroundColor: theme.glassSurface, borderColor: theme.glassBorder },
                  ]}
                >
                  <Text style={[styles.highlightDot, { color: slide.accent }]}>●</Text>
                  <Text style={[styles.highlightText, { color: theme.text }]}>{item}</Text>
                </View>
              ))}
            </View>

            {stepIndex === 1 && (
              <View style={styles.goalSection}>
                <Text style={[TYPOGRAPHY.caption, { color: theme.textMuted }]}>
                  Choose your starting style:
                </Text>
                <View style={styles.goalRow}>
                  {FOCUS_GOALS.map((goal) => {
                    const active = selectedGoal === goal;
                    return (
                      <Pressable
                        key={goal}
                        onPress={() => setSelectedGoal(goal)}
                        style={[
                          styles.goalPill,
                          {
                            backgroundColor: active ? theme.primarySoft : theme.glassSurface,
                            borderColor: active ? theme.primary : theme.glassBorder,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.goalText,
                            { color: active ? theme.primary : theme.textMuted },
                          ]}
                        >
                          {goal}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            )}
          </AppCard>
        </FadeInView>

        <View style={styles.dotsRow}>
          {ONBOARDING_SLIDES.map((item, idx) => {
            const active = idx === stepIndex;
            return (
              <Pressable
                key={item.id}
                onPress={() => setStepIndex(idx)}
                style={[
                  styles.dot,
                  {
                    width: active ? 28 : 8,
                    backgroundColor: active ? theme.primary : theme.border,
                  },
                ]}
              />
            );
          })}
        </View>

        <View style={styles.actionsRow}>
          {stepIndex > 0 && (
            <View style={{ flex: 1 }}>
              <PrimaryButton
                label="Back"
                variant="outline"
                onPress={() => setStepIndex((prev) => Math.max(0, prev - 1))}
              />
            </View>
          )}
          <View style={{ flex: 2 }}>
            <PrimaryButton
              label={isLast ? 'Start Exploring →' : 'Next →'}
              onPress={() => {
                if (isLast) {
                  completeOnboarding();
                } else {
                  setStepIndex((prev) => prev + 1);
                }
              }}
            />
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: SPACING.md,
  },
  container: {
    gap: SPACING.lg,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  skipText: {
    fontSize: 14,
    fontWeight: '700',
  },
  slideBody: {
    width: '100%',
  },
  heroCard: {
    alignItems: 'center',
    paddingVertical: SPACING.lg,
    paddingHorizontal: SPACING.md,
    gap: SPACING.sm,
  },
  iconCircle: {
    width: 76,
    height: 76,
    borderRadius: 24,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.xs,
  },
  iconEmoji: {
    fontSize: 34,
  },
  slideTitle: {
    textAlign: 'center',
  },
  slideDesc: {
    textAlign: 'center',
    lineHeight: 22,
  },
  highlightsBox: {
    width: '100%',
    gap: SPACING.xs,
    marginTop: SPACING.sm,
  },
  highlightChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  highlightDot: {
    fontSize: 10,
  },
  highlightText: {
    fontSize: 13.5,
    fontWeight: '600',
  },
  goalSection: {
    width: '100%',
    gap: SPACING.xs,
    marginTop: SPACING.sm,
  },
  goalRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  goalPill: {
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  goalText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  dot: {
    height: 8,
    borderRadius: RADIUS.pill,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
});
