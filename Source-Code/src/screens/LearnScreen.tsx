import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { RADIUS, SPACING, TYPOGRAPHY, getWebGlassStyle } from '../app/theme';
import { AppCard, FadeInView, PrimaryButton } from '../components';
import { LEARNING_GUIDES, QUESTION_BANK, QUIZ_CATEGORIES } from '../data';
import { useAppTheme, useResponsiveLayout } from '../hooks';
import { useQuizStore } from '../stores';
import { CategoryId } from '../types';

export function LearnScreen() {
  const theme = useAppTheme();
  const { contentMaxWidth } = useResponsiveLayout();
  const { startQuiz } = useQuizStore();

  const [selectedCategory, setSelectedCategory] = useState<CategoryId | 'all'>('indian_culture');
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});

  const visibleGuides = useMemo(() => {
    if (selectedCategory === 'all') return LEARNING_GUIDES;
    return LEARNING_GUIDES.filter((g) => g.categoryId === selectedCategory);
  }, [selectedCategory]);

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
          <Text style={[TYPOGRAPHY.eyebrow, { color: theme.gold }]}>CULTURAL ENCYCLOPEDIA</Text>
          <Text style={[TYPOGRAPHY.h1, { color: theme.text }]}>Learn & Explore</Text>
          <Text style={[TYPOGRAPHY.caption, { color: theme.textMuted }]}>
            Introductions, historical facts, real examples & interactive flashcards across all 10 categories
          </Text>
        </FadeInView>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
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
              All 10 Categories
            </Text>
          </Pressable>
        </ScrollView>

        {visibleGuides.map((guide, gIdx) => {
          const category = QUIZ_CATEGORIES.find((c) => c.id === guide.categoryId);
          return (
            <FadeInView key={guide.categoryId} delay={Math.min(gIdx * 40, 200)}>
              <AppCard elevated style={[styles.guideCard, { borderColor: theme.glassHighlight }]}>
                <View style={styles.cardHeader}>
                  <Text style={[TYPOGRAPHY.h2, { color: theme.text }]}>
                    {category?.icon} {category?.title}
                  </Text>
                  <View style={[styles.regionPill, { backgroundColor: theme.primarySoft }]}>
                    <Text style={[styles.regionText, { color: theme.primary }]}>
                      {category?.regionTag}
                    </Text>
                  </View>
                </View>

                <Text style={[TYPOGRAPHY.eyebrow, { color: theme.primary }]}>INTRODUCTION</Text>
                <Text style={[TYPOGRAPHY.body, { color: theme.text }]}>
                  {guide.introduction}
                </Text>

                <Text style={[TYPOGRAPHY.eyebrow, { color: theme.primary, marginTop: 4 }]}>
                  HISTORICAL FACTS
                </Text>
                <View style={styles.factsList}>
                  {guide.historicalFacts.map((fact) => (
                    <View key={fact} style={styles.factRow}>
                      <Text style={[styles.bullet, { color: theme.gold }]}>•</Text>
                      <Text style={[TYPOGRAPHY.caption, styles.factText, { color: theme.textMuted }]}>
                        {fact}
                      </Text>
                    </View>
                  ))}
                </View>

                <Text style={[TYPOGRAPHY.eyebrow, { color: theme.primary, marginTop: 4 }]}>
                  KEY EXAMPLES
                </Text>
                <View style={styles.examplesRow}>
                  {guide.examples.map((ex) => (
                    <View
                      key={ex}
                      style={[
                        styles.exampleChip,
                        { backgroundColor: theme.glassSurface, borderColor: theme.glassBorder },
                      ]}
                    >
                      <Text style={[styles.exampleText, { color: theme.text }]}>{ex}</Text>
                    </View>
                  ))}
                </View>

                <View style={[styles.didYouKnowBox, { backgroundColor: theme.goldSoft }]}>
                  <Text style={[TYPOGRAPHY.eyebrow, { color: theme.gold }]}>DID YOU KNOW?</Text>
                  <Text style={[TYPOGRAPHY.caption, { color: theme.text }]}>
                    {guide.didYouKnow}
                  </Text>
                </View>
              </AppCard>
            </FadeInView>
          );
        })}

        <Text style={[TYPOGRAPHY.h2, { color: theme.text, marginTop: SPACING.xs }]}>
          Interactive Study Flashcards
        </Text>

        {filteredItems.map((item, idx) => {
          const isRevealed = Boolean(revealedIds[item.id]);
          const category = QUIZ_CATEGORIES.find((c) => c.id === item.categoryId);

          return (
            <FadeInView key={item.id} delay={Math.min(idx * 35, 240)}>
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
                    Tap card to reveal answer & cultural note →
                  </Text>
                )}
              </AppCard>
            </FadeInView>
          );
        })}

        <PrimaryButton
          label={
            selectedCategory === 'all'
              ? 'Practice All 10 Categories'
              : 'Quiz This Category Now →'
          }
          onPress={() =>
            startQuiz(
              'smart_adaptive',
              selectedCategory === 'all' ? 'mixed' : selectedCategory
            )
          }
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
  guideCard: {
    gap: SPACING.sm,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  regionPill: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: RADIUS.pill,
  },
  regionText: {
    fontSize: 11,
    fontWeight: '800',
  },
  factsList: {
    gap: 6,
  },
  factRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'flex-start',
  },
  bullet: {
    fontSize: 14,
    fontWeight: '900',
    lineHeight: 18,
  },
  factText: {
    flex: 1,
    lineHeight: 18,
  },
  examplesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  exampleChip: {
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  exampleText: {
    fontSize: 12,
    fontWeight: '700',
  },
  didYouKnowBox: {
    borderRadius: RADIUS.md,
    padding: 12,
    gap: 4,
    marginTop: 4,
  },
  studyCard: {
    gap: SPACING.sm,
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
