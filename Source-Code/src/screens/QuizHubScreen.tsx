import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { RADIUS, SPACING, TYPOGRAPHY } from '../app/theme';
import { AppCard, FadeInView } from '../components';
import { QUIZ_CATEGORIES } from '../data';
import { useAppTheme, useResponsiveLayout, useSmartInsights } from '../hooks';
import { useQuizStore } from '../stores';
import { QuizMode } from '../types';

interface ModeOption {
  mode: QuizMode;
  badge: string;
  title: string;
  description: string;
  accent: string;
}

const QUIZ_MODES: readonly ModeOption[] = [
  {
    mode: 'smart_adaptive',
    badge: 'RECOMMENDED',
    title: 'Smart Adaptive Challenge',
    description: 'Dynamically adjusts difficulty based on your answer accuracy and speed.',
    accent: '#6366F1',
  },
  {
    mode: 'weak_topic_review',
    badge: 'SPACED REPETITION',
    title: 'Weak-Topic Recall',
    description: 'Focuses on missed or due cultural questions to lock in long-term memory.',
    accent: '#F59E0B',
  },
  {
    mode: 'timed_sprint',
    badge: 'HIGH ENERGY',
    title: 'Cultural Speed Sprint',
    description: 'Mixed-pathway rapid session to sharpen your cultural reflexes.',
    accent: '#10B981',
  },
  {
    mode: 'standard',
    badge: 'CLASSIC',
    title: 'Balanced Explorer Mix',
    description: 'A relaxed 5-question cultural tour across all difficulty levels.',
    accent: '#EC4899',
  },
];

export function QuizHubScreen() {
  const theme = useAppTheme();
  const { contentMaxWidth, gridColumns } = useResponsiveLayout();
  const { startQuiz } = useQuizStore();
  const { dueReviewCount } = useSmartInsights();

  return (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={[styles.scrollContent, { alignItems: 'center' }]}
    >
      <View style={[styles.container, { maxWidth: contentMaxWidth, width: '100%' }]}>
        <FadeInView delay={0}>
          <Text style={[TYPOGRAPHY.eyebrow, { color: theme.gold }]}>PLAY & CHALLENGE</Text>
          <Text style={[TYPOGRAPHY.h1, { color: theme.text }]}>Quiz Arena</Text>
          <Text style={[TYPOGRAPHY.caption, { color: theme.textMuted }]}>
            Pick a smart mode or launch a focused pathway quiz
          </Text>
        </FadeInView>

        <View style={[styles.grid, gridColumns === 2 && styles.gridTwoCol]}>
          {QUIZ_MODES.map((item, idx) => (
            <FadeInView
              key={item.mode}
              delay={60 + idx * 50}
              style={gridColumns === 2 ? styles.gridHalf : styles.gridFull}
            >
              <AppCard
                elevated
                onPress={() => startQuiz(item.mode, 'mixed')}
                style={styles.modeCard}
              >
                <View style={styles.modeHeader}>
                  <View style={[styles.badge, { backgroundColor: `${item.accent}22` }]}>
                    <Text style={[styles.badgeText, { color: item.accent }]}>
                      {item.badge}
                    </Text>
                  </View>
                  {item.mode === 'weak_topic_review' && (
                    <Text style={[styles.dueText, { color: theme.gold }]}>
                      {dueReviewCount} due
                    </Text>
                  )}
                </View>
                <Text style={[TYPOGRAPHY.h2, { color: theme.text }]}>{item.title}</Text>
                <Text style={[TYPOGRAPHY.caption, { color: theme.textMuted }]}>
                  {item.description}
                </Text>
                <Text style={[styles.launchText, { color: theme.primary }]}>
                  Launch Session →
                </Text>
              </AppCard>
            </FadeInView>
          ))}
        </View>

        <FadeInView delay={260}>
          <Text style={[TYPOGRAPHY.h2, { color: theme.text, marginTop: SPACING.xs }]}>
            Quick Pathway Quiz
          </Text>
        </FadeInView>

        <View style={[styles.grid, gridColumns === 2 && styles.gridTwoCol]}>
          {QUIZ_CATEGORIES.map((cat, idx) => (
            <FadeInView
              key={cat.id}
              delay={300 + idx * 40}
              style={gridColumns === 2 ? styles.gridHalf : styles.gridFull}
            >
              <AppCard onPress={() => startQuiz('smart_adaptive', cat.id)}>
                <View style={styles.catRow}>
                  <Text style={styles.catIcon}>{cat.icon}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.catTitle, { color: theme.text }]}>{cat.title}</Text>
                    <Text style={[styles.catSub, { color: theme.textMuted }]}>
                      {cat.subtitle}
                    </Text>
                  </View>
                  <Text style={[styles.launchText, { color: theme.primary }]}>Play →</Text>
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
    paddingBottom: 115,
  },
  container: {
    gap: SPACING.md,
  },
  grid: {
    gap: SPACING.sm,
  },
  gridTwoCol: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  gridFull: {
    width: '100%',
  },
  gridHalf: {
    width: '48.8%',
  },
  modeCard: {
    gap: SPACING.xs,
  },
  modeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  badge: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  dueText: {
    fontSize: 12,
    fontWeight: '800',
  },
  launchText: {
    fontSize: 13,
    fontWeight: '700',
    marginTop: 4,
  },
  catRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  catIcon: {
    fontSize: 22,
  },
  catTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  catSub: {
    fontSize: 12,
  },
});
