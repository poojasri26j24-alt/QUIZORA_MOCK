import { CategoryId, Difficulty } from './quiz';

export type ThemePreference = 'system' | 'light' | 'dark';

export interface SpacedRepetitionItem {
  questionId: string;
  categoryId: CategoryId;
  intervalDays: number;
  easeFactor: number;
  repetitions: number;
  nextReviewAt: string;
  lastResult: boolean;
}

export interface TopicMastery {
  categoryId: CategoryId;
  attempts: number;
  correct: number;
  accuracyPercent: number;
  averageSeconds: number;
  masteryLevel: 'Novice' | 'Developing' | 'Proficient' | 'Mastered';
}

export interface SmartRecommendation {
  title: string;
  reason: string;
  recommendedMode: 'smart_adaptive' | 'weak_topic_review' | 'timed_sprint';
  targetCategoryId: CategoryId | 'mixed';
  priorityDifficulty: Difficulty;
}

export interface UserProfile {
  displayName: string;
  bio: string;
  favoriteRegion: string;
  avatarEmoji: string;
}

export interface QuizHistoryEntry {
  id: string;
  mode: string;
  categoryId: CategoryId | 'mixed';
  correctCount: number;
  totalCount: number;
  accuracyPercent: number;
  pointsEarned: number;
  durationSeconds: number;
  completedAt: string;
}

export interface AchievementBadge {
  id: string;
  title: string;
  description: string;
  icon: string;
  rewardPoints: number;
}

export interface UserStats {
  totalQuizzesCompleted: number;
  totalQuestionsAnswered: number;
  totalCorrect: number;
  totalPoints: number;
  dailyGoalTarget: number;
  dailyProgressCount: number;
  dailyProgressDate: string | null;
  dailyChallengeCompletedDate: string | null;
  currentStreakDays: number;
  bestStreakDays: number;
  lastActiveDate: string | null;
  readinessScore: number;
}
