import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { useAppTheme } from '../hooks';

export function AmbientBackground({ children }: { children: React.ReactNode }) {
  const theme = useAppTheme();
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 6000,
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 6000,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  const translateOrb1 = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 18],
  });
  const translateOrb2 = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -16],
  });

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Animated.View
          style={[
            styles.orb,
            styles.orbTopLeft,
            {
              backgroundColor: theme.orbPrimary,
              transform: [{ translateY: translateOrb1 }],
            },
          ]}
        />
        <Animated.View
          style={[
            styles.orb,
            styles.orbCenterRight,
            {
              backgroundColor: theme.orbSecondary,
              transform: [{ translateX: translateOrb2 }],
            },
          ]}
        />
        <View
          style={[
            styles.orb,
            styles.orbBottomLeft,
            { backgroundColor: theme.orbAccent },
          ]}
        />
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    overflow: 'hidden',
  },
  orb: {
    position: 'absolute',
    borderRadius: 999,
  },
  orbTopLeft: {
    width: 320,
    height: 320,
    top: -90,
    left: -80,
  },
  orbCenterRight: {
    width: 280,
    height: 280,
    top: 220,
    right: -100,
  },
  orbBottomLeft: {
    width: 260,
    height: 260,
    bottom: -80,
    left: -60,
  },
});
