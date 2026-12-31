import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { RADIUS, SPACING } from '../app/theme';
import { useAppTheme } from '../hooks';
import { SmartRecommendation } from '../types';
import { AppCard } from './AppCard';
import { PrimaryButton } from './PrimaryButton';

interface SmartInsightBannerProps {
  recommendation: SmartRecommendation;
  readinessScore: number;
  onStartRecommended: () => void;
}

export function SmartInsightBanner({
  recommendation,
  readinessScore,
  onStartRecommended,
}: SmartInsightBannerProps) {
  const theme = useAppTheme();

  return (
    <AppCard
      style={{
        backgroundColor: theme.surfaceElevated,
        borderColor: theme.primarySoft,
      }}
    >
      <View style={styles.headerRow}>
        <View style={[styles.badge, { backgroundColor: theme.primarySoft }]}>
          <Text style={[styles.badgeText, { color: theme.primary }]}>SMART COACH</Text>
        </View>
        <Text style={[styles.readiness, { color: theme.primary }]}>
          Readiness {readinessScore}%
        </Text>
      </View>

      <Text style={[styles.title, { color: theme.text }]}>{recommendation.title}</Text>
      <Text style={[styles.reason, { color: theme.textMuted }]}>{recommendation.reason}</Text>

      <PrimaryButton label="Start Recommended Session" onPress={onStartRecommended} />
    </AppCard>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  readiness: {
    fontSize: 13,
    fontWeight: '700',
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 4,
  },
  reason: {
    fontSize: 13,
    lineHeight: 19,
    marginBottom: SPACING.md,
  },
});
