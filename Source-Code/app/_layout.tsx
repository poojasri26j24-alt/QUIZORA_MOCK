import React, { useState } from 'react';
import { SafeAreaView, StyleSheet } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { AmbientBackground } from '../src/components';
import { useAppTheme } from '../src/hooks';
import { OnboardingScreen, QuizPlayScreen, SplashScreen } from '../src/screens';
import { QuizStoreProvider, useQuizStore } from '../src/stores';

function RootGate() {
  const theme = useAppTheme();
  const { state } = useQuizStore();
  const [showSplash, setShowSplash] = useState(true);

  return (
    <AmbientBackground>
      <StatusBar style={theme.isDark ? 'light' : 'dark'} />
      <SafeAreaView style={styles.safe}>
        {showSplash || !state.isHydrated ? (
          <SplashScreen onFinish={() => setShowSplash(false)} />
        ) : !state.hasCompletedOnboarding ? (
          <OnboardingScreen />
        ) : state.activeSession ? (
          <QuizPlayScreen />
        ) : (
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: 'transparent' },
            }}
          >
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="topic/[id]" options={{ headerShown: false }} />
            <Stack.Screen name="settings" options={{ headerShown: false }} />
          </Stack>
        )}
      </SafeAreaView>
    </AmbientBackground>
  );
}

export default function RootLayout() {
  return (
    <QuizStoreProvider>
      <RootGate />
    </QuizStoreProvider>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
});
