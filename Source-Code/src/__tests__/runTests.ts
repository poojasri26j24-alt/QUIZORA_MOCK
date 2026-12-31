const assert = {
  equal(actual: unknown, expected: unknown, msg?: string) {
    if (actual !== expected) {
      throw new Error(msg ?? `Expected ${String(expected)} but got ${String(actual)}`);
    }
  },
  deepEqual(actual: unknown, expected: unknown, msg?: string) {
    if (JSON.stringify(actual) !== JSON.stringify(expected)) {
      throw new Error(msg ?? `Expected ${JSON.stringify(expected)} but got ${JSON.stringify(actual)}`);
    }
  },
  ok(cond: unknown, msg?: string) {
    if (!cond) {
      throw new Error(msg ?? 'Assertion failed');
    }
  },
};
import { DEFAULT_USER_STATS } from '../database/schema';
import { CREATE_TABLES_SQL } from '../database/sqliteSchema';
import { loadAppState, resetAppState, saveAppState } from '../database/storage';
import { evaluateAchievements } from '../services/achievementService';
import { getNextAdaptiveDifficulty } from '../services/adaptiveDifficultyService';
import {
  computeScoreImprovement,
  computeTopicMastery,
  computeWeeklyActivity,
  updateStreakStats,
} from '../services/analyticsService';
import {
  getCategories,
  getLearningGuides,
  getQuestions,
  registerContentPack,
  validateQuestion,
} from '../services/contentRegistry';
import {
  createQuizSession,
  getFilteredQuestions,
  shuffleQuestionOptions,
} from '../services/quizEngine';
import { getDueQuestionIds, updateReviewSchedule } from '../services/spacedRepetitionService';
import { calculateAccuracy, calculateReadinessScore, formatDuration } from '../utils';

