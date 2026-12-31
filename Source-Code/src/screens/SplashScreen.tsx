import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { RADIUS, SPACING, TYPOGRAPHY, getGlassShadow, getWebGlassStyle } from '../theme/theme';
import { useAppTheme } from '../hooks';

interface SplashScreenProps {
  onFinish: () => void;
}

export function SplashScreen({ onFinish }: SplashScreenProps) {
  const theme = useAppTheme();

  const emblemScale = useRef(new Animated.Value(0.65)).current;
  const emblemOpacity = useRef(new Animated.Value(0)).current;
  const textOpacity = useRef(new Animated.Value(0)).current;
  const textTranslateY = useRef(new Animated.Value(16)).current;
  const ringScale = useRef(new Animated.Value(0.9)).current;
  const ringOpacity = useRef(new Animated.Value(0.6)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(emblemScale, {
        toValue: 1,
        tension: 60,
        friction: 8,
        useNativeDriver: true,
      }),
      Animated.timing(emblemOpacity, {
        toValue: 1,
        duration: 450,
        useNativeDriver: true,
      }),
      Animated.sequence([
        Animated.delay(220),
        Animated.parallel([
          Animated.timing(textOpacity, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
          }),
          Animated.spring(textTranslateY, {
            toValue: 0,
            tension: 70,
            friction: 11,
            useNativeDriver: true,
          }),
        ]),
      ]),
      Animated.timing(progressAnim, {
        toValue: 1,
        duration: 1900,
        useNativeDriver: false,
      }),
    ]).start();

    const pulseLoop = Animated.loop(
      Animated.parallel([
        Animated.timing(ringScale, {
          toValue: 1.35,
          duration: 1400,
          useNativeDriver: true,
        }),
        Animated.timing(ringOpacity, {
          toValue: 0,
          duration: 1400,
          useNativeDriver: true,
        }),
      ])
    );
    pulseLoop.start();

    const timer = setTimeout(() => {
      onFinish();
    }, 2100);

    return () => {
      clearTimeout(timer);
      pulseLoop.stop();
    };
  }, [emblemOpacity, emblemScale, onFinish, progressAnim, ringOpacity, ringScale, textOpacity, textTranslateY]);

  const barWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <Pressable onPress={onFinish} style={styles.container}>
      <View style={styles.centerBlock}>
        <View style={styles.emblemWrapper}>
          <Animated.View
            style={[
              styles.pulseRing,
              {
                borderColor: theme.gold,
                opacity: ringOpacity,
                transform: [{ scale: ringScale }],
              },
            ]}
          />
          <Animated.View
            style={[
              styles.emblemCard,
              getWebGlassStyle(22),
              getGlassShadow(theme.isDark),
              {
                backgroundColor: theme.surfaceElevated,
                borderColor: theme.glassHighlight,
                opacity: emblemOpacity,
                transform: [{ scale: emblemScale }],
              },
            ]}
          >
            <Text style={[styles.emblemGlyph, { color: theme.gold }]}>✦</Text>
          </Animated.View>
        </View>

        <Animated.View
          style={[
            styles.textBlock,
            {
              opacity: textOpacity,
              transform: [{ translateY: textTranslateY }],
            },
          ]}
        >
          <Text style={[TYPOGRAPHY.eyebrow, { color: theme.gold }]}>
            CULTURAL LEARNING STUDIO
          </Text>
          <Text style={[styles.title, { color: theme.text }]}>QUIZORA</Text>
          <Text style={[styles.tagline, { color: theme.textMuted }]}>
            Explore Culture. Learn. Play.
          </Text>
        </Animated.View>
      </View>

      <View style={styles.footer}>
        <View style={[styles.track, { backgroundColor: theme.border }]}>
          <Animated.View
            style={[
              styles.fill,
              { width: barWidth, backgroundColor: theme.primary },
            ]}
          />
        </View>
        <Text style={[styles.skipHint, { color: theme.textMuted }]}>
          Tap anywhere to continue
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.xl,
  },
  centerBlock: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: SPACING.lg,
  },
  emblemWrapper: {
    width: 112,
    height: 112,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pulseRing: {
    position: 'absolute',
    width: 108,
    height: 108,
    borderRadius: 999,
    borderWidth: 2,
  },
  emblemCard: {
    width: 96,
    height: 96,
    borderRadius: 28,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emblemGlyph: {
    fontSize: 42,
  },
  textBlock: {
    alignItems: 'center',
    gap: 6,
  },
  title: {
    fontSize: 40,
    fontWeight: '900',
    letterSpacing: 3,
  },
  tagline: {
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 0.4,
    textAlign: 'center',
  },
  footer: {
    width: '100%',
    maxWidth: 260,
    alignItems: 'center',
    gap: SPACING.sm,
  },
  track: {
    width: '100%',
    height: 6,
    borderRadius: RADIUS.pill,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: RADIUS.pill,
  },
  skipHint: {
    fontSize: 11.5,
    fontWeight: '600',
  },
});
