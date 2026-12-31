import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { useAppTheme } from '../hooks';
import { QuizStoreProvider } from '../stores';
import { AppNavigator } from './AppNavigator';

function ThemedRoot() {
  const theme = useAppTheme();
  return (
    <>
      <StatusBar style={theme.isDark ? 'light' : 'dark'} />
      <AppNavigator />
    </>
  );
}

export function AppRoot() {
  return (
    <QuizStoreProvider>
      <ThemedRoot />
    </QuizStoreProvider>
  );
}
