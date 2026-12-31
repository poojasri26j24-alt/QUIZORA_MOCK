import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { RADIUS, SPACING, TYPOGRAPHY, getWebGlassStyle } from '../theme/theme';
import { AppCard, FadeInView, PrimaryButton, SearchBar } from '../components';
import { getCategories, getLearningGuides, getQuestions } from '../services';
import { useAppTheme, useResponsiveLayout } from '../hooks';
import { useQuizStore } from '../stores';
import { CategoryId } from '../types';

type FilterMode = CategoryId | 'all' | 'bookmarked' | 'favorites';

export function LearnScreen() {
  const theme = useAppTheme();
  const router = useRouter();
  const { contentMaxWidth } = useResponsiveLayout();
  const {
    state,
    startQuiz,
    toggleBookmark,
    toggleFavoriteCategory,
    recordViewedCategory,
  } = useQuizStore();

  const [selectedFilter, setSelectedFilter] = useState<FilterMode>('indian_culture');
  const [searchQuery, setSearchQuery] = useState('');
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const handleSelectFilter = (filter: FilterMode) => {
    setSelectedFilter(filter);
    if (
      filter !== 'all' &&
      filter !== 'bookmarked' &&
      filter !== 'favorites'
    ) {
      recordViewedCategory(filter);
    }
  };

  const visibleGuides = useMemo(() => {
    let list = getLearningGuides();
    if (selectedFilter === 'favorites') {
      list = list.filter((g) => state.favoriteCategoryIds.includes(g.categoryId));
    } else if (selectedFilter === 'bookmarked') {
      list = [];
    } else if (selectedFilter !== 'all') {
      list = list.filter((g) => g.categoryId === selectedFilter);
    }

    if (!normalizedQuery) return list;
    return list.filter((guide) => {
      const cat = getCategories().find((c) => c.id === guide.categoryId);
      const haystack = [
        cat?.title ?? '',
        guide.introduction,
        guide.didYouKnow,
        ...guide.historicalFacts,
        ...guide.examples,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [normalizedQuery, selectedFilter, state.favoriteCategoryIds]);

  const filteredItems = useMemo(() => {
    let list = getQuestions();
    if (selectedFilter === 'bookmarked') {
      list = list.filter((q) => state.bookmarkedQuestionIds.includes(q.id));
    } else if (selectedFilter === 'favorites') {
      list = list.filter((q) => state.favoriteCategoryIds.includes(q.categoryId));
    } else if (selectedFilter !== 'all') {
      list = list.filter((q) => q.categoryId === selectedFilter);
    }

    if (!normalizedQuery) return list;
    return list.filter((q) => {
      const cat = getCategories().find((c) => c.id === q.categoryId);
      const haystack = [
        cat?.title ?? '',
        q.prompt,
        q.explanation,
        ...q.options,
        ...q.tags,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [
    normalizedQuery,
    selectedFilter,
    state.bookmarkedQuestionIds,
    state.favoriteCategoryIds,
  ]);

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
          <Text style={[TYPOGRAPHY.h1, { color: theme.text }]}>Learn & Search</Text>
          <Text style={[TYPOGRAPHY.caption, { color: theme.textMuted }]}>
            Instant search, favourites, bookmarks & recently viewed cultural pathways
          </Text>
        </FadeInView>

        <SearchBar value={searchQuery} onChangeText={setSearchQuery} />

        {state.recentlyViewedCategoryIds.length > 0 && (
          <View style={styles.recentSection}>
            <Text style={[TYPOGRAPHY.eyebrow, { color: theme.textMuted }]}>
              RECENTLY VIEWED
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filterRow}
            >
              {state.recentlyViewedCategoryIds.map((catId) => {
                const cat = getCategories().find((c) => c.id === catId);
                if (!cat) return null;
                return (
                  <Pressable
                    key={catId}
                    onPress={() => handleSelectFilter(catId)}
                    style={[
                      styles.recentChip,
                      { backgroundColor: theme.goldSoft, borderColor: theme.glassBorder },
                    ]}
                  >
                    <Text style={[styles.recentText, { color: theme.gold }]}>
                      {cat.icon} {cat.title}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        )}

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          <Pressable
            onPress={() => handleSelectFilter('bookmarked')}
            style={[
              styles.filterChip,
              getWebGlassStyle(12),
              {
                backgroundColor:
                  selectedFilter === 'bookmarked' ? theme.primarySoft : theme.glassSurface,
                borderColor:
                  selectedFilter === 'bookmarked' ? theme.primary : theme.glassBorder,
              },
            ]}
          >
            <Text
              style={[
                styles.filterText,
                { color: selectedFilter === 'bookmarked' ? theme.primary : theme.textMuted },
              ]}
            >
              🔖 Bookmarked ({state.bookmarkedQuestionIds.length})
            </Text>
          </Pressable>

          <Pressable
            onPress={() => handleSelectFilter('favorites')}
            style={[
              styles.filterChip,
              getWebGlassStyle(12),
              {
                backgroundColor:
                  selectedFilter === 'favorites' ? theme.primarySoft : theme.glassSurface,
                borderColor:
                  selectedFilter === 'favorites' ? theme.primary : theme.glassBorder,
              },
            ]}
          >
            <Text
              style={[
                styles.filterText,
                { color: selectedFilter === 'favorites' ? theme.primary : theme.textMuted },
              ]}
            >
              ♥ Favourites ({state.favoriteCategoryIds.length})
            </Text>
          </Pressable>

          <Pressable
            onPress={() => handleSelectFilter('all')}
            style={[
              styles.filterChip,
              getWebGlassStyle(12),
              {
                backgroundColor:
                  selectedFilter === 'all' ? theme.primarySoft : theme.glassSurface,
                borderColor:
                  selectedFilter === 'all' ? theme.primary : theme.glassBorder,
              },
            ]}
          >
            <Text
              style={[
                styles.filterText,
                { color: selectedFilter === 'all' ? theme.primary : theme.textMuted },
              ]}
            >
              All {getCategories().length} Topics
            </Text>
          </Pressable>

          {getCategories().map((cat) => {
            const active = selectedFilter === cat.id;
            return (
              <Pressable
                key={cat.id}
                onPress={() => handleSelectFilter(cat.id)}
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

        {visibleGuides.map((guide, gIdx) => {
          const category = getCategories().find((c) => c.id === guide.categoryId);
          const isFav = state.favoriteCategoryIds.includes(guide.categoryId);

          return (
            <FadeInView key={guide.categoryId} delay={Math.min(gIdx * 40, 200)}>
              <AppCard elevated style={[styles.guideCard, { borderColor: theme.glassHighlight }]}>
                <View style={styles.cardHeader}>
                  <Text style={[TYPOGRAPHY.h2, { color: theme.text, flex: 1 }]}>
                    {category?.icon} {category?.title}
                  </Text>
                  <Pressable
                    onPress={() => toggleFavoriteCategory(guide.categoryId)}
                    style={[
                      styles.iconActionPill,
                      {
                        backgroundColor: isFav ? theme.dangerSoft : theme.glassSurface,
                        borderColor: isFav ? theme.danger : theme.glassBorder,
                      },
                    ]}
                  >
                    <Text style={{ color: isFav ? theme.danger : theme.textMuted, fontSize: 12, fontWeight: '800' }}>
                      {isFav ? '♥ Favourited' : '♡ Favourite'}
                    </Text>
                  </Pressable>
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

                <PrimaryButton
                  label={
                    state.completedCategoryIds.includes(guide.categoryId)
                      ? 'Open Full Topic Guide (Completed ✓) →'
                      : 'Open Full Topic Guide & Cultural Images →'
                  }
                  variant="outline"
                  onPress={() => router.push(`/topic/${guide.categoryId}`)}
                />
              </AppCard>
            </FadeInView>
          );
        })}

        <Text style={[TYPOGRAPHY.h2, { color: theme.text, marginTop: SPACING.xs }]}>
          Study Flashcards ({filteredItems.length})
        </Text>

        {filteredItems.length === 0 && (
          <AppCard>
            <Text style={[TYPOGRAPHY.body, { color: theme.textMuted, textAlign: 'center' }]}>
              No matching flashcards found. Try clearing your search or switching filters.
            </Text>
          </AppCard>
        )}

        {filteredItems.map((item, idx) => {
          const isRevealed = Boolean(revealedIds[item.id]);
          const isBookmarked = state.bookmarkedQuestionIds.includes(item.id);
          const category = getCategories().find((c) => c.id === item.categoryId);

          return (
            <FadeInView key={item.id} delay={Math.min(idx * 35, 240)}>
              <AppCard onPress={() => toggleReveal(item.id)} style={styles.studyCard}>
                <View style={styles.cardHeader}>
                  <Text style={[TYPOGRAPHY.eyebrow, { color: category?.accentColor ?? theme.primary }]}>
                    {category?.icon} {category?.title} • {item.difficulty.toUpperCase()}
                  </Text>
                  <Pressable
                    onPress={() => toggleBookmark(item.id)}
                    style={[
                      styles.iconActionPill,
                      {
                        backgroundColor: isBookmarked ? theme.primarySoft : theme.glassSurface,
                        borderColor: isBookmarked ? theme.primary : theme.glassBorder,
                      },
                    ]}
                  >
                    <Text style={{ color: isBookmarked ? theme.primary : theme.textMuted, fontSize: 11.5, fontWeight: '800' }}>
                      {isBookmarked ? '🔖 Saved' : 'Bookmark'}
                    </Text>
                  </Pressable>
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
            selectedFilter === 'all' ||
            selectedFilter === 'bookmarked' ||
            selectedFilter === 'favorites'
              ? 'Practice All 10 Categories'
              : 'Quiz This Category Now →'
          }
          onPress={() =>
            startQuiz(
              'smart_adaptive',
              selectedFilter === 'all' ||
                selectedFilter === 'bookmarked' ||
                selectedFilter === 'favorites'
                ? 'mixed'
                : selectedFilter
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
  recentSection: {
    gap: 6,
  },
  recentChip: {
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  recentText: {
    fontSize: 12,
    fontWeight: '700',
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
  iconActionPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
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
