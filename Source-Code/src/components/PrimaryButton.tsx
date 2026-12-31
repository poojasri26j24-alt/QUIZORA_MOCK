import React, { useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text } from 'react-native';
import { RADIUS, SPACING, getGlassShadow, getWebGlassStyle } from '../theme/theme';
import { useAppTheme } from '../hooks';

interface PrimaryButtonProps {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline';
  disabled?: boolean;
}

export function PrimaryButton({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
}: PrimaryButtonProps) {
  const theme = useAppTheme();
  const scale = useRef(new Animated.Value(1)).current;
  const [hovered, setHovered] = useState(false);

  const animateTo = (target: number) => {
    Animated.spring(scale, {
      toValue: target,
      tension: 200,
      friction: 15,
      useNativeDriver: true,
    }).start();
  };

  const backgroundColor =
    variant === 'primary'
      ? theme.primary
      : variant === 'secondary'
        ? hovered
          ? theme.glassHover
          : theme.primarySoft
        : hovered
          ? theme.primarySoft
          : 'transparent';

  const textColor = variant === 'primary' ? '#FFFFFF' : theme.primary;

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Pressable
        disabled={disabled}
        onPress={onPress}
        onHoverIn={() => {
          setHovered(true);
          animateTo(1.015);
        }}
        onHoverOut={() => {
          setHovered(false);
          animateTo(1);
        }}
        onPressIn={() => animateTo(0.97)}
        onPressOut={() => animateTo(hovered ? 1.015 : 1)}
        style={[
          styles.button,
          variant === 'primary' ? getGlassShadow(theme.isDark) : getWebGlassStyle(12),
          {
            backgroundColor,
            borderColor:
              variant === 'outline'
                ? theme.primary
                : variant === 'secondary'
                  ? theme.glassBorder
                  : 'transparent',
            borderWidth: variant === 'primary' ? 0 : 1,
            opacity: disabled ? 0.5 : 1,
          },
        ]}
      >
        <Text style={[styles.label, { color: textColor }]}>{label}</Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: RADIUS.md,
    paddingVertical: 14,
    paddingHorizontal: SPACING.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
});
