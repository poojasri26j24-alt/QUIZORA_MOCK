import { QUESTION_BANK } from '../data';
import { CategoryId, Question, QuizMode, QuizSession, SpacedRepetitionItem } from '../types';
import { shuffleArray } from '../utils';
import { getNextAdaptiveDifficulty, pickNextAdaptiveQuestion } from './adaptiveDifficultyService';
import { getDueQuestionIds } from './spacedRepetitionService';

interface CreateSessionOptions {
  mode: QuizMode;
  categoryId?: CategoryId | 'mixed';
  reviewMap?: Record<string, SpacedRepetitionItem>;
  questionLimit?: number;
}

export function createQuizSession({
  mode,
  categoryId = 'mixed',
  reviewMap = {},
  questionLimit = 5,
}: CreateSessionOptions): QuizSession {
  let pool: Question[] =
    categoryId === 'mixed'
      ? [...QUESTION_BANK]
      : QUESTION_BANK.filter((q) => q.categoryId === categoryId);

  if (mode === 'weak_topic_review') {
    const dueSet = new Set(getDueQuestionIds(reviewMap));
    const dueQuestions = pool.filter((q) => dueSet.has(q.id));
    if (dueQuestions.length > 0) {
      pool = dueQuestions;
    }
  }

  const ordered =
    mode === 'smart_adaptive'
      ? buildInitialAdaptiveOrder(pool, questionLimit)
      : shuffleArray(pool).slice(0, questionLimit);

  return {
    id: `session_${Date.now()}`,
    mode,
    categoryId,
    questions: ordered,
    currentIndex: 0,
    answers: [],
    currentDifficulty: ordered[0]?.difficulty ?? 'easy',
    startedAt: new Date().toISOString(),
  };
}

function buildInitialAdaptiveOrder(pool: readonly Question[], limit: number): Question[] {
  const easyFirst = pool.filter((q) => q.difficulty === 'easy');
  const rest = pool.filter((q) => q.difficulty !== 'easy');
  return [...shuffleArray(easyFirst), ...shuffleArray(rest)].slice(0, limit);
}

export function reorderRemainingForAdaptive(session: QuizSession): QuizSession {
  if (session.mode !== 'smart_adaptive') return session;

  const answeredIds = new Set(session.answers.map((a) => a.questionId));
  const nextDifficulty = getNextAdaptiveDifficulty(session.currentDifficulty, session.answers);
  const nextQuestion = pickNextAdaptiveQuestion(QUESTION_BANK, answeredIds, nextDifficulty);

  if (!nextQuestion) {
    return { ...session, currentDifficulty: nextDifficulty };
  }

  const prefix = session.questions.slice(0, session.currentIndex + 1);
  const remaining = session.questions
    .slice(session.currentIndex + 1)
    .filter((q) => q.id !== nextQuestion.id);

  return {
    ...session,
    currentDifficulty: nextDifficulty,
    questions: [...prefix, nextQuestion, ...remaining].slice(0, session.questions.length),
  };
}
