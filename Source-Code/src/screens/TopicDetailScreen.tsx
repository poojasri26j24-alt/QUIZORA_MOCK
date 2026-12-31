import React, { useEffect, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { RADIUS, SPACING, TYPOGRAPHY, getWebGlassStyle } from '../theme/theme';
import { AppCard, FadeInView, PrimaryButton, ProgressBar } from '../components';
import { getCategories, getLearningGuides, getQuestions } from '../services';
import { useAppTheme, useResponsiveLayout } from '../hooks';
import { useQuizStore } from '../stores';
import { CategoryId } from '../types';

interface TopicDetailScreenProps {
  categoryId: CategoryId;
}

export function TopicDetailScreen({ categoryId }: TopicDetailScreenProps) {
  const theme = useAppTheme();
  const { contentMaxWidth } = useResponsiveLayout();
  const router = useRouter();
  const {
    state,
    startQuiz,
    toggleBookmark,
    toggleFavoriteCategory,
    toggleCompletedCategory,
    recordViewedCategory,
  } = useQuizStore();

  const [imageError, setImageError] = useState(false);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});

  const categories = getCategories();
  const guides = getLearningGuides();
  const allQuestions = getQuestions();
  const currentIndex = categories.findIndex((c) => c.id === categoryId);
  const safeIndex = currentIndex >= 0 ? currentIndex : 0;
  const category = categories[safeIndex];
  const guide = guides.find((g) => g.categoryId === category.id) ?? guides[0];
  const questions = allQuestions.filter((q) => q.categoryId === category.id);

  const prevCategory =
    categories[(safeIndex - 1 + categories.length) % categories.length];
  const nextCategory =
    categories[(safeIndex + 1) % categories.length];

  const isFav = state.favoriteCategoryIds.includes(category.id);
  const isCompleted = state.completedCategoryIds.includes(category.id);
  const completedCount = state.completedCategoryIds.length;
  const completionRatio = completedCount / categories.length;

  useEffect(() => {
    setImageError(false);
    recordViewedCategory(category.id);
  }, [category.id, recordViewedCategory]);

  return (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={[styles.scrollContent, { alignItems: 'center' }]}
    >
      <View style={[styles.container, { maxWidth: contentMaxWidth, width: '100%' }]}>
        <View style={styles.topNav}>
          <Pressable
            onPress={() => router.back()}
            style={[
              styles.navPill,
              getWebGlassStyle(12),
              { backgroundColor: theme.glassSurface, borderColor: theme.glassBorder },
            ]}
          >
            <Text style={[styles.navText, { color: theme.text }]}>← Back</Text>
          </Pressable>

          <View style={styles.topActions}>
            <Pressable
              onPress={() => toggleFavoriteCategory(category.id)}
              style={[
                styles.navPill,
                getWebGlassStyle(12),
                {
                  backgroundColor: isFav ? theme.dangerSoft : theme.glassSurface,
                  borderColor: isFav ? theme.danger : theme.glassBorder,
                },
              ]}
            >
              <Text style={[styles.navText, { color: isFav ? theme.danger : theme.textMuted }]}>
                {isFav ? '♥ Favourited' : '♡ Favourite'}
              </Text>
            </Pressable>
          </View>
        </View>

        <FadeInView delay={0}>
          <AppCard elevated style={styles.heroCard}>
            <View
              style={[
                styles.heroImageBox,
                { backgroundColor: `${category.accentColor}22` },
              ]}
            >
              {!imageError ? (
                <Image
                  source={{ uri: category.imageUrl }}
                  style={styles.heroImage}
                  resizeMode="cover"
                  onError={() => setImageError(true)}
                />
              ) : (
                <View style={styles.fallbackHero}>
                  <Text style={styles.fallbackEmoji}>{category.icon}</Text>
                  <Text style={[TYPOGRAPHY.caption, { color: theme.textMuted }]}>
                    {category.regionTag} Cultural Heritage
                  </Text>
                </View>
              )}
              <View style={[styles.regionBadge, { backgroundColor: theme.surfaceElevated }]}>
                <Text style={[TYPOGRAPHY.eyebrow, { color: theme.primary }]}>
                  {category.icon} {category.regionTag}
                </Text>
              </View>
            </View>

            <View style={styles.heroBody}>
              <Text style={[TYPOGRAPHY.h1, { color: theme.text }]}>{category.title}</Text>
              <Text style={[TYPOGRAPHY.caption, { color: theme.textMuted }]}>
                {category.subtitle}
              </Text>

              <View style={styles.completionBarBox}>
                <View style={styles.completionHeader}>
                  <Text style={[TYPOGRAPHY.caption, { color: theme.textMuted }]}>
                    Overall Course Completion ({completedCount}/{categories.length} Topics)
                  </Text>
                  <Text style={[styles.completionPct, { color: theme.success }]}>
                    {Math.round(completionRatio * 100)}%
                  </Text>
                </View>
                <ProgressBar progress={completionRatio} color={theme.success} />
              </View>

              <PrimaryButton
                label={isCompleted ? 'Completed ✓ (Tap to Undo)' : 'Mark Topic as Completed ✓'}
                variant={isCompleted ? 'secondary' : 'outline'}
                onPress={() => toggleCompletedCategory(category.id)}
              />
            </View>
          </AppCard>
        </FadeInView>

        <FadeInView delay={60}>
          <AppCard elevated style={styles.sectionCard}>
            <Text style={[TYPOGRAPHY.eyebrow, { color: theme.primary }]}>
              CULTURAL EXPLANATION
            </Text>
            <Text style={[TYPOGRAPHY.body, { color: theme.text }]}>{guide.introduction}</Text>

            <Text style={[TYPOGRAPHY.eyebrow, { color: theme.primary, marginTop: SPACING.xs }]}>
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

            <Text style={[TYPOGRAPHY.eyebrow, { color: theme.primary, marginTop: SPACING.xs }]}>
              EXAMPLES & LANDMARKS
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
              <Text style={[TYPOGRAPHY.caption, { color: theme.text }]}>{guide.didYouKnow}</Text>
            </View>
          </AppCard>
        </FadeInView>

        <FadeInView delay={120}>
          <Text style={[TYPOGRAPHY.h2, { color: theme.text }]}>
            Key Questions ({questions.length})
          </Text>
        </FadeInView>

        {questions.map((item) => {
          const isRevealed = Boolean(revealedIds[item.id]);
          const isBookmarked = state.bookmarkedQuestionIds.includes(item.id);
          return (
            <AppCard
              key={item.id}
              onPress={() => setRevealedIds((p) => ({ ...p, [item.id]: !p[item.id] }))}
              style={styles.questionCard}
            >
              <View style={styles.qHeader}>
                <Text style={[TYPOGRAPHY.eyebrow, { color: category.accentColor }]}>
                  {item.difficulty.toUpperCase()}
                </Text>
                <Pressable
                  onPress={() => toggleBookmark(item.id)}
                  style={[
                    styles.bookmarkBtn,
                    {
                      backgroundColor: isBookmarked ? theme.primarySoft : theme.glassSurface,
                      borderColor: isBookmarked ? theme.primary : theme.glassBorder,
                    },
                  ]}
                >
                  <Text style={{ color: isBookmarked ? theme.primary : theme.textMuted, fontSize: 11, fontWeight: '800' }}>
                    {isBookmarked ? '🔖 Saved' : 'Bookmark'}
                  </Text>
                </Pressable>
              </View>
              <Text style={[styles.qPrompt, { color: theme.text }]}>{item.prompt}</Text>
              {isRevealed ? (
                <View style={[styles.answerBox, { backgroundColor: theme.primarySoft }]}>
                  <Text style={[styles.answerTitle, { color: theme.primary }]}>
                    {item.options[item.correctIndex]}
                  </Text>
                  <Text style={[TYPOGRAPHY.caption, { color: theme.text }]}>
                    {item.explanation}
                  </Text>
                </View>
              ) : (
                <Text style={[styles.tapHint, { color: theme.primary }]}>
                  Tap to reveal answer & explanation →
                </Text>
              )}
            </AppCard>
          );
        })}

        <PrimaryButton
          label={`Quiz ${category.title} Now →`}
          onPress={() => startQuiz('smart_adaptive', category.id)}
        />

        <View style={styles.relatedSection}>
          <Text style={[TYPOGRAPHY.h2, { color: theme.text }]}>Related Topics</Text>
          <View style={styles.relatedRow}>
            {guide.relatedCategoryIds.map((relId) => {
              const rel = categories.find((c) => c.id === relId);
              if (!rel) return null;
              return (
                <Pressable
                  key={rel.id}
                  onPress={() => router.replace(`/topic/${rel.id}`)}
                  style={[
                    styles.relatedChip,
                    getWebGlassStyle(12),
                    { backgroundColor: theme.glassSurface, borderColor: theme.glassBorder },
                  ]}
                >
                  <Text style={[styles.relatedText, { color: theme.text }]}>
                    {rel.icon} {rel.title} →
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.prevNextRow}>
          <View style={{ flex: 1 }}>
            <PrimaryButton
              label={`← ${prevCategory.title}`}
              variant="outline"
              onPress={() => router.replace(`/topic/${prevCategory.id}`)}
            />
          </View>
          <View style={{ flex: 1 }}>
            <PrimaryButton
              label={`${nextCategory.title} →`}
              variant="secondary"
              onPress={() => router.replace(`/topic/${nextCategory.id}`)}
            />
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    padding: SPACING.md,
    paddingBottom: SPACING.xl,
  },
  container: {
    gap: SPACING.md,
  },
  topNav: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  topActions: {
    flexDirection: 'row',
    gap: 8,
  },
  navPill: {
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  navText: {
    fontSize: 13,
    fontWeight: '700',
  },
  heroCard: {
    padding: 0,
    overflow: 'hidden',
  },
  heroImageBox: {
    height: 190,
    width: '100%',
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  fallbackHero: {
    alignItems: 'center',
    gap: 6,
  },
  fallbackEmoji: {
    fontSize: 54,
  },
  regionBadge: {
    position: 'absolute',
    bottom: 12,
    left: 12,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
  heroBody: {
    padding: SPACING.md,
    gap: SPACING.sm,
  },
  completionBarBox: {
    gap: 6,
    marginVertical: 4,
  },
  completionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  completionPct: {
    fontSize: 12.5,
    fontWeight: '800',
  },
  sectionCard: {
    gap: SPACING.sm,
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
  questionCard: {
    gap: SPACING.sm,
  },
  qHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  bookmarkBtn: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
  },
  qPrompt: {
    fontSize: 15,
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
  relatedSection: {
    gap: SPACING.sm,
  },
  relatedRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  relatedChip: {
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  relatedText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  prevNextRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginTop: SPACING.xs,
  },
});
