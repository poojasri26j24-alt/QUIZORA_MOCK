import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { RADIUS, SPACING } from '../app/theme';
import { AppCard, PrimaryButton, ProgressBar } from '../components';
import { useAppTheme, useQuizTimer } from '../hooks';
import { useQuizStore } from '../stores';
import { calculateAccuracy, formatDuration } from '../utils';

export function QuizPlayScreen() {
  const theme = useAppTheme();
  const { state, submitAnswer, nextQuestion, endQuiz } = useQuizStore();
  const session = state.activeSession;

  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const hasAnswered = selectedIndex !== null;
  const isCompleted = Boolean(session?.completedAt);

  const { elapsedSeconds, resetTimer } = useQuizTimer(Boolean(session) && !hasAnswered && !isCompleted);

  if (!session) return null;

  if (isCompleted) {
    const correctCount = session.answers.filter((a) => a.isCorrect).length;
    const accuracy = calculateAccuracy(correctCount, session.answers.length);

    return (
      <View style={[styles.completedContainer, { backgroundColor: theme.background }]}>
        <AppCard style={styles.summaryCard}>
          <Text style={[styles.summaryBadge, { color: theme.primary }]}>SESSION COMPLETE</Text>
          <Text style={[styles.summaryScore, { color: theme.text }]}>
            {correctCount} / {session.answers.length}
          </Text>
          <Text style={[styles.summarySub, { color: theme.textMuted }]}>
            Accuracy {accuracy}% • Adaptive Difficulty Ended at {session.currentDifficulty.toUpperCase()}
          </Text>
          <PrimaryButton label="Back to Dashboard" onPress={endQuiz} />
        </AppCard>
      </View>
    );
  }

  const question = session.questions[session.currentIndex];
  const progress = (session.currentIndex + (hasAnswered ? 1 : 0)) / session.questions.length;

  const handleSelectOption = (index: number) => {
    if (hasAnswered) return;
    setSelectedIndex(index);
    submitAnswer(index, elapsedSeconds);
  };

  const handleNext = () => {
    setSelectedIndex(null);
    resetTimer();
    nextQuestion();
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.background }}
      contentContainerStyle={styles.container}
    >
      <View style={styles.topBar}>
        <Pressable onPress={endQuiz}>
          <Text style={[styles.exitText, { color: theme.textMuted }]}>Exit</Text>
        </Pressable>
        <Text style={[styles.metaText, { color: theme.textMuted }]}>
          Q{session.currentIndex + 1}/{session.questions.length} • {question.difficulty.toUpperCase()}
        </Text>
        <Text style={[styles.metaText, { color: theme.primary }]}>
          {formatDuration(elapsedSeconds)}
        </Text>
      </View>

      <ProgressBar progress={progress} />

      <AppCard>
        <Text style={[styles.prompt, { color: theme.text }]}>{question.prompt}</Text>
      </AppCard>

      <View style={styles.optionsList}>
        {question.options.map((option, idx) => {
          const isSelected = selectedIndex === idx;
          const isCorrectOption = idx === question.correctIndex;

          let bg = theme.surface;
          let border = theme.border;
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
              style={[styles.optionButton, { backgroundColor: bg, borderColor: border }]}
            >
              <Text style={[styles.optionText, { color: theme.text }]}>{option}</Text>
            </Pressable>
          );
        })}
      </View>

      {hasAnswered && (
        <AppCard style={{ backgroundColor: theme.surfaceElevated }}>
          <Text style={[styles.explainTitle, { color: theme.primary }]}>
            {selectedIndex === question.correctIndex ? 'Correct!' : 'Explanation'}
          </Text>
          <Text style={[styles.explainBody, { color: theme.text }]}>{question.explanation}</Text>
          <View style={{ marginTop: SPACING.md }}>
            <PrimaryButton
              label={
                session.currentIndex + 1 >= session.questions.length
                  ? 'Finish Session'
                  : 'Next Question'
              }
              onPress={handleNext}
            />
          </View>
        </AppCard>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: SPACING.md,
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
  summaryBadge: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  summaryScore: {
    fontSize: 40,
    fontWeight: '900',
  },
  summarySub: {
    fontSize: 13,
    textAlign: 'center',
    marginBottom: SPACING.md,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  exitText: {
    fontSize: 14,
    fontWeight: '600',
  },
  metaText: {
    fontSize: 13,
    fontWeight: '700',
  },
  prompt: {
    fontSize: 18,
    fontWeight: '700',
    lineHeight: 26,
  },
  optionsList: {
    gap: SPACING.sm,
  },
  optionButton: {
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    padding: SPACING.md,
  },
  optionText: {
    fontSize: 15,
    fontWeight: '600',
  },
  explainTitle: {
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 4,
  },
  explainBody: {
    fontSize: 13,
    lineHeight: 20,
  },
});
