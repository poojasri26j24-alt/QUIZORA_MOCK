import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { RADIUS, SPACING, TYPOGRAPHY } from '../theme/theme';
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
    <AppCard elevated style={{ borderColor: theme.glassHighlight }}>
      <View style={styles.headerRow}>
        <View style={[styles.badge, { backgroundColor: theme.primarySoft }]}>
          <Text style={[TYPOGRAPHY.eyebrow, { color: theme.primary }]}>
            CULTURAL COACH
          </Text>
        </View>
        <View style={[styles.readinessPill, { backgroundColor: theme.goldSoft }]}>
          <Text style={[styles.readiness, { color: theme.gold }]}>
            Readiness {readinessScore}%
          </Text>
        </View>
      </View>

      <Text style={[TYPOGRAPHY.h2, styles.title, { color: theme.text }]}>
        {recommendation.title}
      </Text>
      <Text style={[TYPOGRAPHY.body, styles.reason, { color: theme.textMuted }]}>
        {recommendation.reason}
      </Text>

      <PrimaryButton label="Start Adaptive Session" onPress={onStartRecommended} />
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
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
  readinessPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
  readiness: {
    fontSize: 12,
    fontWeight: '800',
  },
  title: {
    marginBottom: 4,
  },
  reason: {
    fontSize: 13.5,
    lineHeight: 20,
    marginBottom: SPACING.md,
  },
});
