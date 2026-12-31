import {
  AnswerRecord,
  QuizHistoryEntry,
  SmartRecommendation,
  SpacedRepetitionItem,
  TopicMastery,
  UserStats,
} from '../types';
import { calculateAccuracy, getTodayIsoDate } from '../utils';
import { getCategories } from './contentRegistry';
import { getDueQuestionIds } from './spacedRepetitionService';

export function computeTopicMastery(answerHistory: readonly AnswerRecord[]): TopicMastery[] {
  return getCategories().map((category) => {
    const records = answerHistory.filter((item) => item.categoryId === category.id);
    const attempts = records.length;
    const correct = records.filter((item) => item.isCorrect).length;
    const accuracyPercent = calculateAccuracy(correct, attempts);
    const averageSeconds =
      attempts > 0
        ? Math.round(records.reduce((sum, item) => sum + item.timeSpentSeconds, 0) / attempts)
        : 0;

    let masteryLevel: TopicMastery['masteryLevel'] = 'Novice';
    if (attempts >= 3 && accuracyPercent >= 85) masteryLevel = 'Mastered';
    else if (attempts >= 2 && accuracyPercent >= 70) masteryLevel = 'Proficient';
    else if (attempts >= 1) masteryLevel = 'Developing';

    return {
      categoryId: category.id,
      attempts,
      correct,
      accuracyPercent,
      averageSeconds,
      masteryLevel,
    };
  });
}

export function buildSmartRecommendation(
  masteryList: readonly TopicMastery[],
  reviewMap: Record<string, SpacedRepetitionItem>
): SmartRecommendation {
  const dueIds = getDueQuestionIds(reviewMap);
  if (dueIds.length > 0) {
    return {
      title: `Review ${dueIds.length} Due Question${dueIds.length > 1 ? 's' : ''}`,
      reason: 'Spaced repetition flagged missed or due items for high-retention recall.',
      recommendedMode: 'weak_topic_review',
      targetCategoryId: 'mixed',
      priorityDifficulty: 'medium',
    };
  }

  const attempted = masteryList.filter((m) => m.attempts > 0);
  if (attempted.length === 0) {
    return {
      title: 'Start Smart Adaptive Warmup',
      reason: 'QUIZORA calibrates difficulty in real time from your speed and accuracy.',
      recommendedMode: 'smart_adaptive',
      targetCategoryId: 'mixed',
      priorityDifficulty: 'easy',
    };
  }

  const weakest = [...attempted].sort((a, b) => a.accuracyPercent - b.accuracyPercent)[0];
  const category = getCategories().find((c) => c.id === weakest.categoryId);

  if (weakest.accuracyPercent < 75) {
    return {
      title: `Boost ${category?.title ?? 'Weak Topic'}`,
      reason: `Current accuracy is ${weakest.accuracyPercent}%. Targeted adaptive practice will raise your readiness score.`,
      recommendedMode: 'smart_adaptive',
      targetCategoryId: weakest.categoryId,
      priorityDifficulty: 'easy',
    };
  }

  return {
    title: '60s Timed Speed Sprint',
    reason: 'Your accuracy is strong across practiced topics. Challenge your recall speed.',
    recommendedMode: 'timed_sprint',
    targetCategoryId: 'mixed',
    priorityDifficulty: 'hard',
  };
}

export function updateStreakStats(stats: UserStats): UserStats {
  const today = getTodayIsoDate();
  if (stats.lastActiveDate === today) {
    return stats;
  }

  let nextStreak = 1;
  if (stats.lastActiveDate) {
    const last = new Date(`${stats.lastActiveDate}T00:00:00Z`).getTime();
    const current = new Date(`${today}T00:00:00Z`).getTime();
    const diffDays = Math.round((current - last) / (24 * 60 * 60 * 1000));
    if (diffDays === 1) {
      nextStreak = stats.currentStreakDays + 1;
    }
  }

  return {
    ...stats,
    currentStreakDays: nextStreak,
    bestStreakDays: Math.max(stats.bestStreakDays, nextStreak),
    lastActiveDate: today,
  };
}

export interface DailyActivityPoint {
  date: string;
  dayLabel: string;
  answeredCount: number;
  correctCount: number;
  accuracyPercent: number;
}

const WEEKDAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

export function computeWeeklyActivity(
  answerHistory: readonly AnswerRecord[],
  now: Date = new Date()
): DailyActivityPoint[] {
  const days: DailyActivityPoint[] = [];

  for (let offset = 6; offset >= 0; offset -= 1) {
    const d = new Date(now.getTime() - offset * 24 * 60 * 60 * 1000);
    const iso = d.toISOString().slice(0, 10);
    const dayRecords = answerHistory.filter((r) => r.answeredAt.slice(0, 10) === iso);
    const answeredCount = dayRecords.length;
    const correctCount = dayRecords.filter((r) => r.isCorrect).length;

    days.push({
      date: iso,
      dayLabel: WEEKDAY_NAMES[d.getUTCDay()],
      answeredCount,
      correctCount,
      accuracyPercent: calculateAccuracy(correctCount, answeredCount),
    });
  }

  return days;
}

export function computeScoreImprovement(quizHistory: readonly QuizHistoryEntry[]): {
  chronological: QuizHistoryEntry[];
  improvementDelta: number;
} {
  const chronological = [...quizHistory].reverse();
  if (chronological.length < 2) {
    return { chronological, improvementDelta: 0 };
  }
  const first = chronological[0].accuracyPercent;
  const latest = chronological[chronological.length - 1].accuracyPercent;
  return {
    chronological,
    improvementDelta: latest - first,
  };
}
