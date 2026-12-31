import React, { createContext, useCallback, useContext, useEffect, useMemo, useReducer } from 'react';
import {
  DEFAULT_APP_STATE,
  PersistedAppState,
  loadAppState,
  resetAppState,
  saveAppState,
} from '../database';
import {
  createQuizSession,
  reorderRemainingForAdaptive,
  updateReviewSchedule,
  updateStreakStats,
} from '../services';
import {
  AnswerRecord,
  CategoryId,
  Difficulty,
  QuizMode,
  QuizSession,
  ThemePreference,
} from '../types';
import { calculateReadinessScore } from '../utils';

interface QuizStoreState extends PersistedAppState {
  isHydrated: boolean;
  activeSession: QuizSession | null;
}

type QuizAction =
  | { type: 'HYDRATE'; payload: PersistedAppState }
  | { type: 'START_SESSION'; payload: QuizSession }
  | { type: 'SUBMIT_ANSWER'; payload: { selectedIndex: number; timeSpentSeconds: number } }
  | { type: 'NEXT_QUESTION' }
  | { type: 'END_SESSION' }
  | { type: 'SET_THEME'; payload: ThemePreference }
  | { type: 'SET_DAILY_GOAL'; payload: number }
  | { type: 'TOGGLE_BOOKMARK'; payload: string }
  | { type: 'TOGGLE_FAVORITE_CATEGORY'; payload: CategoryId }
  | { type: 'TOGGLE_COMPLETED_CATEGORY'; payload: CategoryId }
  | { type: 'RECORD_VIEWED_CATEGORY'; payload: CategoryId }
  | { type: 'COMPLETE_ONBOARDING' }
  | { type: 'REPLAY_ONBOARDING' }
  | { type: 'RESET_ALL'; payload: PersistedAppState };

const initialState: QuizStoreState = {
  ...DEFAULT_APP_STATE,
  isHydrated: false,
  activeSession: null,
};

