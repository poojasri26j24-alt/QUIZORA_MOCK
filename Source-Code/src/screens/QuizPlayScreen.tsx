import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { RADIUS, SPACING, TYPOGRAPHY, getWebGlassStyle } from '../app/theme';
import { AppCard, FadeInView, PrimaryButton, ProgressBar } from '../components';
import { useAppTheme, useQuizTimer, useResponsiveLayout } from '../hooks';
import { useQuizStore } from '../stores';
import { calculateAccuracy, formatDuration } from '../utils';

export function QuizPlayScreen() {
  const theme = useAppTheme();
  const { contentMaxWidth } = useResponsiveLayout();
  const { state, submitAnswer, nextQuestion, endQuiz, toggleBookmark } = useQuizStore();
  const session = state.activeSession;

  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [hoveredOption, setHoveredOption] = useState<number | null>(null);
  const isCompleted = Boolean(session?.completedAt);

  const { elapsedSeconds, resetTimer } = useQuizTimer(Boolean(session) && !isCompleted);

  if (!session) return null;

  if (isCompleted) {
    const correctCount = session.answers.filter((a) => a.isCorrect).length;
    const accuracy = calculateAccuracy(correctCount, session.answers.length);

    return (
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[styles.scrollContent, { alignItems: 'center' }]}
      >
        <View style={[styles.container, { maxWidth: Math.min(contentMaxWidth, 720), width: '100%' }]}>
          <FadeInView>
            <AppCard elevated style={styles.summaryCard}>
              <View style={[styles.badgePill, { backgroundColor: theme.goldSoft }]}>
                <Text style={[TYPOGRAPHY.eyebrow, { color: theme.gold }]}>
                  FINAL QUIZ RESULTS
                </Text>
              </View>
              <Text style={[styles.summaryScore, { color: theme.text }]}>
                {correctCount} / {session.answers.length}
              </Text>
              <Text style={[TYPOGRAPHY.body, styles.summarySub, { color: theme.textMuted }]}>
                Accuracy {accuracy}% • Total Points: {state.userStats.totalPoints} pts
              </Text>
              <View style={{ width: '100%' }}>
                <PrimaryButton label="Return to Dashboard" onPress={endQuiz} />
              </View>
            </AppCard>
          </FadeInView>

          <Text style={[TYPOGRAPHY.h2, { color: theme.text }]}>
            Answer Review ({session.answers.length})
          </Text>

          {session.questions.map((q, idx) => {
            const answer = session.answers[idx];
            const isCorrect = answer?.isCorrect ?? false;
            return (
              <FadeInView key={q.id} delay={Math.min(idx * 40, 240)}>
                <AppCard
                  style={[
                    styles.reviewCard,
                    { borderColor: isCorrect ? theme.success : theme.danger },
                  ]}
                >
                  <View style={styles.reviewHeader}>
                    <Text
                      style={[
                        TYPOGRAPHY.eyebrow,
                        { color: isCorrect ? theme.success : theme.danger },
                      ]}
                    >
                      Q{idx + 1} • {isCorrect ? 'CORRECT ✓' : 'INCORRECT ✕'}
                    </Text>
                    <Text style={[TYPOGRAPHY.caption, { color: theme.textMuted }]}>
                      {answer?.timeSpentSeconds ?? 0}s
                    </Text>
                  </View>

                  <Text style={[styles.reviewPrompt, { color: theme.text }]}>{q.prompt}</Text>
                  <Text style={[TYPOGRAPHY.caption, { color: theme.textMuted }]}>
                    Your answer: {q.options[answer?.selectedIndex ?? 0]}
                  </Text>
                  {!isCorrect && (
                    <Text style={[TYPOGRAPHY.caption, { color: theme.success }]}>
                      Correct answer: {q.options[q.correctIndex]}
                    </Text>
                  )}
                  <View style={[styles.explainBox, { backgroundColor: theme.surfaceElevated }]}>
                    <Text style={[TYPOGRAPHY.caption, { color: theme.text }]}>
                      {q.explanation}
                    </Text>
                  </View>
                </AppCard>
              </FadeInView>
            );
          })}
        </View>
      </ScrollView>
    );
  }

  const question = session.questions[session.currentIndex];
  const isBookmarked = state.bookmarkedQuestionIds.includes(question.id);
  const progress = (session.currentIndex + 1) / Math.max(1, session.questions.length);

  const handleConfirmNext = () => {
    if (selectedIndex === null) return;
    submitAnswer(selectedIndex, elapsedSeconds);
    setSelectedIndex(null);
    setHoveredOption(null);
    resetTimer();
    nextQuestion();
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
            <Text style={[styles.metaText, { color: theme.primary }]}>
              Q{session.currentIndex + 1}/{session.questions.length} •{' '}
              {question.difficulty.toUpperCase()}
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
              {isBookmarked ? '🔖 Saved' : formatDuration(elapsedSeconds)}
            </Text>
          </Pressable>
        </View>

        <ProgressBar progress={progress} />

        <FadeInView key={question.id}>
          <AppCard elevated style={{ borderColor: theme.glassHighlight }}>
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
                onPress={() => setSelectedIndex(idx)}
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

        <PrimaryButton
          disabled={selectedIndex === null}
          label={
            selectedIndex === null
              ? 'Select an Answer to Continue'
              : session.currentIndex + 1 >= session.questions.length
                ? 'Submit & View Results →'
                : 'Next Question →'
          }
          onPress={handleConfirmNext}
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
    marginBottom: SPACING.md,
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
});
