import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { RADIUS, SPACING, TYPOGRAPHY, getWebGlassStyle } from '../app/theme';
import { AppCard, FadeInView, PrimaryButton } from '../components';
import { QUIZ_CATEGORIES } from '../data';
import { useAppTheme, useResponsiveLayout, useSmartInsights } from '../hooks';
import { getFilteredQuestions } from '../services';
import { useQuizStore } from '../stores';
import { CategoryId, Difficulty, QuizMode } from '../types';

const DIFFICULTIES: readonly { label: string; value: Difficulty | 'all' }[] = [
  { label: 'ALL', value: 'all' },
  { label: 'EASY', value: 'easy' },
  { label: 'MEDIUM', value: 'medium' },
  { label: 'HARD', value: 'hard' },
];

const QUESTION_COUNTS = [5, 10, 15] as const;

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
    description: 'A relaxed cultural tour across all difficulty levels.',
    accent: '#EC4899',
  },
];

export function QuizHubScreen() {
  const theme = useAppTheme();
  const { contentMaxWidth, gridColumns } = useResponsiveLayout();
  const { startQuiz } = useQuizStore();
  const { dueReviewCount } = useSmartInsights();

  const [selectedCategory, setSelectedCategory] = useState<CategoryId | 'mixed'>('mixed');
  const [selectedTopic, setSelectedTopic] = useState<string | 'all'>('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty | 'all'>('all');
  const [selectedCount, setSelectedCount] = useState<number>(5);

  const availableTopics = useMemo(() => {
    const base = getFilteredQuestions(selectedCategory, selectedDifficulty, 'all');
    const tagSet = new Set<string>();
    base.forEach((q) => q.tags.forEach((t) => tagSet.add(t)));
    return Array.from(tagSet).sort();
  }, [selectedCategory, selectedDifficulty]);

  const matchingQuestions = useMemo(
    () => getFilteredQuestions(selectedCategory, selectedDifficulty, selectedTopic),
    [selectedCategory, selectedDifficulty, selectedTopic]
  );

  const availableCount = matchingQuestions.length;
  const effectiveLaunchCount = Math.min(selectedCount, availableCount);

  const handleCategoryChange = (cat: CategoryId | 'mixed') => {
    setSelectedCategory(cat);
    setSelectedTopic('all');
  };

  return (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={[styles.scrollContent, { alignItems: 'center' }]}
    >
      <View style={[styles.container, { maxWidth: contentMaxWidth, width: '100%' }]}>
        <FadeInView delay={0}>
          <Text style={[TYPOGRAPHY.eyebrow, { color: theme.gold }]}>QUIZ BUILDER</Text>
          <Text style={[TYPOGRAPHY.h1, { color: theme.text }]}>Quiz Selection</Text>
          <Text style={[TYPOGRAPHY.caption, { color: theme.textMuted }]}>
            Choose category, topic, difficulty & question count — results are revealed after completing all questions
          </Text>
        </FadeInView>

        <FadeInView delay={60}>
          <AppCard elevated style={styles.builderCard}>
            <Text style={[TYPOGRAPHY.eyebrow, { color: theme.primary }]}>1. CATEGORY</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chipRow}
            >
              <Pressable
                onPress={() => handleCategoryChange('mixed')}
                style={[
                  styles.chip,
                  getWebGlassStyle(12),
                  {
                    backgroundColor:
                      selectedCategory === 'mixed' ? theme.primarySoft : theme.glassSurface,
                    borderColor:
                      selectedCategory === 'mixed' ? theme.primary : theme.glassBorder,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.chipText,
                    { color: selectedCategory === 'mixed' ? theme.primary : theme.textMuted },
                  ]}
                >
                  All Categories
                </Text>
              </Pressable>

              {QUIZ_CATEGORIES.map((cat) => {
                const active = selectedCategory === cat.id;
                return (
                  <Pressable
                    key={cat.id}
                    onPress={() => handleCategoryChange(cat.id)}
                    style={[
                      styles.chip,
                      getWebGlassStyle(12),
                      {
                        backgroundColor: active ? theme.primarySoft : theme.glassSurface,
                        borderColor: active ? theme.primary : theme.glassBorder,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        { color: active ? theme.primary : theme.textMuted },
                      ]}
                    >
                      {cat.icon} {cat.title}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            <Text style={[TYPOGRAPHY.eyebrow, { color: theme.primary }]}>2. TOPIC TAG</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chipRow}
            >
              <Pressable
                onPress={() => setSelectedTopic('all')}
                style={[
                  styles.chip,
                  {
                    backgroundColor:
                      selectedTopic === 'all' ? theme.primarySoft : theme.glassSurface,
                    borderColor:
                      selectedTopic === 'all' ? theme.primary : theme.glassBorder,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.chipText,
                    { color: selectedTopic === 'all' ? theme.primary : theme.textMuted },
                  ]}
                >
                  All Topics
                </Text>
              </Pressable>
              {availableTopics.map((tag) => {
                const active = selectedTopic === tag;
                return (
                  <Pressable
                    key={tag}
                    onPress={() => setSelectedTopic(tag)}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: active ? theme.primarySoft : theme.glassSurface,
                        borderColor: active ? theme.primary : theme.glassBorder,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        { color: active ? theme.primary : theme.textMuted },
                      ]}
                    >
                      #{tag}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            <Text style={[TYPOGRAPHY.eyebrow, { color: theme.primary }]}>3. DIFFICULTY</Text>
            <View style={styles.rowWrap}>
              {DIFFICULTIES.map((diff) => {
                const active = selectedDifficulty === diff.value;
                return (
                  <Pressable
                    key={diff.value}
                    onPress={() => setSelectedDifficulty(diff.value)}
                    style={[
                      styles.segmentBtn,
                      {
                        backgroundColor: active ? theme.primarySoft : theme.glassSurface,
                        borderColor: active ? theme.primary : theme.glassBorder,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        { color: active ? theme.primary : theme.textMuted },
                      ]}
                    >
                      {diff.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <View style={styles.countHeader}>
              <Text style={[TYPOGRAPHY.eyebrow, { color: theme.primary }]}>
                4. QUESTION COUNT
              </Text>
              <Text style={[TYPOGRAPHY.caption, { color: theme.gold }]}>
                {availableCount} available
              </Text>
            </View>

            <View style={styles.rowWrap}>
              {QUESTION_COUNTS.map((count) => {
                const isAvailable = availableCount >= count;
                const active = selectedCount === count;
                return (
                  <Pressable
                    key={count}
                    disabled={!isAvailable}
                    onPress={() => setSelectedCount(count)}
                    style={[
                      styles.segmentBtn,
                      {
                        backgroundColor: active
                          ? theme.primarySoft
                          : theme.glassSurface,
                        borderColor: active ? theme.primary : theme.glassBorder,
                        opacity: isAvailable ? 1 : 0.4,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        { color: active ? theme.primary : theme.textMuted },
                      ]}
                    >
                      {count} Qs
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <PrimaryButton
              disabled={availableCount === 0}
              label={
                availableCount === 0
                  ? 'No Questions Match This Filter'
                  : `Start ${effectiveLaunchCount}-Question Quiz →`
              }
              onPress={() =>
                startQuiz(
                  'standard',
                  selectedCategory,
                  selectedDifficulty,
                  effectiveLaunchCount,
                  selectedTopic
                )
              }
            />
          </AppCard>
        </FadeInView>

        <FadeInView delay={140}>
          <Text style={[TYPOGRAPHY.h2, { color: theme.text }]}>Smart Modes</Text>
        </FadeInView>

        <View style={[styles.grid, gridColumns === 2 && styles.gridTwoCol]}>
          {QUIZ_MODES.map((item, idx) => (
            <FadeInView
              key={item.mode}
              delay={180 + idx * 45}
              style={gridColumns === 2 ? styles.gridHalf : styles.gridFull}
            >
              <AppCard
                onPress={() => startQuiz(item.mode, 'mixed', 'all', 5)}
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
  builderCard: {
    gap: SPACING.sm,
  },
  chipRow: {
    gap: 8,
    paddingVertical: 2,
  },
  chip: {
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    paddingHorizontal: 13,
    paddingVertical: 7,
  },
  chipText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  rowWrap: {
    flexDirection: 'row',
    gap: 8,
  },
  segmentBtn: {
    flex: 1,
    alignItems: 'center',
    borderRadius: RADIUS.md,
    borderWidth: 1,
    paddingVertical: 10,
  },
  countHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
});
