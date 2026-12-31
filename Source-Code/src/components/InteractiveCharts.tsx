import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { RADIUS, SPACING, TYPOGRAPHY } from '../theme/theme';
import { useAppTheme } from '../hooks';
import { AppCard } from './AppCard';

export interface ChartBarDatum {
  id: string;
  label: string;
  value: number;
  maxValue: number;
  color: string;
  detail: string;
}

interface InteractiveBarChartProps {
  title: string;
  subtitle: string;
  badgeText?: string;
  badgeColor?: string;
  data: readonly ChartBarDatum[];
  emptyMessage?: string;
}

export function InteractiveBarChart({
  title,
  subtitle,
  badgeText,
  badgeColor,
  data,
  emptyMessage = 'Complete a quiz to populate this chart.',
}: InteractiveBarChartProps) {
  const theme = useAppTheme();
  const [selectedId, setSelectedId] = useState<string | null>(data[0]?.id ?? null);

  const selectedItem = data.find((d) => d.id === selectedId) ?? data[0] ?? null;

  return (
    <AppCard elevated style={styles.card}>
      <View style={styles.headerRow}>
        <View style={{ flex: 1 }}>
          <Text style={[TYPOGRAPHY.h2, { color: theme.text }]}>{title}</Text>
          <Text style={[TYPOGRAPHY.caption, { color: theme.textMuted }]}>{subtitle}</Text>
        </View>
        {badgeText && (
          <View
            style={[
              styles.badgePill,
              { backgroundColor: `${badgeColor ?? theme.primary}22` },
            ]}
          >
            <Text style={[styles.badgeText, { color: badgeColor ?? theme.primary }]}>
              {badgeText}
            </Text>
          </View>
        )}
      </View>

      {data.length === 0 ? (
        <Text style={[TYPOGRAPHY.caption, { color: theme.textMuted, paddingVertical: 12 }]}>
          {emptyMessage}
        </Text>
      ) : (
        <>
          {selectedItem && (
            <View
              style={[
                styles.inspector,
                { backgroundColor: theme.primarySoft, borderColor: theme.glassBorder },
              ]}
            >
              <Text style={[styles.inspectorText, { color: theme.primary }]}>
                {selectedItem.detail}
              </Text>
            </View>
          )}

          <View style={styles.barsContainer}>
            {data.map((item) => {
              const ratio = item.maxValue > 0 ? Math.min(1, item.value / item.maxValue) : 0;
              const barHeight = Math.max(8, Math.round(ratio * 110));
              const isSelected = selectedItem?.id === item.id;

              return (
                <Pressable
                  key={item.id}
                  onPress={() => setSelectedId(item.id)}
                  onHoverIn={() => setSelectedId(item.id)}
                  style={styles.barColumn}
                >
                  <Text style={[styles.barValue, { color: theme.textMuted }]}>
                    {item.value}
                  </Text>
                  <View style={[styles.barTrack, { backgroundColor: theme.border }]}>
                    <View
                      style={[
                        styles.barFill,
                        {
                          height: barHeight,
                          backgroundColor: item.color,
                          opacity: isSelected ? 1 : 0.72,
                        },
                      ]}
                    />
                  </View>
                  <Text
                    numberOfLines={1}
                    style={[
                      styles.barLabel,
                      { color: isSelected ? theme.text : theme.textMuted },
                    ]}
                  >
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </>
      )}
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: SPACING.sm,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
  },
  badgePill: {
    borderRadius: RADIUS.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '800',
  },
  inspector: {
    borderRadius: RADIUS.md,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  inspectorText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  barsContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 6,
    paddingTop: SPACING.xs,
  },
  barColumn: {
    flex: 1,
    alignItems: 'center',
    gap: 5,
  },
  barValue: {
    fontSize: 10.5,
    fontWeight: '700',
  },
  barTrack: {
    width: '100%',
    maxWidth: 34,
    height: 114,
    borderRadius: RADIUS.sm,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barFill: {
    width: '100%',
    borderRadius: RADIUS.sm,
  },
  barLabel: {
    fontSize: 10.5,
    fontWeight: '700',
    textAlign: 'center',
  },
});