function quizReducer(state: QuizStoreState, action: QuizAction): QuizStoreState {
  switch (action.type) {
    case 'HYDRATE':
      return { ...state, ...action.payload, isHydrated: true };

    case 'START_SESSION':
      return { ...state, activeSession: action.payload };

    case 'SUBMIT_ANSWER': {
      const session = state.activeSession;
      if (!session) return state;

      const question = session.questions[session.currentIndex];
      if (!question) return state;

      const isCorrect = action.payload.selectedIndex === question.correctIndex;
      const record: AnswerRecord = {
        questionId: question.id,
        categoryId: question.categoryId,
        difficulty: question.difficulty,
        selectedIndex: action.payload.selectedIndex,
        isCorrect,
        timeSpentSeconds: action.payload.timeSpentSeconds,
        answeredAt: new Date().toISOString(),
      };

      const updatedSession = reorderRemainingForAdaptive({
        ...session,
        answers: [...session.answers, record],
      });

      const updatedReviewItem = updateReviewSchedule(
        state.reviewMap[question.id],
        question.id,
        question.categoryId,
        isCorrect
      );

      const streakUpdated = updateStreakStats(state.userStats);
      const today = new Date().toISOString().slice(0, 10);
      const isSameDailyDate = streakUpdated.dailyProgressDate === today;
      const earnedPoints = isCorrect
        ? 20 + (action.payload.timeSpentSeconds <= 10 ? 10 : 0)
        : 5;

      const nextStats = {
        ...streakUpdated,
        totalQuestionsAnswered: streakUpdated.totalQuestionsAnswered + 1,
        totalCorrect: streakUpdated.totalCorrect + (isCorrect ? 1 : 0),
        totalPoints: streakUpdated.totalPoints + earnedPoints,
        dailyProgressCount: (isSameDailyDate ? streakUpdated.dailyProgressCount : 0) + 1,
        dailyProgressDate: today,
      };
      nextStats.readinessScore = calculateReadinessScore(nextStats);

      return {
        ...state,
        activeSession: updatedSession,
        userStats: nextStats,
        answerHistory: [...state.answerHistory, record],
        reviewMap: {
          ...state.reviewMap,
          [question.id]: updatedReviewItem,
        },
      };
    }

    case 'NEXT_QUESTION': {
      const session = state.activeSession;
      if (!session) return state;
      const nextIndex = session.currentIndex + 1;
      const today = new Date().toISOString().slice(0, 10);
      const isDailyChallenge = session.mode === 'timed_sprint';
      const shouldAwardDailyBonus =
        isDailyChallenge && state.userStats.dailyChallengeCompletedDate !== today;

      if (nextIndex >= session.questions.length) {
        return {
          ...state,
          activeSession: {
            ...session,
            completedAt: new Date().toISOString(),
          },
          userStats: {
            ...state.userStats,
            totalQuizzesCompleted: state.userStats.totalQuizzesCompleted + 1,
            totalPoints:
              state.userStats.totalPoints + (shouldAwardDailyBonus ? 50 : 0),
            dailyChallengeCompletedDate: shouldAwardDailyBonus
              ? today
              : state.userStats.dailyChallengeCompletedDate,
          },
        };
      }
      return {
        ...state,
        activeSession: {
          ...session,
          currentIndex: nextIndex,
        },
      };
    }

    case 'END_SESSION':
      return { ...state, activeSession: null };

    case 'SET_THEME':
      return { ...state, themePreference: action.payload };

    case 'SET_DAILY_GOAL':
      return {
        ...state,
        userStats: {
          ...state.userStats,
          dailyGoalTarget: Math.max(1, action.payload),
        },
      };

    case 'TOGGLE_BOOKMARK': {
      const exists = state.bookmarkedQuestionIds.includes(action.payload);
      return {
        ...state,
        bookmarkedQuestionIds: exists
          ? state.bookmarkedQuestionIds.filter((id) => id !== action.payload)
          : [action.payload, ...state.bookmarkedQuestionIds],
      };
    }

    case 'TOGGLE_FAVORITE_CATEGORY': {
      const exists = state.favoriteCategoryIds.includes(action.payload);
      return {
        ...state,
        favoriteCategoryIds: exists
          ? state.favoriteCategoryIds.filter((id) => id !== action.payload)
          : [action.payload, ...state.favoriteCategoryIds],
      };
    }

    case 'TOGGLE_COMPLETED_CATEGORY': {
      const exists = state.completedCategoryIds.includes(action.payload);
      return {
        ...state,
        completedCategoryIds: exists
          ? state.completedCategoryIds.filter((id) => id !== action.payload)
          : [action.payload, ...state.completedCategoryIds],
      };
    }

    case 'RECORD_VIEWED_CATEGORY': {
      const filtered = state.recentlyViewedCategoryIds.filter((id) => id !== action.payload);
      return {
        ...state,
        recentlyViewedCategoryIds: [action.payload, ...filtered].slice(0, 5),
      };
    }

    case 'COMPLETE_ONBOARDING':
      return { ...state, hasCompletedOnboarding: true };

    case 'REPLAY_ONBOARDING':
      return { ...state, hasCompletedOnboarding: false };

    case 'RESET_ALL':
      return { ...action.payload, isHydrated: true, activeSession: null };

    default:
      return state;
  }
}

interface QuizStoreContextValue {
  state: QuizStoreState;
  startQuiz: (
    mode: QuizMode,
    categoryId?: CategoryId | 'mixed',
    difficulty?: Difficulty | 'all',
    questionLimit?: number,
    topicTag?: string | 'all'
  ) => void;
  submitAnswer: (selectedIndex: number, timeSpentSeconds: number) => void;
  nextQuestion: () => void;
  endQuiz: () => void;
  setThemePreference: (theme: ThemePreference) => void;
  setDailyGoal: (target: number) => void;
  toggleBookmark: (questionId: string) => void;
  toggleFavoriteCategory: (categoryId: CategoryId) => void;
  toggleCompletedCategory: (categoryId: CategoryId) => void;
  recordViewedCategory: (categoryId: CategoryId) => void;
  completeOnboarding: () => void;
  replayOnboarding: () => void;
  resetProgress: () => void;
}

const QuizStoreContext = createContext<QuizStoreContextValue | null>(null);

