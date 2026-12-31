import React, { useRef, useState } from 'react';
import { Animated, Pressable, StyleProp, StyleSheet, ViewStyle } from 'react-native';
import { RADIUS, SPACING, getGlassShadow, getWebGlassStyle } from '../theme/theme';
import { useAppTheme } from '../hooks';

interface AppCardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
  elevated?: boolean;
}

export function AppCard({ children, style, onPress, elevated = false }: AppCardProps) {
  const theme = useAppTheme();
  const scale = useRef(new Animated.Value(1)).current;
  const [isHovered, setIsHovered] = useState(false);

  const animateTo = (target: number) => {
    Animated.spring(scale, {
      toValue: target,
      tension: 180,
      friction: 14,
      useNativeDriver: true,
    }).start();
  };

  const baseBg = elevated
    ? theme.surfaceElevated
    : isHovered
      ? theme.glassHover
      : theme.glassSurface;

  const baseBorder = isHovered ? theme.glassHighlight : theme.glassBorder;

  const cardContent = (
    <Animated.View
      style={[
        styles.card,
        getWebGlassStyle(20),
        getGlassShadow(theme.isDark),
        {
          backgroundColor: baseBg,
          borderColor: baseBorder,
          transform: [{ scale }],
        },
        style,
      ]}
    >
      {children}
    </Animated.View>
  );

  if (!onPress) {
    return cardContent;
  }

  return (
    <Pressable
      onPress={onPress}
      onHoverIn={() => {
        setIsHovered(true);
        animateTo(1.015);
      }}
      onHoverOut={() => {
        setIsHovered(false);
        animateTo(1);
      }}
      onPressIn={() => animateTo(0.98)}
      onPressOut={() => animateTo(isHovered ? 1.015 : 1)}
    >
      {cardContent}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    padding: SPACING.md,
  },
});
