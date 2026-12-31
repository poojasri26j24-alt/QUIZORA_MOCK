import React, { createContext, useCallback, useContext, useEffect, useMemo, useReducer } from 'react';
import {
  DEFAULT_APP_STATE,
  PersistedAppState,
  hydrateFromDatabase,
  resetDatabase,
  syncToDatabase,
} from '../database';
import {
  createQuizSession,
  evaluateAchievements,
  reorderRemainingForAdaptive,
  updateReviewSchedule,
  updateStreakStats,
} from '../services';
import {
  AnswerRecord,
  CategoryId,
  Difficulty,
  QuizHistoryEntry,
  QuizMode,
  QuizSession,
  ThemePreference,
  UserProfile,
} from '../types';
import { calculateAccuracy, calculateReadinessScore } from '../utils';

interface QuizStoreState extends PersistedAppState {
  isHydrated: boolean;
  activeSession: QuizSession | null;
}

type QuizAction =
  | { type: 'HYDRATE'; payload: PersistedAppState }
  | { type: 'START_SESSION'; payload: QuizSession }
  | { type: 'SELECT_DRAFT_ANSWER'; payload: { questionId: string; selectedIndex: number } }
  | { type: 'GO_TO_QUESTION'; payload: number }
  | { type: 'FINALIZE_QUIZ'; payload: { totalElapsedSeconds: number } }
  | { type: 'RETRY_QUIZ'; payload: { wrongOnly: boolean } }
  | { type: 'SUBMIT_ANSWER'; payload: { selectedIndex: number; timeSpentSeconds: number } }
  | { type: 'NEXT_QUESTION' }
  | { type: 'END_SESSION' }
  | { type: 'SET_THEME'; payload: ThemePreference }
  | { type: 'SET_SOUND_ENABLED'; payload: boolean }
  | { type: 'SET_NOTIFICATIONS_ENABLED'; payload: boolean }
  | { type: 'CLEAR_BOOKMARKS' }
  | { type: 'UPDATE_PROFILE'; payload: Partial<UserProfile> }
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

    case 'SELECT_DRAFT_ANSWER': {
      const session = state.activeSession;
      if (!session) return state;
      return {
        ...state,
        activeSession: {
          ...session,
          draftSelections: {
            ...session.draftSelections,
            [action.payload.questionId]: action.payload.selectedIndex,
          },
        },
      };
    }

    case 'GO_TO_QUESTION': {
      const session = state.activeSession;
      if (!session) return state;
      const clamped = Math.max(
        0,
        Math.min(session.questions.length - 1, action.payload)
      );
      return {
        ...state,
        activeSession: {
          ...session,
          currentIndex: clamped,
        },
      };
    }

    case 'FINALIZE_QUIZ': {
      const session = state.activeSession;
      if (!session || session.completedAt) return state;
      const nowIso = new Date().toISOString();
      const today = nowIso.slice(0, 10);
      const avgSeconds = Math.max(
        1,
        Math.round(action.payload.totalElapsedSeconds / Math.max(1, session.questions.length))
      );

      const records: AnswerRecord[] = session.questions.map((q) => {
        const selectedIndex = session.draftSelections[q.id] ?? -1;
        return {
          questionId: q.id,
          categoryId: q.categoryId,
          difficulty: q.difficulty,
          selectedIndex,
          isCorrect: selectedIndex >= 0 && selectedIndex === q.correctIndex,
          timeSpentSeconds: avgSeconds,
          answeredAt: nowIso,
        };
      });

      const nextReviewMap = { ...state.reviewMap };
      let earnedPoints = 0;
      let correctCount = 0;
      records.forEach((rec) => {
        if (rec.isCorrect) {
          correctCount += 1;
          earnedPoints += 20 + (rec.timeSpentSeconds <= 10 ? 10 : 0);
        } else {
          earnedPoints += 5;
        }
        nextReviewMap[rec.questionId] = updateReviewSchedule(
          nextReviewMap[rec.questionId],
          rec.questionId,
          rec.categoryId,
          rec.isCorrect
        );
      });

      const streakUpdated = updateStreakStats(state.userStats);
      const isSameDailyDate = streakUpdated.dailyProgressDate === today;
      const isDailyChallenge = session.mode === 'timed_sprint';
      const dailyRewardKey = `daily_${today}`;
      const shouldAwardDailyBonus =
        isDailyChallenge && !state.claimedRewardIds.includes(dailyRewardKey);

      const claimedWithDaily = shouldAwardDailyBonus
        ? [...state.claimedRewardIds, dailyRewardKey]
        : state.claimedRewardIds;

      const preBadgeStats = {
        ...streakUpdated,
        totalQuizzesCompleted: streakUpdated.totalQuizzesCompleted + 1,
        totalQuestionsAnswered: streakUpdated.totalQuestionsAnswered + records.length,
        totalCorrect: streakUpdated.totalCorrect + correctCount,
        totalPoints:
          streakUpdated.totalPoints + earnedPoints + (shouldAwardDailyBonus ? 50 : 0),
        dailyProgressCount:
          (isSameDailyDate ? streakUpdated.dailyProgressCount : 0) + records.length,
        dailyProgressDate: today,
        dailyChallengeCompletedDate: shouldAwardDailyBonus
          ? today
          : streakUpdated.dailyChallengeCompletedDate,
      };
      preBadgeStats.readinessScore = calculateReadinessScore(preBadgeStats);

      const badgeResult = evaluateAchievements({
        stats: preBadgeStats,
        completedCategoriesCount: state.completedCategoryIds.length,
        bookmarksCount: state.bookmarkedQuestionIds.length,
        existingUnlockedIds: state.unlockedBadgeIds,
        existingClaimedRewardIds: claimedWithDaily,
      });

      const nextStats = {
        ...preBadgeStats,
        totalPoints: preBadgeStats.totalPoints + badgeResult.newlyAwardedPoints,
      };

      const historyEntry: QuizHistoryEntry = {
        id: session.id,
        mode: session.mode,
        categoryId: session.categoryId,
        correctCount,
        totalCount: records.length,
        accuracyPercent: calculateAccuracy(correctCount, records.length),
        pointsEarned:
          earnedPoints + (shouldAwardDailyBonus ? 50 : 0) + badgeResult.newlyAwardedPoints,
        durationSeconds: action.payload.totalElapsedSeconds,
        completedAt: nowIso,
      };

      return {
        ...state,
        activeSession: {
          ...session,
          answers: records,
          completedAt: nowIso,
        },
        userStats: nextStats,
        answerHistory: [...state.answerHistory, ...records],
        quizHistory: [historyEntry, ...state.quizHistory].slice(0, 20),
        reviewMap: nextReviewMap,
        unlockedBadgeIds: badgeResult.unlockedBadgeIds,
        claimedRewardIds: badgeResult.claimedRewardIds,
      };
    }

    case 'RETRY_QUIZ': {
      const session = state.activeSession;
      if (!session) return state;
      const wrongIds = new Set(
        session.answers.filter((a) => !a.isCorrect).map((a) => a.questionId)
      );
      const sourceQuestions =
        action.payload.wrongOnly && wrongIds.size > 0
          ? session.questions.filter((q) => wrongIds.has(q.id))
          : session.questions;

      return {
        ...state,
        activeSession: {
          ...session,
          id: `session_${Date.now()}`,
          questions: sourceQuestions,
          currentIndex: 0,
          answers: [],
          draftSelections: {},
          startedAt: new Date().toISOString(),
          completedAt: undefined,
        },
      };
    }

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

    case 'SET_SOUND_ENABLED':
      return { ...state, soundEnabled: action.payload };

    case 'SET_NOTIFICATIONS_ENABLED':
      return { ...state, notificationsEnabled: action.payload };

    case 'CLEAR_BOOKMARKS':
      return { ...state, bookmarkedQuestionIds: [] };

    case 'UPDATE_PROFILE':
      return {
        ...state,
        userProfile: {
          ...state.userProfile,
          ...action.payload,
        },
      };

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
      const nextBookmarks = exists
        ? state.bookmarkedQuestionIds.filter((id) => id !== action.payload)
        : [action.payload, ...state.bookmarkedQuestionIds];

      const badgeResult = evaluateAchievements({
        stats: state.userStats,
        completedCategoriesCount: state.completedCategoryIds.length,
        bookmarksCount: nextBookmarks.length,
        existingUnlockedIds: state.unlockedBadgeIds,
        existingClaimedRewardIds: state.claimedRewardIds,
      });

      return {
        ...state,
        bookmarkedQuestionIds: nextBookmarks,
        unlockedBadgeIds: badgeResult.unlockedBadgeIds,
        claimedRewardIds: badgeResult.claimedRewardIds,
        userStats: {
          ...state.userStats,
          totalPoints: state.userStats.totalPoints + badgeResult.newlyAwardedPoints,
        },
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
      const nextCompleted = exists
        ? state.completedCategoryIds.filter((id) => id !== action.payload)
        : [action.payload, ...state.completedCategoryIds];

      const badgeResult = evaluateAchievements({
        stats: state.userStats,
        completedCategoriesCount: nextCompleted.length,
        bookmarksCount: state.bookmarkedQuestionIds.length,
        existingUnlockedIds: state.unlockedBadgeIds,
        existingClaimedRewardIds: state.claimedRewardIds,
      });

      return {
        ...state,
        completedCategoryIds: nextCompleted,
        unlockedBadgeIds: badgeResult.unlockedBadgeIds,
        claimedRewardIds: badgeResult.claimedRewardIds,
        userStats: {
          ...state.userStats,
          totalPoints: state.userStats.totalPoints + badgeResult.newlyAwardedPoints,
        },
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
  selectDraftAnswer: (questionId: string, selectedIndex: number) => void;
  goToQuestion: (index: number) => void;
  finalizeQuiz: (totalElapsedSeconds: number) => void;
  retryQuiz: (wrongOnly?: boolean) => void;
  submitAnswer: (selectedIndex: number, timeSpentSeconds: number) => void;
  nextQuestion: () => void;
  endQuiz: () => void;
  setThemePreference: (theme: ThemePreference) => void;
  setSoundEnabled: (enabled: boolean) => void;
  setNotificationsEnabled: (enabled: boolean) => void;
  clearBookmarks: () => void;
  updateProfile: (patch: Partial<UserProfile>) => void;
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
    let active = true;
    void hydrateFromDatabase().then((loaded) => {
      if (active) {
        dispatch({ type: 'HYDRATE', payload: loaded });
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!state.isHydrated) return;
    void syncToDatabase({
      schemaVersion: state.schemaVersion,
      hasCompletedOnboarding: state.hasCompletedOnboarding,
      themePreference: state.themePreference,
      soundEnabled: state.soundEnabled,
      notificationsEnabled: state.notificationsEnabled,
      userProfile: state.userProfile,
      userStats: state.userStats,
      answerHistory: state.answerHistory,
      quizHistory: state.quizHistory,
      reviewMap: state.reviewMap,
      bookmarkedQuestionIds: state.bookmarkedQuestionIds,
      favoriteCategoryIds: state.favoriteCategoryIds,
      recentlyViewedCategoryIds: state.recentlyViewedCategoryIds,
      completedCategoryIds: state.completedCategoryIds,
      unlockedBadgeIds: state.unlockedBadgeIds,
      claimedRewardIds: state.claimedRewardIds,
    });
  }, [
    state.isHydrated,
    state.schemaVersion,
    state.hasCompletedOnboarding,
    state.themePreference,
    state.soundEnabled,
    state.notificationsEnabled,
    state.userProfile,
    state.userStats,
    state.answerHistory,
    state.quizHistory,
    state.reviewMap,
    state.bookmarkedQuestionIds,
    state.favoriteCategoryIds,
    state.recentlyViewedCategoryIds,
    state.completedCategoryIds,
    state.unlockedBadgeIds,
    state.claimedRewardIds,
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

  const selectDraftAnswer = useCallback((questionId: string, selectedIndex: number) => {
    dispatch({ type: 'SELECT_DRAFT_ANSWER', payload: { questionId, selectedIndex } });
  }, []);

  const goToQuestion = useCallback((index: number) => {
    dispatch({ type: 'GO_TO_QUESTION', payload: index });
  }, []);

  const finalizeQuiz = useCallback((totalElapsedSeconds: number) => {
    dispatch({ type: 'FINALIZE_QUIZ', payload: { totalElapsedSeconds } });
  }, []);

  const retryQuiz = useCallback((wrongOnly: boolean = false) => {
    dispatch({ type: 'RETRY_QUIZ', payload: { wrongOnly } });
  }, []);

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

  const setSoundEnabled = useCallback((enabled: boolean) => {
    dispatch({ type: 'SET_SOUND_ENABLED', payload: enabled });
  }, []);

  const setNotificationsEnabled = useCallback((enabled: boolean) => {
    dispatch({ type: 'SET_NOTIFICATIONS_ENABLED', payload: enabled });
  }, []);

  const clearBookmarks = useCallback(() => {
    dispatch({ type: 'CLEAR_BOOKMARKS' });
  }, []);

  const updateProfile = useCallback((patch: Partial<UserProfile>) => {
    dispatch({ type: 'UPDATE_PROFILE', payload: patch });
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
    void resetDatabase().then((fresh) => {
      dispatch({ type: 'RESET_ALL', payload: fresh });
    });
  }, []);

  const value = useMemo(
    () => ({
      state,
      startQuiz,
      selectDraftAnswer,
      goToQuestion,
      finalizeQuiz,
      retryQuiz,
      submitAnswer,
      nextQuestion,
      endQuiz,
      setThemePreference,
      setSoundEnabled,
      setNotificationsEnabled,
      clearBookmarks,
      updateProfile,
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
      selectDraftAnswer,
      goToQuestion,
      finalizeQuiz,
      retryQuiz,
      submitAnswer,
      nextQuestion,
      endQuiz,
      setThemePreference,
      setSoundEnabled,
      setNotificationsEnabled,
      clearBookmarks,
      updateProfile,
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