function runAllTests(): void {
  // 1. Utility Calculations
  assert.equal(formatDuration(0), '00:00');
  assert.equal(formatDuration(95), '01:35');
  assert.equal(calculateAccuracy(0, 0), 0);
  assert.equal(calculateAccuracy(17, 20), 85);
  assert.equal(
    calculateReadinessScore({
      ...DEFAULT_USER_STATS,
      totalQuestionsAnswered: 40,
      totalCorrect: 40,
      currentStreakDays: 5,
    }),
    100
  );

  // 2. Content & Categories (10 categories, 10 guides, 30 questions)
  assert.equal(getCategories().length, 10);
  assert.equal(getLearningGuides().length, 10);
  assert.equal(getQuestions().length, 30);

  // 3. Quiz Filtering & Option Randomisation
  const easyTamil = getFilteredQuestions('tamil_culture', 'easy', 'all');
  assert.equal(easyTamil.length, 1);
  assert.equal(easyTamil[0].options.length, 4);

  const sampleQ = easyTamil[0];
  const shuffled = shuffleQuestionOptions(sampleQ);
  assert.equal(shuffled.options.length, 4);
  assert.equal(
    shuffled.options[shuffled.correctIndex],
    sampleQ.options[sampleQ.correctIndex],
    'Shuffled correctIndex must point to the exact same correct option text'
  );

  const session = createQuizSession({
    mode: 'standard',
    categoryId: 'mixed',
    difficulty: 'all',
    questionLimit: 10,
  });
  assert.equal(session.questions.length, 10);
  assert.deepEqual(session.draftSelections, {});

  // 4. Adaptive Difficulty & Spaced Repetition
  assert.equal(
    getNextAdaptiveDifficulty('easy', [
      {
        questionId: 'tc-1',
        categoryId: 'tamil_culture',
        difficulty: 'easy',
        selectedIndex: 1,
        isCorrect: true,
        timeSpentSeconds: 8,
        answeredAt: new Date().toISOString(),
      },
    ]),
    'medium'
  );

  const missedReview = updateReviewSchedule(undefined, 'tc-1', 'tamil_culture', false);
  assert.equal(missedReview.repetitions, 0);
  const dueIds = getDueQuestionIds({ 'tc-1': missedReview });
  assert.ok(dueIds.includes('tc-1'));

  // 5. Analytics & Streak Calculations
  const streak1 = updateStreakStats(DEFAULT_USER_STATS);
  assert.equal(streak1.currentStreakDays, 1);

  const nowIso = new Date().toISOString();
  const weekly = computeWeeklyActivity([
    {
      questionId: 'tc-1',
      categoryId: 'tamil_culture',
      difficulty: 'easy',
      selectedIndex: 1,
      isCorrect: true,
      timeSpentSeconds: 5,
      answeredAt: nowIso,
    },
  ]);
  assert.equal(weekly.length, 7);
  assert.equal(weekly[6].answeredCount, 1);
  assert.equal(weekly[6].accuracyPercent, 100);

  const mastery = computeTopicMastery([
    {
      questionId: 'tc-1',
      categoryId: 'tamil_culture',
      difficulty: 'easy',
      selectedIndex: 1,
      isCorrect: true,
      timeSpentSeconds: 6,
      answeredAt: nowIso,
    },
  ]);
  const tamilMastery = mastery.find((m) => m.categoryId === 'tamil_culture');
  assert.equal(tamilMastery?.accuracyPercent, 100);

  const improvement = computeScoreImprovement([
    {
      id: '2',
      mode: 'standard',
      categoryId: 'mixed',
      correctCount: 5,
      totalCount: 5,
      accuracyPercent: 100,
      pointsEarned: 100,
      durationSeconds: 30,
      completedAt: nowIso,
    },
    {
      id: '1',
      mode: 'standard',
      categoryId: 'mixed',
      correctCount: 3,
      totalCount: 5,
      accuracyPercent: 60,
      pointsEarned: 70,
      durationSeconds: 40,
      completedAt: nowIso,
    },
  ]);
  assert.equal(improvement.improvementDelta, 40);

  // 6. Achievements & Duplicate-Reward Prevention
  const firstAward = evaluateAchievements({
    stats: { ...DEFAULT_USER_STATS, totalQuizzesCompleted: 1 },
    completedCategoriesCount: 0,
    bookmarksCount: 0,
    existingUnlockedIds: [],
    existingClaimedRewardIds: [],
  });
  assert.ok(firstAward.unlockedBadgeIds.includes('first_quiz'));
  assert.equal(firstAward.newlyAwardedPoints, 25);

  const duplicateAward = evaluateAchievements({
    stats: { ...DEFAULT_USER_STATS, totalQuizzesCompleted: 2 },
    completedCategoriesCount: 0,
    bookmarksCount: 0,
    existingUnlockedIds: firstAward.unlockedBadgeIds,
    existingClaimedRewardIds: firstAward.claimedRewardIds,
  });
  assert.equal(duplicateAward.newlyAwardedPoints, 0, 'Must never award duplicate badge points');

  // 7. Expandable Content Validation
  const invalidErr = validateQuestion({
    id: 'bad-1',
    categoryId: 'tamil_culture',
    difficulty: 'easy',
    prompt: 'Only two options?',
    options: ['A', 'B'],
    correctIndex: 0,
    explanation: 'Invalid',
    tags: ['test'],
  });
  assert.ok(invalidErr !== null);

  const packResult = registerContentPack({
    questions: [
      {
        id: 'bad-2',
        categoryId: 'tamil_culture',
        difficulty: 'easy',
        prompt: 'Bad index',
        options: ['A', 'B', 'C', 'D'],
        correctIndex: 9,
        explanation: 'Out of bounds',
        tags: ['test'],
      },
    ],
  });
  assert.equal(packResult.addedQuestions, 0);
  assert.equal(packResult.errors.length, 1);

  // 8. Database Schema & Storage Roundtrip
  const expectedTables = [
    'users',
    'categories',
    'topics',
    'questions',
    'attempts',
    'answers',
    'bookmarks',
    'challenges',
    'achievements',
    'settings',
  ];
  expectedTables.forEach((tbl) => {
    assert.ok(
      CREATE_TABLES_SQL.includes(`CREATE TABLE IF NOT EXISTS ${tbl}`),
      `Missing SQLite table: ${tbl}`
    );
  });

  const fresh = resetAppState();
  saveAppState({ ...fresh, soundEnabled: false });
  const loaded = loadAppState();
  assert.equal(loaded.soundEnabled, false);
  resetAppState();

  console.log('ALL QUIZORA TESTS PASSED (calculations, quiz engine, rewards, expandable content, SQLite schema, storage)');
}

runAllTests();
