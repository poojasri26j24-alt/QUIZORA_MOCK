import React, { useState } from 'react';
import { Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { RADIUS, SPACING, getGlassShadow, getWebGlassStyle } from './theme';
import { AmbientBackground } from '../components';
import { useAppTheme, useResponsiveLayout } from '../hooks';
import { AnalyticsScreen, HomeScreen, OnboardingScreen, QuizPlayScreen, SettingsScreen, SplashScreen } from '../screens';
import { useQuizStore } from '../stores';
import { NavTabItem, TabRoute } from '../types';

const NAV_TABS: readonly NavTabItem[] = [
  { route: 'home', label: 'Explore', icon: '✦' },
  { route: 'analytics', label: 'Mastery', icon: '◈' },
  { route: 'settings', label: 'Studio', icon: '⚙' },
];

export function AppNavigator() {
  const theme = useAppTheme();
  const { contentMaxWidth } = useResponsiveLayout();
  const { state } = useQuizStore();
  const [activeTab, setActiveTab] = useState<TabRoute>('home');
  const [showSplash, setShowSplash] = useState(true);

  if (showSplash || !state.isHydrated) {
    return (
      <AmbientBackground>
        <SafeAreaView style={styles.safe}>
          <SplashScreen onFinish={() => setShowSplash(false)} />
        </SafeAreaView>
      </AmbientBackground>
    );
  }

  if (!state.hasCompletedOnboarding) {
    return (
      <AmbientBackground>
        <SafeAreaView style={styles.safe}>
          <OnboardingScreen />
        </SafeAreaView>
      </AmbientBackground>
    );
  }

  return (
    <AmbientBackground>
      <SafeAreaView style={styles.safe}>
        {state.activeSession ? (
          <QuizPlayScreen />
        ) : (
          <>
            <View style={styles.content}>
              {activeTab === 'home' && <HomeScreen />}
              {activeTab === 'analytics' && <AnalyticsScreen />}
              {activeTab === 'settings' && <SettingsScreen />}
            </View>

            <View style={styles.tabBarWrapper} pointerEvents="box-none">
              <View
                style={[
                  styles.tabBar,
                  getWebGlassStyle(24),
                  getGlassShadow(theme.isDark),
                  {
                    maxWidth: Math.min(contentMaxWidth, 480),
                    backgroundColor: theme.surfaceElevated,
                    borderColor: theme.glassBorder,
                  },
                ]}
              >
                {NAV_TABS.map((tab) => {
                  const isActive = activeTab === tab.route;
                  return (
                    <Pressable
                      key={tab.route}
                      onPress={() => setActiveTab(tab.route)}
                      style={[
                        styles.tabButton,
                        isActive && { backgroundColor: theme.primarySoft },
                      ]}
                    >
                      <Text
                        style={[
                          styles.tabIcon,
                          { color: isActive ? theme.primary : theme.textMuted },
                        ]}
                      >
                        {tab.icon}
                      </Text>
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
            </View>
          </>
        )}
      </SafeAreaView>
    </AmbientBackground>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
  tabBarWrapper: {
    position: 'absolute',
    left: SPACING.md,
    right: SPACING.md,
    bottom: SPACING.md,
    alignItems: 'center',
  },
  tabBar: {
    width: '100%',
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: RADIUS.pill,
    padding: 6,
    gap: 6,
  },
  tabButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: RADIUS.pill,
  },
  tabIcon: {
    fontSize: 14,
  },
  tabLabel: {
    fontSize: 13,
    fontWeight: '700',
  },
});
