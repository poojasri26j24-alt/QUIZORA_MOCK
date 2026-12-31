import React from 'react';
import { StyleSheet, View } from 'react-native';
import { RADIUS } from '../app/theme';
import { useAppTheme } from '../hooks';

interface ProgressBarProps {
  progress: number; // 0..1
  color?: string;
}

export function ProgressBar({ progress, color }: ProgressBarProps) {
  const theme = useAppTheme();
  const clamped = Math.max(0, Math.min(1, progress));

  return (
    <View style={[styles.track, { backgroundColor: theme.border }]}>
      <View
        style={[
          styles.fill,
          {
            width: `${Math.round(clamped * 100)}%`,
            backgroundColor: color ?? theme.primary,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    height: 8,
    borderRadius: RADIUS.pill,
    overflow: 'hidden',
    width: '100%',
  },
  fill: {
    height: '100%',
    borderRadius: RADIUS.pill,
  },
});
