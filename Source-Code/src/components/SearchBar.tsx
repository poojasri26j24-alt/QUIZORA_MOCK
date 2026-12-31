import React from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { RADIUS, SPACING, getGlassShadow, getWebGlassStyle } from '../theme/theme';
import { useAppTheme } from '../hooks';

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
}

export function SearchBar({
  value,
  onChangeText,
  placeholder = 'Search cultures, monuments, facts, or topics...',
}: SearchBarProps) {
  const theme = useAppTheme();

  return (
    <View
      style={[
        styles.wrapper,
        getWebGlassStyle(16),
        getGlassShadow(theme.isDark),
        {
          backgroundColor: theme.glassSurface,
          borderColor: value.length > 0 ? theme.glassHighlight : theme.glassBorder,
        },
      ]}
    >
      <Text style={[styles.icon, { color: theme.textMuted }]}>🔍</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={theme.textMuted}
        style={[styles.input, { color: theme.text }]}
        autoCapitalize="none"
        autoCorrect={false}
      />
      {value.length > 0 && (
        <Pressable onPress={() => onChangeText('')} style={styles.clearBtn}>
          <Text style={[styles.clearText, { color: theme.textMuted }]}>✕</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    paddingHorizontal: SPACING.md,
    paddingVertical: 10,
    gap: SPACING.sm,
  },
  icon: {
    fontSize: 14,
  },
  input: {
    flex: 1,
    fontSize: 14.5,
    fontWeight: '500',
    paddingVertical: 0,
  },
  clearBtn: {
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  clearText: {
    fontSize: 14,
    fontWeight: '700',
  },
});
