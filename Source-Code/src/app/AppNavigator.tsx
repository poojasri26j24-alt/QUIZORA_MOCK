import React, { useState } from 'react';
import { Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { SPACING } from './theme';
import { useAppTheme } from '../hooks';
import { AnalyticsScreen, HomeScreen, QuizPlayScreen, SettingsScreen } from '../screens';
import { useQuizStore } from '../stores';
import { NavTabItem, TabRoute } from '../types';

const NAV_TABS: readonly NavTabItem[] = [
  { route: 'home', label: 'Home', icon: 'H' },
  { route: 'analytics', label: 'Analytics', icon: 'A' },
  { route: 'settings', label: 'Settings', icon: 'S' },
];

export function AppNavigator() {
  const theme = useAppTheme();
  const { state } = useQuizStore();
  const [activeTab, setActiveTab] = useState<TabRoute>('home');

  if (state.activeSession) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
        <QuizPlayScreen />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <View style={styles.content}>
        {activeTab === 'home' && <HomeScreen />}
        {activeTab === 'analytics' && <AnalyticsScreen />}
        {activeTab === 'settings' && <SettingsScreen />}
      </View>

      <View
        style={[
          styles.tabBar,
          { backgroundColor: theme.surface, borderTopColor: theme.border },
        ]}
      >
        {NAV_TABS.map((tab) => {
          const isActive = activeTab === tab.route;
          return (
            <Pressable
              key={tab.route}
              onPress={() => setActiveTab(tab.route)}
              style={styles.tabButton}
            >
              <Text
                style={[
                  styles.tabLabel,
                  { color: isActive ? theme.primary : theme.textMuted },
                ]}
              >
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
  tabBar: {
    flexDirection: 'row',
    borderTopWidth: 1,
    paddingVertical: SPACING.sm,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 6,
  },
  tabLabel: {
    fontSize: 13,
    fontWeight: '700',
  },
});
