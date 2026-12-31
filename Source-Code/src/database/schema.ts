import {
  AnswerRecord,
  CategoryId,
  QuizHistoryEntry,
  SpacedRepetitionItem,
  ThemePreference,
  UserProfile,
  UserStats,
} from '../types';

export const DB_SCHEMA_VERSION = 1;

export const STORAGE_KEYS = {
  APP_STATE: 'quizora.app_state.v1',
} as const;

export interface PersistedAppState {
  schemaVersion: number;
  hasCompletedOnboarding: boolean;
  themePreference: ThemePreference;
  soundEnabled: boolean;
  notificationsEnabled: boolean;
  userProfile: UserProfile;
  userStats: UserStats;
  answerHistory: AnswerRecord[];
  quizHistory: QuizHistoryEntry[];
  reviewMap: Record<string, SpacedRepetitionItem>;
  bookmarkedQuestionIds: string[];
  favoriteCategoryIds: CategoryId[];
  recentlyViewedCategoryIds: CategoryId[];
  completedCategoryIds: CategoryId[];
  unlockedBadgeIds: string[];
  claimedRewardIds: string[];
}

export const DEFAULT_USER_PROFILE: UserProfile = {
  displayName: 'Cultural Explorer',
  bio: 'Discovering world heritage, scripts & living traditions',
  favoriteRegion: 'India & Global',
  avatarEmoji: '✦',
};

export const DEFAULT_USER_STATS: UserStats = {
  totalQuizzesCompleted: 0,
  totalQuestionsAnswered: 0,
  totalCorrect: 0,
  totalPoints: 0,
  dailyGoalTarget: 5,
  dailyProgressCount: 0,
  dailyProgressDate: null,
  dailyChallengeCompletedDate: null,
  currentStreakDays: 0,
  bestStreakDays: 0,
  lastActiveDate: null,
  readinessScore: 0,
};

export const DEFAULT_APP_STATE: PersistedAppState = {
  schemaVersion: DB_SCHEMA_VERSION,
  hasCompletedOnboarding: false,
  themePreference: 'system',
  soundEnabled: true,
  notificationsEnabled: true,
  userProfile: DEFAULT_USER_PROFILE,
  userStats: DEFAULT_USER_STATS,
  answerHistory: [],
  quizHistory: [],
  reviewMap: {},
  bookmarkedQuestionIds: [],
  favoriteCategoryIds: [],
  recentlyViewedCategoryIds: [],
  completedCategoryIds: [],
  unlockedBadgeIds: [],
  claimedRewardIds: [],
};
