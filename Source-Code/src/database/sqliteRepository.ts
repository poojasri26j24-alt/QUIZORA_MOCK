import { Platform } from 'react-native';
import * as SQLite from 'expo-sqlite';
import { ACHIEVEMENT_BADGES, LEARNING_GUIDES, QUESTION_BANK, QUIZ_CATEGORIES } from '../data';
import {
  AnswerRecord,
  CategoryId,
  QuizHistoryEntry,
  ThemePreference,
} from '../types';
import { DEFAULT_APP_STATE, PersistedAppState } from './schema';
import { CREATE_TABLES_SQL, SQLITE_DB_NAME } from './sqliteSchema';
import { loadAppState, resetAppState, saveAppState } from './storage';

let dbInstance: SQLite.SQLiteDatabase | null = null;

async function getDatabase(): Promise<SQLite.SQLiteDatabase | null> {
  if (Platform.OS === 'web') {
    return null;
  }
  if (dbInstance) return dbInstance;

  try {
    const db = await SQLite.openDatabaseAsync(SQLITE_DB_NAME);
    await db.execAsync(CREATE_TABLES_SQL);
    await seedStaticTables(db);
    dbInstance = db;
    return db;
  } catch {
    return null;
  }
}

async function seedStaticTables(db: SQLite.SQLiteDatabase): Promise<void> {
  for (const cat of QUIZ_CATEGORIES) {
    await db.runAsync(
      `INSERT OR IGNORE INTO categories (id, title, subtitle, icon, accent_color, region_tag, image_url)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [cat.id, cat.title, cat.subtitle, cat.icon, cat.accentColor, cat.regionTag, cat.imageUrl]
    );
  }

  for (const guide of LEARNING_GUIDES) {
    await db.runAsync(
      `INSERT OR IGNORE INTO topics (category_id, introduction, historical_facts_json, examples_json, did_you_know, related_category_ids_json)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        guide.categoryId,
        guide.introduction,
        JSON.stringify(guide.historicalFacts),
        JSON.stringify(guide.examples),
        guide.didYouKnow,
        JSON.stringify(guide.relatedCategoryIds),
      ]
    );
  }

  for (const q of QUESTION_BANK) {
    await db.runAsync(
      `INSERT OR IGNORE INTO questions (id, category_id, difficulty, prompt, options_json, correct_index, explanation, tags_json)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        q.id,
        q.categoryId,
        q.difficulty,
        q.prompt,
        JSON.stringify(q.options),
        q.correctIndex,
        q.explanation,
        JSON.stringify(q.tags),
      ]
    );
  }

  for (const badge of ACHIEVEMENT_BADGES) {
    await db.runAsync(
      `INSERT OR IGNORE INTO achievements (badge_id, title, description, icon, reward_points, unlocked)
       VALUES (?, ?, ?, ?, ?, 0)`,
      [badge.id, badge.title, badge.description, badge.icon, badge.rewardPoints]
    );
  }
}

export async function hydrateFromDatabase(): Promise<PersistedAppState> {
  const db = await getDatabase();
  if (!db) {
    return loadAppState();
  }

  try {
    const userRow = await db.getFirstAsync<Record<string, unknown>>(
      'SELECT * FROM users WHERE id = 1'
    );

    if (!userRow) {
      await syncToDatabase(DEFAULT_APP_STATE);
      return DEFAULT_APP_STATE;
    }

    const settingsRows = await db.getAllAsync<{ key: string; value: string }>(
      'SELECT key, value FROM settings'
    );
    const settingsMap = new Map(settingsRows.map((r) => [r.key, r.value]));

    const categoryRows = await db.getAllAsync<{
      id: string;
      is_favorite: number;
      is_completed: number;
      last_viewed_at: string | null;
    }>('SELECT id, is_favorite, is_completed, last_viewed_at FROM categories');

    const favoriteCategoryIds = categoryRows
      .filter((c) => c.is_favorite === 1)
      .map((c) => c.id as CategoryId);
    const completedCategoryIds = categoryRows
      .filter((c) => c.is_completed === 1)
      .map((c) => c.id as CategoryId);
    const recentlyViewedCategoryIds = categoryRows
      .filter((c) => c.last_viewed_at !== null)
      .sort((a, b) => (b.last_viewed_at ?? '').localeCompare(a.last_viewed_at ?? ''))
      .slice(0, 5)
      .map((c) => c.id as CategoryId);

    const bookmarkRows = await db.getAllAsync<{ question_id: string }>(
      'SELECT question_id FROM bookmarks ORDER BY created_at DESC'
    );
    const badgeRows = await db.getAllAsync<{ badge_id: string }>(
      'SELECT badge_id FROM achievements WHERE unlocked = 1'
    );
    const challengeRows = await db.getAllAsync<{ reward_key: string }>(
      'SELECT reward_key FROM challenges'
    );
    const attemptRows = await db.getAllAsync<{
      id: string;
      mode: string;
      category_id: string;
      correct_count: number;
      total_count: number;
      accuracy_percent: number;
      points_earned: number;
      duration_seconds: number;
      completed_at: string;
    }>('SELECT * FROM attempts ORDER BY completed_at DESC LIMIT 20');

    const answerRows = await db.getAllAsync<{
      question_id: string;
      category_id: string;
      difficulty: string;
      selected_index: number;
      is_correct: number;
      time_spent_seconds: number;
      answered_at: string;
    }>('SELECT * FROM answers ORDER BY id ASC');

    const reviewMapJson = settingsMap.get('reviewMap');

    return {
      schemaVersion: DEFAULT_APP_STATE.schemaVersion,
      hasCompletedOnboarding: settingsMap.get('hasCompletedOnboarding') === 'true',
      themePreference: (settingsMap.get('themePreference') as ThemePreference) ?? 'system',
      soundEnabled: settingsMap.get('soundEnabled') !== 'false',
      notificationsEnabled: settingsMap.get('notificationsEnabled') !== 'false',
      userProfile: {
        displayName: String(userRow.display_name ?? DEFAULT_APP_STATE.userProfile.displayName),
        bio: String(userRow.bio ?? DEFAULT_APP_STATE.userProfile.bio),
        favoriteRegion: String(
          userRow.favorite_region ?? DEFAULT_APP_STATE.userProfile.favoriteRegion
        ),
        avatarEmoji: String(userRow.avatar_emoji ?? DEFAULT_APP_STATE.userProfile.avatarEmoji),
      },
      userStats: {
        totalQuizzesCompleted: Number(userRow.total_quizzes_completed ?? 0),
        totalQuestionsAnswered: Number(userRow.total_questions_answered ?? 0),
        totalCorrect: Number(userRow.total_correct ?? 0),
        totalPoints: Number(userRow.total_points ?? 0),
        dailyGoalTarget: Number(userRow.daily_goal_target ?? 5),
        dailyProgressCount: Number(userRow.daily_progress_count ?? 0),
        dailyProgressDate: (userRow.daily_progress_date as string | null) ?? null,
        dailyChallengeCompletedDate:
          (userRow.daily_challenge_completed_date as string | null) ?? null,
        currentStreakDays: Number(userRow.current_streak_days ?? 0),
        bestStreakDays: Number(userRow.best_streak_days ?? 0),
        lastActiveDate: (userRow.last_active_date as string | null) ?? null,
        readinessScore: Number(userRow.readiness_score ?? 0),
      },
      answerHistory: answerRows.map(
        (a): AnswerRecord => ({
          questionId: a.question_id,
          categoryId: a.category_id as CategoryId,
          difficulty: a.difficulty as AnswerRecord['difficulty'],
          selectedIndex: a.selected_index,
          isCorrect: a.is_correct === 1,
          timeSpentSeconds: a.time_spent_seconds,
          answeredAt: a.answered_at,
        })
      ),
      quizHistory: attemptRows.map(
        (r): QuizHistoryEntry => ({
          id: r.id,
          mode: r.mode,
          categoryId: r.category_id as CategoryId | 'mixed',
          correctCount: r.correct_count,
          totalCount: r.total_count,
          accuracyPercent: r.accuracy_percent,
          pointsEarned: r.points_earned,
          durationSeconds: r.duration_seconds,
          completedAt: r.completed_at,
        })
      ),
      reviewMap: reviewMapJson ? JSON.parse(reviewMapJson) : {},
      bookmarkedQuestionIds: bookmarkRows.map((b) => b.question_id),
      favoriteCategoryIds,
      recentlyViewedCategoryIds,
      completedCategoryIds,
      unlockedBadgeIds: badgeRows.map((b) => b.badge_id),
      claimedRewardIds: challengeRows.map((c) => c.reward_key),
    };
  } catch {
    return loadAppState();
  }
}

export async function syncToDatabase(state: PersistedAppState): Promise<void> {
  saveAppState(state);
  const db = await getDatabase();
  if (!db) return;

  try {
    await db.runAsync(
      `INSERT OR REPLACE INTO users (
        id, display_name, bio, favorite_region, avatar_emoji,
        total_quizzes_completed, total_questions_answered, total_correct, total_points,
        daily_goal_target, daily_progress_count, daily_progress_date, daily_challenge_completed_date,
        current_streak_days, best_streak_days, last_active_date, readiness_score
      ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        state.userProfile.displayName,
        state.userProfile.bio,
        state.userProfile.favoriteRegion,
        state.userProfile.avatarEmoji,
        state.userStats.totalQuizzesCompleted,
        state.userStats.totalQuestionsAnswered,
        state.userStats.totalCorrect,
        state.userStats.totalPoints,
        state.userStats.dailyGoalTarget,
        state.userStats.dailyProgressCount,
        state.userStats.dailyProgressDate,
        state.userStats.dailyChallengeCompletedDate,
        state.userStats.currentStreakDays,
        state.userStats.bestStreakDays,
        state.userStats.lastActiveDate,
        state.userStats.readinessScore,
      ]
    );

    const settingPairs: Array<[string, string]> = [
      ['hasCompletedOnboarding', String(state.hasCompletedOnboarding)],
      ['themePreference', state.themePreference],
      ['soundEnabled', String(state.soundEnabled)],
      ['notificationsEnabled', String(state.notificationsEnabled)],
      ['reviewMap', JSON.stringify(state.reviewMap)],
    ];
    for (const [key, val] of settingPairs) {
      await db.runAsync('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', [key, val]);
    }

    for (const cat of QUIZ_CATEGORIES) {
      const isFav = state.favoriteCategoryIds.includes(cat.id) ? 1 : 0;
      const isComp = state.completedCategoryIds.includes(cat.id) ? 1 : 0;
      const recentIdx = state.recentlyViewedCategoryIds.indexOf(cat.id);
      const recentStamp =
        recentIdx >= 0 ? new Date(Date.now() - recentIdx * 1000).toISOString() : null;

      await db.runAsync(
        'UPDATE categories SET is_favorite = ?, is_completed = ?, last_viewed_at = ? WHERE id = ?',
        [isFav, isComp, recentStamp, cat.id]
      );
    }

    await db.runAsync('DELETE FROM bookmarks');
    const nowIso = new Date().toISOString();
    for (const qId of state.bookmarkedQuestionIds) {
      await db.runAsync(
        'INSERT OR REPLACE INTO bookmarks (question_id, created_at) VALUES (?, ?)',
        [qId, nowIso]
      );
    }

    await db.runAsync('UPDATE achievements SET unlocked = 0');
    for (const badgeId of state.unlockedBadgeIds) {
      await db.runAsync(
        'UPDATE achievements SET unlocked = 1, unlocked_at = COALESCE(unlocked_at, ?) WHERE badge_id = ?',
        [nowIso, badgeId]
      );
    }

    for (const rewardKey of state.claimedRewardIds) {
      await db.runAsync(
        'INSERT OR IGNORE INTO challenges (reward_key, challenge_date, points_awarded, claimed_at) VALUES (?, ?, 0, ?)',
        [rewardKey, state.userStats.dailyChallengeCompletedDate, nowIso]
      );
    }

    for (const attempt of state.quizHistory) {
      await db.runAsync(
        `INSERT OR IGNORE INTO attempts (id, mode, category_id, correct_count, total_count, accuracy_percent, points_earned, duration_seconds, completed_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          attempt.id,
          attempt.mode,
          attempt.categoryId,
          attempt.correctCount,
          attempt.totalCount,
          attempt.accuracyPercent,
          attempt.pointsEarned,
          attempt.durationSeconds,
          attempt.completedAt,
        ]
      );
    }

    const countRow = await db.getFirstAsync<{ cnt: number }>('SELECT COUNT(*) as cnt FROM answers');
    const existingCount = countRow?.cnt ?? 0;
    if (state.answerHistory.length > existingCount) {
      const newAnswers = state.answerHistory.slice(existingCount);
      for (const ans of newAnswers) {
        await db.runAsync(
          `INSERT INTO answers (attempt_id, question_id, category_id, difficulty, selected_index, is_correct, time_spent_seconds, answered_at)
           VALUES (NULL, ?, ?, ?, ?, ?, ?, ?)`,
          [
            ans.questionId,
            ans.categoryId,
            ans.difficulty,
            ans.selectedIndex,
            ans.isCorrect ? 1 : 0,
            ans.timeSpentSeconds,
            ans.answeredAt,
          ]
        );
      }
    }
  } catch {
    // Web/localStorage fallback already persisted above.
  }
}

export async function resetDatabase(): Promise<PersistedAppState> {
  const fresh = resetAppState();
  const db = await getDatabase();
  if (db) {
    try {
      await db.execAsync(`
        DELETE FROM answers;
        DELETE FROM attempts;
        DELETE FROM bookmarks;
        DELETE FROM challenges;
        UPDATE achievements SET unlocked = 0, unlocked_at = NULL;
        UPDATE categories SET is_favorite = 0, is_completed = 0, last_viewed_at = NULL;
        DELETE FROM users;
        DELETE FROM settings;
      `);
      await syncToDatabase(fresh);
    } catch {
      // Ignore reset errors.
    }
  }
  return fresh;
}
