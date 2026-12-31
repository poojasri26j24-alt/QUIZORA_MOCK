import { ACHIEVEMENT_BADGES } from '../data';
import { UserStats } from '../types';
import { calculateAccuracy } from '../utils';

interface EvaluateBadgesInput {
  stats: UserStats;
  completedCategoriesCount: number;
  bookmarksCount: number;
  existingUnlockedIds: readonly string[];
  existingClaimedRewardIds: readonly string[];
}

export function evaluateAchievements({
  stats,
  completedCategoriesCount,
  bookmarksCount,
  existingUnlockedIds,
  existingClaimedRewardIds,
}: EvaluateBadgesInput): {
  unlockedBadgeIds: string[];
  claimedRewardIds: string[];
  newlyAwardedPoints: number;
} {
  const unlockedSet = new Set(existingUnlockedIds);
  const claimedSet = new Set(existingClaimedRewardIds);
  let newlyAwardedPoints = 0;

  const accuracy = calculateAccuracy(stats.totalCorrect, stats.totalQuestionsAnswered);

  const conditions: Record<string, boolean> = {
    first_quiz: stats.totalQuizzesCompleted >= 1,
    daily_champion: stats.dailyChallengeCompletedDate !== null,
    streak_3: stats.bestStreakDays >= 3,
    heritage_scholar: stats.totalQuestionsAnswered >= 20 && accuracy >= 80,
    pathway_collector: completedCategoriesCount >= 3,
    curator: bookmarksCount >= 3,
  };

  ACHIEVEMENT_BADGES.forEach((badge) => {
    if (conditions[badge.id]) {
      unlockedSet.add(badge.id);
      const rewardKey = `badge_${badge.id}`;
      if (!claimedSet.has(rewardKey)) {
        claimedSet.add(rewardKey);
        newlyAwardedPoints += badge.rewardPoints;
      }
    }
  });

  return {
    unlockedBadgeIds: Array.from(unlockedSet),
    claimedRewardIds: Array.from(claimedSet),
    newlyAwardedPoints,
  };
}