export function QuizStoreProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(quizReducer, initialState);

  useEffect(() => {
    const loaded = loadAppState();
    dispatch({ type: 'HYDRATE', payload: loaded });
  }, []);

  useEffect(() => {
    if (!state.isHydrated) return;
    saveAppState({
      schemaVersion: state.schemaVersion,
      hasCompletedOnboarding: state.hasCompletedOnboarding,
      themePreference: state.themePreference,
      userStats: state.userStats,
      answerHistory: state.answerHistory,
      reviewMap: state.reviewMap,
      bookmarkedQuestionIds: state.bookmarkedQuestionIds,
      favoriteCategoryIds: state.favoriteCategoryIds,
      recentlyViewedCategoryIds: state.recentlyViewedCategoryIds,
      completedCategoryIds: state.completedCategoryIds,
    });
  }, [
    state.isHydrated,
    state.schemaVersion,
    state.hasCompletedOnboarding,
    state.themePreference,
    state.userStats,
    state.answerHistory,
    state.reviewMap,
    state.bookmarkedQuestionIds,
    state.favoriteCategoryIds,
    state.recentlyViewedCategoryIds,
    state.completedCategoryIds,
  ]);

  const startQuiz = useCallback(
    (
      mode: QuizMode,
      categoryId: CategoryId | 'mixed' = 'mixed',
      difficulty: Difficulty | 'all' = 'all',
      questionLimit: number = 5,
      topicTag: string | 'all' = 'all'
    ) => {
      const session = createQuizSession({
        mode,
        categoryId,
        difficulty,
        topicTag,
        questionLimit,
        reviewMap: state.reviewMap,
      });
      dispatch({ type: 'START_SESSION', payload: session });
    },
    [state.reviewMap]
  );

  const submitAnswer = useCallback((selectedIndex: number, timeSpentSeconds: number) => {
    dispatch({ type: 'SUBMIT_ANSWER', payload: { selectedIndex, timeSpentSeconds } });
  }, []);

  const nextQuestion = useCallback(() => {
    dispatch({ type: 'NEXT_QUESTION' });
  }, []);

  const endQuiz = useCallback(() => {
    dispatch({ type: 'END_SESSION' });
  }, []);

  const setThemePreference = useCallback((theme: ThemePreference) => {
    dispatch({ type: 'SET_THEME', payload: theme });
  }, []);

  const setDailyGoal = useCallback((target: number) => {
    dispatch({ type: 'SET_DAILY_GOAL', payload: target });
  }, []);

  const toggleBookmark = useCallback((questionId: string) => {
    dispatch({ type: 'TOGGLE_BOOKMARK', payload: questionId });
  }, []);

  const toggleFavoriteCategory = useCallback((categoryId: CategoryId) => {
    dispatch({ type: 'TOGGLE_FAVORITE_CATEGORY', payload: categoryId });
  }, []);

  const toggleCompletedCategory = useCallback((categoryId: CategoryId) => {
    dispatch({ type: 'TOGGLE_COMPLETED_CATEGORY', payload: categoryId });
  }, []);

  const recordViewedCategory = useCallback((categoryId: CategoryId) => {
    dispatch({ type: 'RECORD_VIEWED_CATEGORY', payload: categoryId });
  }, []);

  const completeOnboarding = useCallback(() => {
    dispatch({ type: 'COMPLETE_ONBOARDING' });
  }, []);

  const replayOnboarding = useCallback(() => {
    dispatch({ type: 'REPLAY_ONBOARDING' });
  }, []);

  const resetProgress = useCallback(() => {
    const fresh = resetAppState();
    dispatch({ type: 'RESET_ALL', payload: fresh });
  }, []);

  const value = useMemo(
    () => ({
      state,
      startQuiz,
      submitAnswer,
      nextQuestion,
      endQuiz,
      setThemePreference,
      setDailyGoal,
      toggleBookmark,
      toggleFavoriteCategory,
      toggleCompletedCategory,
      recordViewedCategory,
      completeOnboarding,
      replayOnboarding,
      resetProgress,
    }),
    [
      state,
      startQuiz,
      submitAnswer,
      nextQuestion,
      endQuiz,
      setThemePreference,
      setDailyGoal,
      toggleBookmark,
      toggleFavoriteCategory,
      toggleCompletedCategory,
      recordViewedCategory,
      completeOnboarding,
      replayOnboarding,
      resetProgress,
    ]
  );

  return <QuizStoreContext.Provider value={value}>{children}</QuizStoreContext.Provider>;
}

export function useQuizStore(): QuizStoreContextValue {
  const ctx = useContext(QuizStoreContext);
  if (!ctx) {
    throw new Error('useQuizStore must be used inside QuizStoreProvider');
  }
  return ctx;
}
