import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { RADIUS, SPACING, getGlassShadow, getWebGlassStyle } from '../theme/theme';
import { useAppTheme } from '../hooks';

interface StatPillProps {
  label: string;
  value: string;
  accent?: string;
}

export function StatPill({ label, value, accent }: StatPillProps) {
  const theme = useAppTheme();

  return (
    <View
      style={[
        styles.pill,
        getWebGlassStyle(16),
        getGlassShadow(theme.isDark),
        {
          backgroundColor: theme.glassSurface,
          borderColor: theme.glassBorder,
        },
      ]}
    >
      <View style={styles.valueRow}>
        {accent && <View style={[styles.dot, { backgroundColor: accent }]} />}
        <Text style={[styles.value, { color: theme.text }]}>{value}</Text>
      </View>
      <Text style={[styles.label, { color: theme.textMuted }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flex: 1,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    paddingVertical: 12,
    paddingHorizontal: SPACING.sm,
    alignItems: 'center',
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 999,
  },
  value: {
    fontSize: 19,
    fontWeight: '800',
  },
  label: {
    fontSize: 11,
    marginTop: 3,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
});
