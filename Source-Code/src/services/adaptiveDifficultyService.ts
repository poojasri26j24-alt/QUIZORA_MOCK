import { AnswerRecord, Difficulty, Question } from '../types';
import { shuffleArray } from '../utils';

const DIFFICULTY_ORDER: readonly Difficulty[] = ['easy', 'medium', 'hard'];

export function stepDifficulty(current: Difficulty, delta: -1 | 0 | 1): Difficulty {
  const idx = DIFFICULTY_ORDER.indexOf(current);
  const nextIdx = Math.max(0, Math.min(DIFFICULTY_ORDER.length - 1, idx + delta));
  return DIFFICULTY_ORDER[nextIdx];
}

export function getNextAdaptiveDifficulty(
  current: Difficulty,
  recentAnswers: readonly AnswerRecord[]
): Difficulty {
  if (recentAnswers.length === 0) return current;
  const latest = recentAnswers[recentAnswers.length - 1];

  // Fast and correct -> step up difficulty; incorrect -> step down.
  if (latest.isCorrect && latest.timeSpentSeconds <= 15) {
    return stepDifficulty(current, 1);
  }
  if (!latest.isCorrect) {
    return stepDifficulty(current, -1);
  }
  return current;
}

export function pickNextAdaptiveQuestion(
  pool: readonly Question[],
  answeredIds: ReadonlySet<string>,
  targetDifficulty: Difficulty
): Question | null {
  const remaining = pool.filter((q) => !answeredIds.has(q.id));
  if (remaining.length === 0) return null;

  const exactMatch = remaining.filter((q) => q.difficulty === targetDifficulty);
  if (exactMatch.length > 0) {
    return shuffleArray(exactMatch)[0];
  }
  return shuffleArray(remaining)[0];
}
