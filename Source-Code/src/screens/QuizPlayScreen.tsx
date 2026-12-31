import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { RADIUS, SPACING, TYPOGRAPHY, getWebGlassStyle } from '../theme/theme';
import { AppCard, FadeInView, PrimaryButton, ProgressBar, StatPill } from '../components';
import { useAppTheme, useQuizTimer, useResponsiveLayout } from '../hooks';
import { useQuizStore } from '../stores';
import { calculateAccuracy, formatDuration } from '../utils';

export function QuizPlayScreen() {
  const theme = useAppTheme();
  const router = useRouter();
  const { contentMaxWidth } = useResponsiveLayout();
  const {
    state,
    selectDraftAnswer,
    goToQuestion,
    finalizeQuiz,
    retryQuiz,
    endQuiz,
    toggleBookmark,
  } = useQuizStore();
  const session = state.activeSession;

  const [hoveredOption, setHoveredOption] = useState<number | null>(null);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [reviewFilter, setReviewFilter] = useState<'wrong' | 'all'>('wrong');
  const [showReviewList, setShowReviewList] = useState(true);
  const isCompleted = Boolean(session?.completedAt);

  useEffect(() => {
    if (!isCompleted) {
      setHasSubmitted(false);
    }
  }, [isCompleted, session?.id]);

  const { elapsedSeconds, resetTimer } = useQuizTimer(Boolean(session) && !isCompleted);
  const isTimedChallenge = session?.mode === 'timed_sprint';
  const timeLimitSeconds = (session?.questions.length ?? 5) * 18;
  const remainingSeconds = Math.max(0, timeLimitSeconds - elapsedSeconds);

  useEffect(() => {
    if (
      isTimedChallenge &&
      !isCompleted &&
      !hasSubmitted &&
      remainingSeconds === 0
    ) {
      setHasSubmitted(true);
      finalizeQuiz(elapsedSeconds);
    }
  }, [elapsedSeconds, finalizeQuiz, hasSubmitted, isCompleted, isTimedChallenge, remainingSeconds]);

  if (!session) return null;

  if (isCompleted) {
    const correctCount = session.answers.filter((a) => a.isCorrect).length;
    const unansweredCount = session.answers.filter((a) => a.selectedIndex < 0).length;
    const incorrectCount = session.answers.length - correctCount - unansweredCount;
    const wrongOrUnansweredCount = incorrectCount + unansweredCount;
    const accuracy = calculateAccuracy(correctCount, session.answers.length);
    const sessionPoints = correctCount * 20 + incorrectCount * 5;

    const reviewItems = session.questions
      .map((q, idx) => ({ question: q, answer: session.answers[idx], index: idx }))
      .filter((entry) => (reviewFilter === 'wrong' ? !entry.answer?.isCorrect : true));

    return (
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[styles.scrollContent, { alignItems: 'center' }]}
      >
        <View style={[styles.container, { maxWidth: Math.min(contentMaxWidth, 720), width: '100%' }]}>
          <FadeInView>
            <AppCard elevated style={styles.summaryCard}>
              <View
                style={[
                  styles.badgePill,
                  {
                    backgroundColor:
                      wrongOrUnansweredCount === 0 ? theme.successSoft : theme.goldSoft,
                  },
                ]}
              >
                <Text
                  style={[
                    TYPOGRAPHY.eyebrow,
                    { color: wrongOrUnansweredCount === 0 ? theme.success : theme.gold },
                  ]}
                >
                  {wrongOrUnansweredCount === 0 ? 'PERFECT SCORE!' : 'QUIZ RESULTS'}
                </Text>
              </View>

              <Text style={[styles.summaryScore, { color: theme.text }]}>
                {correctCount} / {session.answers.length}
              </Text>
              <Text style={[TYPOGRAPHY.body, styles.summarySub, { color: theme.textMuted }]}>
                Accuracy {accuracy}% • +{sessionPoints} pts • Time {formatDuration(elapsedSeconds)}
              </Text>

              <View style={styles.kpiRow}>
                <StatPill label="Correct" value={`${correctCount}`} accent={theme.success} />
                <StatPill label="Incorrect" value={`${incorrectCount}`} accent={theme.danger} />
                <StatPill label="Unanswered" value={`${unansweredCount}`} accent={theme.gold} />
                <StatPill
                  label="Time Taken"
                  value={formatDuration(elapsedSeconds)}
                  accent={theme.primary}
                />
              </View>

              <View style={styles.summaryActions}>
                {wrongOrUnansweredCount > 0 && (
                  <PrimaryButton
                    label={`Retry Wrong Answers (${wrongOrUnansweredCount}) →`}
                    onPress={() => {
                      resetTimer();
                      retryQuiz(true);
                    }}
                  />
                )}
                <PrimaryButton
                  label="Retry Full Quiz"
                  variant={wrongOrUnansweredCount > 0 ? 'secondary' : 'primary'}
                  onPress={() => {
                    resetTimer();
                    retryQuiz(false);
                  }}
                />
                <PrimaryButton
                  label={showReviewList ? 'Hide Answer Review' : 'View Answer Review'}
                  variant="outline"
                  onPress={() => setShowReviewList((prev) => !prev)}
                />
                <PrimaryButton
                  label="Go to Home"
                  variant="outline"
                  onPress={() => {
                    endQuiz();
                    router.replace('/');
                  }}
                />
              </View>
            </AppCard>
          </FadeInView>

          {showReviewList && (
            <>
              <View style={styles.reviewFilterRow}>
                <Pressable
                  onPress={() => setReviewFilter('wrong')}
                  style={[
                    styles.filterTab,
                    {
                      backgroundColor:
                        reviewFilter === 'wrong' ? theme.dangerSoft : theme.glassSurface,
                      borderColor:
                        reviewFilter === 'wrong' ? theme.danger : theme.glassBorder,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.filterTabText,
                      { color: reviewFilter === 'wrong' ? theme.danger : theme.textMuted },
                    ]}
                  >
                    Wrong / Unanswered ({wrongOrUnansweredCount})
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => setReviewFilter('all')}
                  style={[
                    styles.filterTab,
                    {
                      backgroundColor:
                        reviewFilter === 'all' ? theme.primarySoft : theme.glassSurface,
                      borderColor:
                        reviewFilter === 'all' ? theme.primary : theme.glassBorder,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.filterTabText,
                      { color: reviewFilter === 'all' ? theme.primary : theme.textMuted },
                    ]}
                  >
                    All Questions ({session.answers.length})
                  </Text>
                </Pressable>
              </View>

              {reviewItems.length === 0 ? (
                <AppCard>
                  <Text style={[TYPOGRAPHY.body, { color: theme.success, textAlign: 'center' }]}>
                    All questions answered correctly! Switch to “All Questions” to review explanations.
                  </Text>
                </AppCard>
              ) : (
                reviewItems.map(({ question: q, answer, index: idx }) => {
                  const isCorrect = answer?.isCorrect ?? false;
                  const isUnanswered = (answer?.selectedIndex ?? -1) < 0;
                  return (
                    <FadeInView key={q.id} delay={Math.min(idx * 40, 240)}>
                      <AppCard
                        style={[
                          styles.reviewCard,
                          {
                            borderColor: isCorrect
                              ? theme.success
                              : isUnanswered
                                ? theme.gold
                                : theme.danger,
                          },
                        ]}
                      >
                        <View style={styles.reviewHeader}>
                          <Text
                            style={[
                              TYPOGRAPHY.eyebrow,
                              {
                                color: isCorrect
                                  ? theme.success
                                  : isUnanswered
                                    ? theme.gold
                                    : theme.danger,
                              },
                            ]}
                          >
                            Q{idx + 1} •{' '}
                            {isCorrect
                              ? 'CORRECT ✓'
                              : isUnanswered
                                ? 'UNANSWERED'
                                : 'INCORRECT ✕'}
                          </Text>
                          <Text style={[TYPOGRAPHY.caption, { color: theme.textMuted }]}>
                            {q.difficulty.toUpperCase()}
                          </Text>
                        </View>

                        <Text style={[styles.reviewPrompt, { color: theme.text }]}>
                          {q.prompt}
                        </Text>
                        <Text
                          style={[
                            TYPOGRAPHY.caption,
                            {
                              color: isCorrect
                                ? theme.success
                                : isUnanswered
                                  ? theme.gold
                                  : theme.danger,
                            },
                          ]}
                        >
                          Your answer:{' '}
                          {isUnanswered
                            ? 'Not answered'
                            : q.options[answer.selectedIndex]}
                        </Text>
                        {!isCorrect && (
                          <Text style={[TYPOGRAPHY.caption, { color: theme.success }]}>
                            Correct answer: {q.options[q.correctIndex]}
                          </Text>
                        )}
                        <View
                          style={[styles.explainBox, { backgroundColor: theme.surfaceElevated }]}
                        >
                          <Text
                            style={[
                              TYPOGRAPHY.eyebrow,
                              { color: theme.primary, marginBottom: 2 },
                            ]}
                          >
                            EXPLANATION
                          </Text>
                          <Text style={[TYPOGRAPHY.caption, { color: theme.text }]}>
                            {q.explanation}
                          </Text>
                        </View>
                      </AppCard>
                    </FadeInView>
                  );
                })
              )}
            </>
          )}
        </View>
      </ScrollView>
    );
  }

  const question = session.questions[session.currentIndex];
  const selectedIndex = session.draftSelections[question.id] ?? null;
  const answeredCount = session.questions.filter(
    (q) => session.draftSelections[q.id] !== undefined
  ).length;
  const allAnswered = answeredCount === session.questions.length;
  const isBookmarked = state.bookmarkedQuestionIds.includes(question.id);
  const progress = answeredCount / Math.max(1, session.questions.length);

  const handleSubmit = () => {
    if (!allAnswered || hasSubmitted || isCompleted) return;
    setHasSubmitted(true);
    finalizeQuiz(elapsedSeconds);
  };

  return (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={[styles.scrollContent, { alignItems: 'center' }]}
    >
      <View style={[styles.container, { maxWidth: Math.min(contentMaxWidth, 720), width: '100%' }]}>
        <View style={styles.topBar}>
          <Pressable
            onPress={endQuiz}
            style={[
              styles.topPill,
              getWebGlassStyle(12),
              { backgroundColor: theme.glassSurface, borderColor: theme.glassBorder },
            ]}
          >
            <Text style={[styles.exitText, { color: theme.textMuted }]}>← Exit</Text>
          </Pressable>

          <View
            style={[
              styles.topPill,
              getWebGlassStyle(12),
              { backgroundColor: theme.primarySoft, borderColor: theme.glassBorder },
            ]}
          >
            <Text style={[styles.metaText, { color: isTimedChallenge && remainingSeconds <= 20 ? theme.danger : theme.primary }]}>
              {answeredCount}/{session.questions.length} •{' '}
              {isTimedChallenge
                ? `⏱ ${formatDuration(remainingSeconds)}`
                : formatDuration(elapsedSeconds)}
            </Text>
          </View>

          <Pressable
            onPress={() => toggleBookmark(question.id)}
            style={[
              styles.topPill,
              getWebGlassStyle(12),
              {
                backgroundColor: isBookmarked ? theme.primarySoft : theme.glassSurface,
                borderColor: isBookmarked ? theme.primary : theme.glassBorder,
              },
            ]}
          >
            <Text style={[styles.metaText, { color: isBookmarked ? theme.primary : theme.gold }]}>
              {isBookmarked ? '🔖 Saved' : 'Bookmark'}
            </Text>
          </Pressable>
        </View>

        <ProgressBar progress={progress} />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.navStrip}
        >
          {session.questions.map((q, idx) => {
            const isCurrent = idx === session.currentIndex;
            const isAnswered = session.draftSelections[q.id] !== undefined;
            return (
              <Pressable
                key={q.id}
                onPress={() => {
                  setHoveredOption(null);
                  goToQuestion(idx);
                }}
                style={[
                  styles.qNavPill,
                  {
                    backgroundColor: isCurrent
                      ? theme.primary
                      : isAnswered
                        ? theme.primarySoft
                        : theme.glassSurface,
                    borderColor: isCurrent
                      ? theme.primary
                      : isAnswered
                        ? theme.glassHighlight
                        : theme.glassBorder,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.qNavText,
                    {
                      color: isCurrent
                        ? '#FFFFFF'
                        : isAnswered
                          ? theme.primary
                          : theme.textMuted,
                    },
                  ]}
                >
                  {idx + 1}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <FadeInView key={question.id}>
          <AppCard elevated style={{ borderColor: theme.glassHighlight }}>
            <Text style={[TYPOGRAPHY.eyebrow, { color: theme.gold, marginBottom: 6 }]}>
              QUESTION {session.currentIndex + 1} OF {session.questions.length} •{' '}
              {question.difficulty.toUpperCase()}
            </Text>
            <Text style={[styles.prompt, { color: theme.text }]}>{question.prompt}</Text>
          </AppCard>
        </FadeInView>

        <View style={styles.optionsList}>
          {question.options.map((option, idx) => {
            const isSelected = selectedIndex === idx;
            const isHovered = hoveredOption === idx;

            const bg = isSelected
              ? theme.primarySoft
              : isHovered
                ? theme.glassHover
                : theme.glassSurface;
            const border = isSelected
              ? theme.primary
              : isHovered
                ? theme.glassHighlight
                : theme.glassBorder;

            return (
              <Pressable
                key={option}
                onPress={() => selectDraftAnswer(question.id, idx)}
                onHoverIn={() => setHoveredOption(idx)}
                onHoverOut={() => setHoveredOption(null)}
                style={[
                  styles.optionButton,
                  getWebGlassStyle(14),
                  { backgroundColor: bg, borderColor: border },
                ]}
              >
                <Text style={[styles.optionIndex, { color: theme.primary }]}>
                  {String.fromCharCode(65 + idx)}
                </Text>
                <Text style={[styles.optionText, { color: theme.text }]}>{option}</Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.prevNextRow}>
          <View style={{ flex: 1 }}>
            <PrimaryButton
              label="← Previous"
              variant="outline"
              disabled={session.currentIndex === 0}
              onPress={() => {
                setHoveredOption(null);
                goToQuestion(session.currentIndex - 1);
              }}
            />
          </View>
          <View style={{ flex: 1 }}>
            <PrimaryButton
              label="Next →"
              variant="secondary"
              disabled={session.currentIndex >= session.questions.length - 1}
              onPress={() => {
                setHoveredOption(null);
                goToQuestion(session.currentIndex + 1);
              }}
            />
          </View>
        </View>

        <PrimaryButton
          disabled={!allAnswered || hasSubmitted}
          label={
            hasSubmitted
              ? 'Submitted ✓'
              : allAnswered
                ? 'Submit & View Results →'
                : `Answer All Questions (${answeredCount}/${session.questions.length})`
          }
          onPress={handleSubmit}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    padding: SPACING.md,
    paddingBottom: SPACING.xl,
  },
  container: {
    gap: SPACING.md,
  },
  summaryCard: {
    gap: SPACING.sm,
    alignItems: 'center',
    padding: SPACING.lg,
  },
  badgePill: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
  summaryScore: {
    fontSize: 44,
    fontWeight: '900',
    marginTop: SPACING.xs,
  },
  summarySub: {
    textAlign: 'center',
  },
  kpiRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xs,
    width: '100%',
    marginVertical: SPACING.xs,
  },
  summaryActions: {
    width: '100%',
    gap: SPACING.sm,
  },
  reviewFilterRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  filterTab: {
    flex: 1,
    alignItems: 'center',
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    paddingVertical: 9,
  },
  filterTabText: {
    fontSize: 12.5,
    fontWeight: '800',
  },
  reviewCard: {
    gap: 6,
  },
  reviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  reviewPrompt: {
    fontSize: 15,
    fontWeight: '700',
    lineHeight: 22,
  },
  explainBox: {
    borderRadius: RADIUS.sm,
    padding: 10,
    marginTop: 4,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  topPill: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
  },
  exitText: {
    fontSize: 13,
    fontWeight: '700',
  },
  metaText: {
    fontSize: 12,
    fontWeight: '800',
  },
  navStrip: {
    gap: 8,
    paddingVertical: 2,
  },
  qNavPill: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qNavText: {
    fontSize: 13,
    fontWeight: '800',
  },
  prompt: {
    fontSize: 19,
    fontWeight: '700',
    lineHeight: 28,
  },
  optionsList: {
    gap: SPACING.sm,
  },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    padding: SPACING.md,
  },
  optionIndex: {
    fontSize: 13,
    fontWeight: '900',
    width: 22,
  },
  optionText: {
    fontSize: 15,
    fontWeight: '600',
    flex: 1,
  },
  prevNextRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
});
