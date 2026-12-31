import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { RADIUS, SPACING, TYPOGRAPHY } from '../theme/theme';
import { AppCard, FadeInView, PrimaryButton, StatPill } from '../components';
import { ACHIEVEMENT_BADGES } from '../data';
import { useAppTheme, useResponsiveLayout, useSmartInsights } from '../hooks';
import { getCategories, getQuestions } from '../services';
import { useQuizStore } from '../stores';
import { ThemePreference } from '../types';
import { formatDuration } from '../utils';

const THEME_OPTIONS: readonly { label: string; value: ThemePreference }[] = [
  { label: 'System', value: 'system' },
  { label: 'Light', value: 'light' },
  { label: 'Dark', value: 'dark' },
];

const AVATAR_OPTIONS = ['✦', '🪔', '🌺', '🏛️', '📜', '🌍', '👑', '🎨'] as const;

export function ProfileScreen() {
  const theme = useAppTheme();
  const router = useRouter();
  const { contentMaxWidth, gridColumns } = useResponsiveLayout();
  const {
    state,
    setThemePreference,
    updateProfile,
    toggleBookmark,
    replayOnboarding,
    resetProgress,
  } = useQuizStore();
  const { overallAccuracy } = useSmartInsights();

  const [isEditing, setIsEditing] = useState(false);
  const [draftName, setDraftName] = useState(state.userProfile.displayName);
  const [draftBio, setDraftBio] = useState(state.userProfile.bio);
  const [draftRegion, setDraftRegion] = useState(state.userProfile.favoriteRegion);
  const [draftAvatar, setDraftAvatar] = useState(state.userProfile.avatarEmoji);

  const explorerRank =
    state.userStats.readinessScore >= 80
      ? 'Cultural Laureate'
      : state.userStats.readinessScore >= 45
        ? 'Heritage Scholar'
        : 'Cultural Explorer';

  const categories = getCategories();
  const bookmarkedQuestions = getQuestions().filter((q) =>
    state.bookmarkedQuestionIds.includes(q.id)
  );

  const handleOpenEdit = () => {
    setDraftName(state.userProfile.displayName);
    setDraftBio(state.userProfile.bio);
    setDraftRegion(state.userProfile.favoriteRegion);
    setDraftAvatar(state.userProfile.avatarEmoji);
    setIsEditing(true);
  };

  const handleSaveProfile = () => {
    updateProfile({
      displayName: draftName.trim() || 'Cultural Explorer',
      bio: draftBio.trim() || 'Discovering world heritage, scripts & living traditions',
      favoriteRegion: draftRegion.trim() || 'India & Global',
      avatarEmoji: draftAvatar,
    });
    setIsEditing(false);
  };

  return (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={[styles.scrollContent, { alignItems: 'center' }]}
    >
      <View style={[styles.container, { maxWidth: contentMaxWidth, width: '100%' }]}>
        <FadeInView delay={0}>
          <AppCard elevated style={styles.profileHero}>
            <View
              style={[
                styles.avatar,
                { backgroundColor: theme.primarySoft, borderColor: theme.glassHighlight },
              ]}
            >
              <Text style={[styles.avatarGlyph, { color: theme.gold }]}>
                {isEditing ? draftAvatar : state.userProfile.avatarEmoji}
              </Text>
            </View>

            {!isEditing ? (
              <>
                <Text style={[TYPOGRAPHY.h1, { color: theme.text }]}>
                  {state.userProfile.displayName}
                </Text>
                <Text style={[TYPOGRAPHY.eyebrow, { color: theme.primary }]}>
                  {explorerRank} • {state.userProfile.favoriteRegion}
                </Text>
                <Text style={[TYPOGRAPHY.caption, styles.bioText, { color: theme.textMuted }]}>
                  {state.userProfile.bio}
                </Text>
                <Text style={[TYPOGRAPHY.caption, { color: theme.gold }]}>
                  ★ {state.userStats.totalPoints} Points • {state.unlockedBadgeIds.length}/
                  {ACHIEVEMENT_BADGES.length} Badges
                </Text>
                <View style={styles.editBtnWrap}>
                  <PrimaryButton label="Edit Profile & Avatar" variant="outline" onPress={handleOpenEdit} />
                </View>
              </>
            ) : (
              <View style={styles.editForm}>
                <Text style={[TYPOGRAPHY.eyebrow, { color: theme.primary }]}>CHOOSE AVATAR</Text>
                <View style={styles.avatarGrid}>
                  {AVATAR_OPTIONS.map((emoji) => {
                    const active = draftAvatar === emoji;
                    return (
                      <Pressable
                        key={emoji}
                        onPress={() => setDraftAvatar(emoji)}
                        style={[
                          styles.avatarChip,
                          {
                            backgroundColor: active ? theme.primarySoft : theme.glassSurface,
                            borderColor: active ? theme.primary : theme.glassBorder,
                          },
                        ]}
                      >
                        <Text style={styles.avatarOptionText}>{emoji}</Text>
                      </Pressable>
                    );
                  })}
                </View>

                <Text style={[TYPOGRAPHY.eyebrow, { color: theme.primary }]}>DISPLAY NAME</Text>
                <TextInput
                  value={draftName}
                  onChangeText={setDraftName}
                  placeholder="Your name"
                  placeholderTextColor={theme.textMuted}
                  style={[
                    styles.input,
                    {
                      color: theme.text,
                      backgroundColor: theme.glassSurface,
                      borderColor: theme.glassBorder,
                    },
                  ]}
                />

                <Text style={[TYPOGRAPHY.eyebrow, { color: theme.primary }]}>FAVORITE REGION</Text>
                <TextInput
                  value={draftRegion}
                  onChangeText={setDraftRegion}
                  placeholder="e.g. Tamil Nadu & Mediterranean"
                  placeholderTextColor={theme.textMuted}
                  style={[
                    styles.input,
                    {
                      color: theme.text,
                      backgroundColor: theme.glassSurface,
                      borderColor: theme.glassBorder,
                    },
                  ]}
                />

                <Text style={[TYPOGRAPHY.eyebrow, { color: theme.primary }]}>BIO / LEARNING GOAL</Text>
                <TextInput
                  value={draftBio}
                  onChangeText={setDraftBio}
                  placeholder="Short cultural learning bio"
                  placeholderTextColor={theme.textMuted}
                  style={[
                    styles.input,
                    {
                      color: theme.text,
                      backgroundColor: theme.glassSurface,
                      borderColor: theme.glassBorder,
                    },
                  ]}
                />

                <View style={styles.row}>
                  <View style={{ flex: 1 }}>
                    <PrimaryButton
                      label="Cancel"
                      variant="outline"
                      onPress={() => setIsEditing(false)}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <PrimaryButton label="Save Profile ✓" onPress={handleSaveProfile} />
                  </View>
                </View>
              </View>
            )}
          </AppCard>
        </FadeInView>

        <FadeInView delay={60}>
          <View style={styles.statsRow}>
            <StatPill
              label="Quizzes"
              value={`${state.userStats.totalQuizzesCompleted}`}
              accent={theme.primary}
            />
            <StatPill
              label="Streak"
              value={`${state.userStats.currentStreakDays}d`}
              accent={theme.gold}
            />
            <StatPill label="Accuracy" value={`${overallAccuracy}%`} accent={theme.success} />
          </View>
        </FadeInView>

        <FadeInView delay={100}>
          <Text style={[TYPOGRAPHY.h2, { color: theme.text }]}>
            Achievements ({state.unlockedBadgeIds.length}/{ACHIEVEMENT_BADGES.length})
          </Text>
        </FadeInView>

        <View style={[styles.badgeGrid, gridColumns === 2 && styles.badgeGridTwo]}>
          {ACHIEVEMENT_BADGES.map((badge, idx) => {
            const unlocked = state.unlockedBadgeIds.includes(badge.id);
            return (
              <FadeInView
                key={badge.id}
                delay={110 + idx * 35}
                style={gridColumns === 2 ? styles.badgeHalf : styles.badgeFull}
              >
                <AppCard
                  elevated={unlocked}
                  style={[
                    styles.badgeCard,
                    {
                      borderColor: unlocked ? theme.gold : theme.glassBorder,
                      opacity: unlocked ? 1 : 0.65,
                    },
                  ]}
                >
                  <View style={styles.badgeHeader}>
                    <Text style={styles.badgeIcon}>{badge.icon}</Text>
                    <View
                      style={[
                        styles.rewardPill,
                        { backgroundColor: unlocked ? theme.goldSoft : theme.glassSurface },
                      ]}
                    >
                      <Text
                        style={[
                          styles.rewardText,
                          { color: unlocked ? theme.gold : theme.textMuted },
                        ]}
                      >
                        {unlocked ? `Claimed +${badge.rewardPoints} pts ✓` : `+${badge.rewardPoints} pts`}
                      </Text>
                    </View>
                  </View>
                  <Text style={[styles.badgeTitle, { color: theme.text }]}>{badge.title}</Text>
                  <Text style={[TYPOGRAPHY.caption, { color: theme.textMuted }]}>
                    {badge.description}
                  </Text>
                </AppCard>
              </FadeInView>
            );
          })}
        </View>

        <FadeInView delay={180}>
          <AppCard elevated style={styles.card}>
            <Text style={[TYPOGRAPHY.h2, { color: theme.text }]}>
              Saved Bookmarks ({bookmarkedQuestions.length})
            </Text>
            {bookmarkedQuestions.length === 0 ? (
              <Text style={[TYPOGRAPHY.caption, { color: theme.textMuted }]}>
                No bookmarks yet. Tap Bookmark on any flashcard or quiz question to save it here.
              </Text>
            ) : (
              bookmarkedQuestions.map((q) => (
                <View
                  key={q.id}
                  style={[
                    styles.listItem,
                    { backgroundColor: theme.glassSurface, borderColor: theme.glassBorder },
                  ]}
                >
                  <Text style={[TYPOGRAPHY.caption, { color: theme.text, flex: 1 }]}>
                    {q.prompt}
                  </Text>
                  <Pressable onPress={() => toggleBookmark(q.id)}>
                    <Text style={{ color: theme.danger, fontSize: 12, fontWeight: '800' }}>
                      Remove
                    </Text>
                  </Pressable>
                </View>
              ))
            )}
          </AppCard>
        </FadeInView>

        <FadeInView delay={210}>
          <AppCard elevated style={styles.card}>
            <Text style={[TYPOGRAPHY.h2, { color: theme.text }]}>
              Completed Quizzes & Learning History
            </Text>
            <Text style={[TYPOGRAPHY.caption, { color: theme.primary }]}>
              Topics Completed: {state.completedCategoryIds.length}/{categories.length} •
              Recently Viewed: {state.recentlyViewedCategoryIds.length}
            </Text>
            {state.quizHistory.length === 0 ? (
              <Text style={[TYPOGRAPHY.caption, { color: theme.textMuted }]}>
                Complete your first quiz to see your completed quizzes and learning history here.
              </Text>
            ) : (
              state.quizHistory.slice(0, 5).map((entry) => {
                const cat =
                  entry.categoryId === 'mixed'
                    ? null
                    : categories.find((c) => c.id === entry.categoryId);
                return (
                  <View
                    key={entry.id}
                    style={[
                      styles.listItem,
                      { backgroundColor: theme.glassSurface, borderColor: theme.glassBorder },
                    ]}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.historyTitle, { color: theme.text }]}>
                        {cat ? `${cat.icon} ${cat.title}` : '🌍 Mixed Cultural Quiz'}
                      </Text>
                      <Text style={[TYPOGRAPHY.caption, { color: theme.textMuted }]}>
                        {entry.correctCount}/{entry.totalCount} ({entry.accuracyPercent}%) •{' '}
                        {formatDuration(entry.durationSeconds)} • {entry.completedAt.slice(0, 10)}
                      </Text>
                    </View>
                    <Text style={[styles.rewardText, { color: theme.gold }]}>
                      +{entry.pointsEarned} pts
                    </Text>
                  </View>
                );
              })
            )}
          </AppCard>
        </FadeInView>

        <FadeInView delay={240}>
          <AppCard elevated style={styles.card}>
            <Text style={[TYPOGRAPHY.h2, { color: theme.text }]}>Glass Appearance</Text>
            <View style={styles.row}>
              {THEME_OPTIONS.map((opt) => (
                <View key={opt.value} style={{ flex: 1 }}>
                  <PrimaryButton
                    label={opt.label}
                    variant={state.themePreference === opt.value ? 'primary' : 'outline'}
                    onPress={() => setThemePreference(opt.value)}
                  />
                </View>
              ))}
            </View>
          </AppCard>
        </FadeInView>

        <FadeInView delay={270}>
          <AppCard style={styles.card}>
            <Text style={[TYPOGRAPHY.h2, { color: theme.text }]}>Studio Controls</Text>
            <PrimaryButton
              label="Open Full App Settings (Sound, Bookmarks & About) →"
              variant="outline"
              onPress={() => router.push('/settings')}
            />
            <PrimaryButton
              label="Replay Cultural Onboarding"
              variant="outline"
              onPress={replayOnboarding}
            />
            <PrimaryButton label="Reset All Progress" variant="secondary" onPress={resetProgress} />
          </AppCard>
        </FadeInView>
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
  profileHero: {
    alignItems: 'center',
    gap: 6,
    paddingVertical: SPACING.lg,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: RADIUS.lg,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  avatarGlyph: {
    fontSize: 32,
  },
  bioText: {
    textAlign: 'center',
    paddingHorizontal: SPACING.sm,
  },
  editBtnWrap: {
    width: '100%',
    marginTop: SPACING.sm,
  },
  editForm: {
    width: '100%',
    gap: SPACING.xs,
    marginTop: SPACING.sm,
  },
  avatarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 6,
  },
  avatarChip: {
    width: 42,
    height: 42,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarOptionText: {
    fontSize: 20,
  },
  input: {
    borderRadius: RADIUS.md,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    marginBottom: 6,
  },
  statsRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  badgeGrid: {
    gap: SPACING.sm,
  },
  badgeGridTwo: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  badgeFull: {
    width: '100%',
  },
  badgeHalf: {
    width: '48.8%',
  },
  badgeCard: {
    gap: 6,
  },
  badgeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  badgeIcon: {
    fontSize: 24,
  },
  rewardPill: {
    borderRadius: RADIUS.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  rewardText: {
    fontSize: 11.5,
    fontWeight: '800',
  },
  badgeTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  card: {
    gap: SPACING.sm,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    padding: 10,
  },
  historyTitle: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  row: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginTop: SPACING.xs,
  },
});
