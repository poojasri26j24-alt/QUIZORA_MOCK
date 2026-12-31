import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { RADIUS, SPACING, TYPOGRAPHY, getWebGlassStyle } from '../theme/theme';
import { AppCard, FadeInView, PrimaryButton } from '../components';
import { useAppTheme, useResponsiveLayout } from '../hooks';
import { getCategories, getQuestions } from '../services';
import { useQuizStore } from '../stores';
import { ThemePreference } from '../types';

const THEME_OPTIONS: readonly { label: string; value: ThemePreference }[] = [
  { label: 'System', value: 'system' },
  { label: 'Light', value: 'light' },
  { label: 'Dark', value: 'dark' },
];

export function SettingsScreen() {
  const theme = useAppTheme();
  const router = useRouter();
  const { contentMaxWidth } = useResponsiveLayout();
  const {
    state,
    setThemePreference,
    setSoundEnabled,
    setNotificationsEnabled,
    clearBookmarks,
    replayOnboarding,
    resetProgress,
  } = useQuizStore();

  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={[styles.scrollContent, { alignItems: 'center' }]}
    >
      <View style={[styles.container, { maxWidth: contentMaxWidth, width: '100%' }]}>
        <View style={styles.topRow}>
          <Pressable
            onPress={() => router.back()}
            style={[
              styles.backPill,
              getWebGlassStyle(12),
              { backgroundColor: theme.glassSurface, borderColor: theme.glassBorder },
            ]}
          >
            <Text style={[styles.backText, { color: theme.text }]}>← Back</Text>
          </Pressable>
        </View>

        <FadeInView delay={0}>
          <Text style={[TYPOGRAPHY.eyebrow, { color: theme.gold }]}>PREFERENCES</Text>
          <Text style={[TYPOGRAPHY.h1, { color: theme.text }]}>Settings</Text>
        </FadeInView>

        <FadeInView delay={40}>
          <AppCard elevated style={styles.card}>
            <Text style={[TYPOGRAPHY.h2, { color: theme.text }]}>Profile</Text>
            <View style={styles.profileRow}>
              <Text style={styles.avatar}>{state.userProfile.avatarEmoji}</Text>
              <View style={{ flex: 1 }}>
                <Text style={[styles.profileName, { color: theme.text }]}>
                  {state.userProfile.displayName}
                </Text>
                <Text style={[TYPOGRAPHY.caption, { color: theme.textMuted }]}>
                  {state.userProfile.favoriteRegion}
                </Text>
              </View>
              <PrimaryButton
                label="Manage →"
                variant="outline"
                onPress={() => router.replace('/profile')}
              />
            </View>
          </AppCard>
        </FadeInView>

        <FadeInView delay={80}>
          <AppCard elevated style={styles.card}>
            <Text style={[TYPOGRAPHY.h2, { color: theme.text }]}>Theme</Text>
            <Text style={[TYPOGRAPHY.caption, { color: theme.textMuted }]}>
              Switch seamlessly between System, Light, and Dark glass themes
            </Text>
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

        <FadeInView delay={120}>
          <AppCard elevated style={styles.card}>
            <Text style={[TYPOGRAPHY.h2, { color: theme.text }]}>Sound & Notifications</Text>
            <View style={styles.switchRow}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.switchTitle, { color: theme.text }]}>Sound Effects</Text>
                <Text style={[TYPOGRAPHY.caption, { color: theme.textMuted }]}>
                  Audio feedback on quiz interactions & milestones
                </Text>
              </View>
              <Switch
                value={state.soundEnabled}
                onValueChange={setSoundEnabled}
                trackColor={{ false: theme.border, true: theme.primary }}
              />
            </View>

            <View style={styles.switchRow}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.switchTitle, { color: theme.text }]}>
                  Daily Study Notifications
                </Text>
                <Text style={[TYPOGRAPHY.caption, { color: theme.textMuted }]}>
                  Gentle daily reminders to keep your cultural streak alive
                </Text>
              </View>
              <Switch
                value={state.notificationsEnabled}
                onValueChange={setNotificationsEnabled}
                trackColor={{ false: theme.border, true: theme.primary }}
              />
            </View>
          </AppCard>
        </FadeInView>

        <FadeInView delay={160}>
          <AppCard style={styles.card}>
            <Text style={[TYPOGRAPHY.h2, { color: theme.text }]}>Data & Bookmarks</Text>
            <PrimaryButton
              disabled={state.bookmarkedQuestionIds.length === 0}
              label={`Clear Bookmarks (${state.bookmarkedQuestionIds.length})`}
              variant="outline"
              onPress={clearBookmarks}
            />
            <PrimaryButton
              label="Replay Cultural Onboarding"
              variant="outline"
              onPress={replayOnboarding}
            />
            {!confirmReset ? (
              <PrimaryButton
                label="Reset All Progress"
                variant="secondary"
                onPress={() => setConfirmReset(true)}
              />
            ) : (
              <View style={styles.confirmBox}>
                <Text style={[TYPOGRAPHY.caption, { color: theme.danger }]}>
                  This clears all points, streaks, quiz history, and bookmarks.
                </Text>
                <View style={styles.row}>
                  <View style={{ flex: 1 }}>
                    <PrimaryButton
                      label="Cancel"
                      variant="outline"
                      onPress={() => setConfirmReset(false)}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <PrimaryButton
                      label="Confirm Reset"
                      onPress={() => {
                        resetProgress();
                        setConfirmReset(false);
                      }}
                    />
                  </View>
                </View>
              </View>
            )}
          </AppCard>
        </FadeInView>

        <FadeInView delay={200}>
          <AppCard elevated style={styles.card}>
            <Text style={[TYPOGRAPHY.eyebrow, { color: theme.gold }]}>ABOUT QUIZORA</Text>
            <Text style={[TYPOGRAPHY.h2, { color: theme.text }]}>
              QUIZORA v1.0.0 — Explore Culture. Learn. Play.
            </Text>
            <Text style={[TYPOGRAPHY.caption, { color: theme.textMuted }]}>
              Built with React Native, Expo Router, and TypeScript. Features {getCategories().length}{' '}
              cultural pathways, {getQuestions().length} curated questions, adaptive difficulty,
              spaced repetition, and offline-first local persistence.
            </Text>
          </AppCard>
        </FadeInView>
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
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backPill: {
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  backText: {
    fontSize: 13,
    fontWeight: '700',
  },
  card: {
    gap: SPACING.sm,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  avatar: {
    fontSize: 28,
  },
  profileName: {
    fontSize: 15,
    fontWeight: '700',
  },
  row: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginTop: SPACING.xs,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    paddingVertical: 4,
  },
  switchTitle: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  confirmBox: {
    gap: SPACING.xs,
    paddingTop: 4,
  },
});
