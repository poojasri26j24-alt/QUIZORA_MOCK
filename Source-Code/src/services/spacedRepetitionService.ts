import { CategoryId, SpacedRepetitionItem } from '../types';

export function updateReviewSchedule(
  existing: SpacedRepetitionItem | undefined,
  questionId: string,
  categoryId: CategoryId,
  isCorrect: boolean,
  now: Date = new Date()
): SpacedRepetitionItem {
  const baseEase = existing?.easeFactor ?? 2.5;
  const repetitions = isCorrect ? (existing?.repetitions ?? 0) + 1 : 0;

  let intervalDays = 1;
  if (isCorrect) {
    if (repetitions === 1) intervalDays = 1;
    else if (repetitions === 2) intervalDays = 3;
    else intervalDays = Math.round((existing?.intervalDays ?? 3) * baseEase);
  }

  const nextEase = Math.max(1.3, baseEase + (isCorrect ? 0.1 : -0.25));
  const nextDate = new Date(now.getTime() + intervalDays * 24 * 60 * 60 * 1000);

  return {
    questionId,
    categoryId,
    intervalDays,
    easeFactor: Number(nextEase.toFixed(2)),
    repetitions,
    nextReviewAt: nextDate.toISOString(),
    lastResult: isCorrect,
  };
}

export function getDueQuestionIds(
  reviewMap: Record<string, SpacedRepetitionItem>,
  now: Date = new Date()
): string[] {
  const nowMs = now.getTime();
  return Object.values(reviewMap)
    .filter((item) => !item.lastResult || new Date(item.nextReviewAt).getTime() <= nowMs)
    .map((item) => item.questionId);
}
