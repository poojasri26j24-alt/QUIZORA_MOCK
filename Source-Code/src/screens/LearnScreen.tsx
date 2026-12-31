import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { RADIUS, SPACING, TYPOGRAPHY, getWebGlassStyle } from '../app/theme';
import { AppCard, FadeInView, PrimaryButton } from '../components';
import { QUESTION_BANK, QUIZ_CATEGORIES } from '../data';
import { useAppTheme, useResponsiveLayout } from '../hooks';
import { useQuizStore } from '../stores';
import { CategoryId } from '../types';

export function LearnScreen() {
  const theme = useAppTheme();
  const { contentMaxWidth } = useResponsiveLayout();
  const { startQuiz } = useQuizStore();

  const [selectedCategory, setSelectedCategory] = useState<CategoryId | 'all'>('all');
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});

  const filteredItems = useMemo(() => {
    if (selectedCategory === 'all') return QUESTION_BANK;
    return QUESTION_BANK.filter((q) => q.categoryId === selectedCategory);
  }, [selectedCategory]);

  const toggleReveal = (id: string) => {
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={[styles.scrollContent, { alignItems: 'center' }]}
    >
      <View style={[styles.container, { maxWidth: contentMaxWidth, width: '100%' }]}>
        <FadeInView delay={0}>
          <Text style={[TYPOGRAPHY.eyebrow, { color: theme.gold }]}>CULTURAL LIBRARY</Text>
          <Text style={[TYPOGRAPHY.h1, { color: theme.text }]}>Learn & Study</Text>
          <Text style={[TYPOGRAPHY.caption, { color: theme.textMuted }]}>
            Tap any cultural card to reveal its insight note before testing yourself
          </Text>
        </FadeInView>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          <Pressable
            onPress={() => setSelectedCategory('all')}
            style={[
              styles.filterChip,
              getWebGlassStyle(12),
              {
                backgroundColor:
                  selectedCategory === 'all' ? theme.primarySoft : theme.glassSurface,
                borderColor:
                  selectedCategory === 'all' ? theme.primary : theme.glassBorder,
              },
            ]}
          >
            <Text
              style={[
                styles.filterText,
                { color: selectedCategory === 'all' ? theme.primary : theme.textMuted },
              ]}
            >
              All Pathways
            </Text>
          </Pressable>

          {QUIZ_CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <Pressable
                key={cat.id}
                onPress={() => setSelectedCategory(cat.id)}
                style={[
                  styles.filterChip,
                  getWebGlassStyle(12),
                  {
                    backgroundColor: active ? theme.primarySoft : theme.glassSurface,
                    borderColor: active ? theme.primary : theme.glassBorder,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.filterText,
                    { color: active ? theme.primary : theme.textMuted },
                  ]}
                >
                  {cat.icon} {cat.title}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {filteredItems.map((item, idx) => {
          const isRevealed = Boolean(revealedIds[item.id]);
          const category = QUIZ_CATEGORIES.find((c) => c.id === item.categoryId);

          return (
            <FadeInView key={item.id} delay={Math.min(idx * 40, 280)}>
              <AppCard onPress={() => toggleReveal(item.id)} style={styles.studyCard}>
                <View style={styles.cardHeader}>
                  <Text style={[TYPOGRAPHY.eyebrow, { color: category?.accentColor ?? theme.primary }]}>
                    {category?.icon} {category?.title}
                  </Text>
                  <Text style={[styles.diffBadge, { color: theme.textMuted }]}>
                    {item.difficulty.toUpperCase()}
                  </Text>
                </View>

                <Text style={[styles.prompt, { color: theme.text }]}>{item.prompt}</Text>

                {isRevealed ? (
                  <View style={[styles.answerBox, { backgroundColor: theme.primarySoft }]}>
                    <Text style={[styles.answerTitle, { color: theme.primary }]}>
                      Answer: {item.options[item.correctIndex]}
                    </Text>
                    <Text style={[TYPOGRAPHY.caption, { color: theme.text }]}>
                      {item.explanation}
                    </Text>
                  </View>
                ) : (
                  <Text style={[styles.tapHint, { color: theme.primary }]}>
                    Tap card to reveal cultural answer & note →
                  </Text>
                )}
              </AppCard>
            </FadeInView>
          );
        })}

        <PrimaryButton
          label={
            selectedCategory === 'all'
              ? 'Practice All Pathways'
              : 'Quiz This Pathway Now'
          }
          onPress={() => startQuiz('smart_adaptive', selectedCategory === 'all' ? 'mixed' : selectedCategory)}
        />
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
  filterRow: {
    gap: 8,
    paddingVertical: 2,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
  },
  filterText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  studyCard: {
    gap: SPACING.sm,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  diffBadge: {
    fontSize: 10.5,
    fontWeight: '800',
  },
  prompt: {
    fontSize: 15.5,
    fontWeight: '700',
    lineHeight: 22,
  },
  answerBox: {
    borderRadius: RADIUS.md,
    padding: 12,
    gap: 4,
  },
  answerTitle: {
    fontSize: 13.5,
    fontWeight: '800',
  },
  tapHint: {
    fontSize: 12,
    fontWeight: '700',
  },
});
