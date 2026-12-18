import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS, RADII, SPACING } from '../theme/theme';
import { QuizQuestion } from '../types/route';

interface MiniQuizProps {
  questions: QuizQuestion[];
  onComplete?: (score: number, total: number) => void;
}

export function MiniQuiz({ questions, onComplete }: MiniQuizProps) {
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const answeredCount = Object.keys(selectedAnswers).length;
  const allAnswered = answeredCount === questions.length;

  const score = questions.reduce((acc, q) => {
    return acc + (selectedAnswers[q.id] === q.correctIndex ? 1 : 0);
  }, 0);

  const handleSelectOption = (questionId: string, optionIndex: number) => {
    if (submitted) return;
    setSelectedAnswers((prev) => ({ ...prev, [questionId]: optionIndex }));
  };

  const handleSubmit = () => {
    if (!allAnswered) return;
    setSubmitted(true);
    onComplete?.(score, questions.length);
  };

  const handleReset = () => {
    setSelectedAnswers({});
    setSubmitted(false);
  };

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <View style={styles.titleRow}>
          <MaterialCommunityIcons name="head-question-outline" size={20} color={COLORS.primary} />
          <Text style={styles.heading}>Mini-Quiz ({questions.length} Questions)</Text>
        </View>
        {submitted && (
          <View style={styles.scoreBadge}>
            <Text style={styles.scoreText}>
              {score} / {questions.length} Correct
            </Text>
          </View>
        )}
      </View>

      {questions.map((question, qIndex) => {
        const chosen = selectedAnswers[question.id];
        return (
          <View key={question.id} style={styles.questionCard}>
            <Text style={styles.questionTitle}>
              {qIndex + 1}. {question.question}
            </Text>

            <View style={styles.optionsList}>
              {question.options.map((option, optIdx) => {
                const isSelected = chosen === optIdx;
                const isCorrectOption = optIdx === question.correctIndex;

                let borderColor: string = COLORS.border;
                let bgColor: string = COLORS.surface;
                let textColor: string = COLORS.text;
                let iconName: keyof typeof MaterialCommunityIcons.glyphMap = isSelected
                  ? 'radiobox-marked'
                  : 'radiobox-blank';
                let iconColor: string = isSelected ? COLORS.primary : COLORS.textLight;

                if (submitted) {
                  if (isCorrectOption) {
                    borderColor = COLORS.success;
                    bgColor = COLORS.successSoft;
                    textColor = COLORS.success;
                    iconName = 'check-circle';
                    iconColor = COLORS.success;
                  } else if (isSelected && !isCorrectOption) {
                    borderColor = COLORS.danger;
                    bgColor = COLORS.dangerSoft;
                    textColor = COLORS.danger;
                    iconName = 'close-circle';
                    iconColor = COLORS.danger;
                  }
                } else if (isSelected) {
                  borderColor = COLORS.primary;
                  bgColor = COLORS.primarySoft;
                }

                return (
                  <Pressable
                    key={option}
                    onPress={() => handleSelectOption(question.id, optIdx)}
                    style={[styles.optionBtn, { borderColor, backgroundColor: bgColor }]}
                    disabled={submitted}
                  >
                    <MaterialCommunityIcons name={iconName} size={18} color={iconColor} />
                    <Text style={[styles.optionText, { color: textColor }]}>{option}</Text>
                  </Pressable>
                );
              })}
            </View>

            {submitted && (
              <View style={styles.explanationBox}>
                <MaterialCommunityIcons
                  name="lightbulb-on-outline"
                  size={16}
                  color={COLORS.secondaryDark}
                />
                <Text style={styles.explanationText}>{question.explanation}</Text>
              </View>
            )}
          </View>
        );
      })}

      {!submitted ? (
        <Pressable
          onPress={handleSubmit}
          disabled={!allAnswered}
          style={[styles.submitBtn, !allAnswered && styles.submitBtnDisabled]}
        >
          <MaterialCommunityIcons name="check-decagram" size={18} color="#FFFFFF" />
          <Text style={styles.submitBtnText}>
            {allAnswered
              ? 'Check Answers'
              : `Answer all questions (${answeredCount}/${questions.length})`}
          </Text>
        </Pressable>
      ) : (
        <Pressable onPress={handleReset} style={styles.resetBtn}>
          <MaterialCommunityIcons name="refresh" size={18} color={COLORS.primary} />
          <Text style={styles.resetBtnText}>Retake Mini-Quiz</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.surfaceWarm,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.lg,
    marginTop: SPACING.sm,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
    gap: SPACING.sm,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  heading: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
  },
  scoreBadge: {
    backgroundColor: COLORS.secondarySoft,
    borderWidth: 1,
    borderColor: COLORS.secondary,
    borderRadius: RADII.pill,
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: 3,
  },
  scoreText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.secondaryDark,
  },
  questionCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  questionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
    lineHeight: 20,
    marginBottom: SPACING.sm + 2,
  },
  optionsList: {
    gap: 8,
  },
  optionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1.5,
    borderRadius: RADII.sm,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm + 2,
  },
  optionText: {
    flex: 1,
    fontSize: 13.5,
    fontWeight: '600',
    lineHeight: 18,
  },
  explanationBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginTop: SPACING.sm + 2,
    backgroundColor: COLORS.secondarySoft,
    borderRadius: RADII.sm,
    padding: SPACING.sm + 2,
  },
  explanationText: {
    flex: 1,
    fontSize: 12.5,
    lineHeight: 18,
    color: COLORS.text,
  },
  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.primary,
    borderRadius: RADII.md,
    paddingVertical: SPACING.md,
  },
  submitBtnDisabled: {
    backgroundColor: COLORS.borderStrong,
  },
  submitBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  resetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.surface,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    borderRadius: RADII.md,
    paddingVertical: SPACING.sm + 3,
  },
  resetBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.primary,
  },
});
