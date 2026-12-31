import { useMemo } from 'react';
import {
  buildSmartRecommendation,
  computeTopicMastery,
  getDueQuestionIds,
} from '../services';
import { useQuizStore } from '../stores';
import { calculateAccuracy } from '../utils';

export function useSmartInsights() {
  const { state } = useQuizStore();

  return useMemo(() => {
    const topicMastery = computeTopicMastery(state.answerHistory);
    const recommendation = buildSmartRecommendation(topicMastery, state.reviewMap);
    const dueReviewCount = getDueQuestionIds(state.reviewMap).length;
    const overallAccuracy = calculateAccuracy(
      state.userStats.totalCorrect,
      state.userStats.totalQuestionsAnswered
    );

    return {
      topicMastery,
      recommendation,
      dueReviewCount,
      overallAccuracy,
    };
  }, [state.answerHistory, state.reviewMap, state.userStats]);
}
