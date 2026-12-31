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
  const hasAnswered = selectedIndex !== null;
  const isCompleted = Boolean(session?.completedAt);

  const { elapsedSeconds, resetTimer } = useQuizTimer(
    Boolean(session) && !hasAnswered && !isCompleted
  );

  if (!session) return null;

  if (isCompleted) {
    const correctCount = session.answers.filter((a) => a.isCorrect).length;
    const accuracy = calculateAccuracy(correctCount, session.answers.length);

    return (
      <View style={[styles.completedContainer, { alignItems: 'center' }]}>
        <FadeInView style={{ width: '100%', maxWidth: 520 }}>
          <AppCard elevated style={styles.summaryCard}>
            <View style={[styles.badgePill, { backgroundColor: theme.goldSoft }]}>
              <Text style={[TYPOGRAPHY.eyebrow, { color: theme.gold }]}>
                CULTURAL SESSION COMPLETE
              </Text>
            </View>
            <Text style={[styles.summaryScore, { color: theme.text }]}>
              {correctCount} / {session.answers.length}
            </Text>
            <Text style={[TYPOGRAPHY.body, styles.summarySub, { color: theme.textMuted }]}>
              Accuracy {accuracy}% • Adaptive Difficulty: {session.currentDifficulty.toUpperCase()}
            </Text>
            <View style={{ width: '100%' }}>
              <PrimaryButton label="Return to Dashboard" onPress={endQuiz} />
            </View>
          </AppCard>
        </FadeInView>
      </View>
    );
  }

  const question = session.questions[session.currentIndex];
  const isBookmarked = state.bookmarkedQuestionIds.includes(question.id);
  const progress = (session.currentIndex + (hasAnswered ? 1 : 0)) / session.questions.length;

  const handleSelectOption = (index: number) => {
    if (hasAnswered) return;
    setSelectedIndex(index);
    submitAnswer(index, elapsedSeconds);
  };

  const handleNext = () => {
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
            const isCorrectOption = idx === question.correctIndex;
            const isHovered = hoveredOption === idx && !hasAnswered;

            let bg = isHovered ? theme.glassHover : theme.glassSurface;
            let border = isHovered ? theme.glassHighlight : theme.glassBorder;
            if (hasAnswered) {
              if (isCorrectOption) {
                bg = theme.successSoft;
                border = theme.success;
              } else if (isSelected) {
                bg = theme.dangerSoft;
                border = theme.danger;
              }
            }

            return (
              <Pressable
                key={option}
                onPress={() => handleSelectOption(idx)}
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

        {hasAnswered && (
          <FadeInView>
            <AppCard elevated style={{ borderColor: theme.glassHighlight }}>
              <Text
                style={[
                  TYPOGRAPHY.eyebrow,
                  {
                    color:
                      selectedIndex === question.correctIndex ? theme.success : theme.gold,
                    marginBottom: 6,
                  },
                ]}
              >
                {selectedIndex === question.correctIndex ? 'INSIGHT UNLOCKED' : 'CULTURAL NOTE'}
              </Text>
              <Text style={[TYPOGRAPHY.body, { color: theme.text }]}>
                {question.explanation}
              </Text>
              <View style={{ marginTop: SPACING.md }}>
                <PrimaryButton
                  label={
                    session.currentIndex + 1 >= session.questions.length
                      ? 'Finish Session'
                      : 'Continue →'
                  }
                  onPress={handleNext}
                />
              </View>
            </AppCard>
          </FadeInView>
        )}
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
  completedContainer: {
    flex: 1,
    padding: SPACING.md,
    justifyContent: 'center',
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
