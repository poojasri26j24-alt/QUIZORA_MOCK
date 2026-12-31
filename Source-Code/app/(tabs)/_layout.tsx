import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Tabs, usePathname, useRouter } from 'expo-router';
import { RADIUS, SPACING, getGlassShadow, getWebGlassStyle } from '../../src/theme/theme';
import { useAppTheme, useResponsiveLayout } from '../../src/hooks';

const TAB_ITEMS = [
  { name: 'index', href: '/', label: 'Home', icon: '✦' },
  { name: 'learn', href: '/learn', label: 'Learn', icon: '📖' },
  { name: 'quiz', href: '/quiz', label: 'Quiz', icon: '⚡' },
  { name: 'progress', href: '/progress', label: 'Progress', icon: '◈' },
  { name: 'profile', href: '/profile', label: 'Profile', icon: '👤' },
] as const;

function GlassTabBar() {
  const theme = useAppTheme();
  const { contentMaxWidth } = useResponsiveLayout();
  const router = useRouter();
  const pathname = usePathname();

  return (
    <View style={styles.tabBarWrapper} pointerEvents="box-none">
      <View
        style={[
          styles.tabBar,
          getWebGlassStyle(24),
          getGlassShadow(theme.isDark),
          {
            maxWidth: Math.min(contentMaxWidth, 560),
            backgroundColor: theme.surfaceElevated,
            borderColor: theme.glassBorder,
          },
        ]}
      >
        {TAB_ITEMS.map((tab) => {
          const isFocused =
            tab.href === '/'
              ? pathname === '/' || pathname === '/index'
              : pathname.startsWith(tab.href);

          return (
            <Pressable
              key={tab.name}
              accessibilityRole="button"
              accessibilityState={isFocused ? { selected: true } : {}}
              onPress={() => router.replace(tab.href)}
              style={[
                styles.tabButton,
                isFocused && { backgroundColor: theme.primarySoft },
              ]}
            >
              <Text
                style={[
                  styles.tabIcon,
                  { color: isFocused ? theme.primary : theme.textMuted },
                ]}
              >
                {tab.icon}
              </Text>
              <Text
                numberOfLines={1}
                style={[
                  styles.tabLabel,
                  { color: isFocused ? theme.primary : theme.textMuted },
                ]}
              >
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      tabBar={() => <GlassTabBar />}
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: 'transparent' },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Home' }} />
      <Tabs.Screen name="learn" options={{ title: 'Learn' }} />
      <Tabs.Screen name="quiz" options={{ title: 'Quiz' }} />
      <Tabs.Screen name="progress" options={{ title: 'Progress' }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBarWrapper: {
    position: 'absolute',
    left: SPACING.sm,
    right: SPACING.sm,
    bottom: SPACING.md,
    alignItems: 'center',
  },
  tabBar: {
    width: '100%',
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: RADIUS.pill,
    padding: 5,
    gap: 4,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderRadius: RADIUS.pill,
    gap: 2,
  },
  tabIcon: {
    fontSize: 14,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '700',
  },
});
