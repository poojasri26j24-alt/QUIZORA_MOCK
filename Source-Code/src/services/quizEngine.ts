import {
  CategoryId,
  Difficulty,
  Question,
  QuizMode,
  QuizSession,
  SpacedRepetitionItem,
} from '../types';
import { shuffleArray } from '../utils';
import { getNextAdaptiveDifficulty, pickNextAdaptiveQuestion } from './adaptiveDifficultyService';
import { getQuestions } from './contentRegistry';
import { getDueQuestionIds } from './spacedRepetitionService';

interface CreateSessionOptions {
  mode: QuizMode;
  categoryId?: CategoryId | 'mixed';
  difficulty?: Difficulty | 'all';
  topicTag?: string | 'all';
  reviewMap?: Record<string, SpacedRepetitionItem>;
  questionLimit?: number;
}

export function shuffleQuestionOptions(question: Question): Question {
  const indexed = question.options.map((text, idx) => ({
    text,
    isCorrect: idx === question.correctIndex,
  }));
  const shuffled = shuffleArray(indexed);
  return {
    ...question,
    options: shuffled.map((item) => item.text),
    correctIndex: shuffled.findIndex((item) => item.isCorrect),
  };
}

export function getFilteredQuestions(
  categoryId: CategoryId | 'mixed' = 'mixed',
  difficulty: Difficulty | 'all' = 'all',
  topicTag: string | 'all' = 'all'
): Question[] {
  return getQuestions().filter((q) => {
    if (categoryId !== 'mixed' && q.categoryId !== categoryId) return false;
    if (difficulty !== 'all' && q.difficulty !== difficulty) return false;
    if (topicTag !== 'all' && !q.tags.includes(topicTag)) return false;
    return true;
  });
}

export function createQuizSession({
  mode,
  categoryId = 'mixed',
  difficulty = 'all',
  topicTag = 'all',
  reviewMap = {},
  questionLimit = 5,
}: CreateSessionOptions): QuizSession {
  let pool = getFilteredQuestions(categoryId, difficulty, topicTag);

  if (mode === 'weak_topic_review') {
    const dueSet = new Set(getDueQuestionIds(reviewMap));
    const dueQuestions = pool.filter((q) => dueSet.has(q.id));
    if (dueQuestions.length > 0) {
      pool = dueQuestions;
    }
  }

  const effectiveLimit = Math.min(questionLimit, pool.length);
  const ordered =
    mode === 'smart_adaptive'
      ? buildInitialAdaptiveOrder(pool, effectiveLimit)
      : shuffleArray(pool).slice(0, effectiveLimit);

  return {
    id: `session_${Date.now()}`,
    mode,
    categoryId,
    difficultyFilter: difficulty,
    topicTag,
    questions: ordered.map(shuffleQuestionOptions),
    currentIndex: 0,
    answers: [],
    draftSelections: {},
    currentDifficulty: ordered[0]?.difficulty ?? (difficulty === 'all' ? 'easy' : difficulty),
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
  const pool = getFilteredQuestions(
    session.categoryId,
    session.difficultyFilter ?? 'all',
    session.topicTag ?? 'all'
  );
  const nextQuestion = pickNextAdaptiveQuestion(pool, answeredIds, nextDifficulty);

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
    questions: [...prefix, shuffleQuestionOptions(nextQuestion), ...remaining].slice(
      0,
      session.questions.length
    ),
  };
}
