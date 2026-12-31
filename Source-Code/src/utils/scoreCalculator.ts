import { UserStats } from '../types';

export function calculateAccuracy(correct: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((correct / total) * 100);
}

export function calculateReadinessScore(stats: UserStats): number {
  if (stats.totalQuestionsAnswered === 0) return 0;
  const accuracy = calculateAccuracy(stats.totalCorrect, stats.totalQuestionsAnswered);
  const volumeFactor = Math.min(1, stats.totalQuestionsAnswered / 40);
  const streakBonus = Math.min(10, stats.currentStreakDays * 2);
  return Math.min(100, Math.round(accuracy * 0.75 + volumeFactor * 15 + streakBonus));
}
