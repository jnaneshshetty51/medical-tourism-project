/**
 * Patient App - Tabs Layout
 * Strict 5-tab fixed layout: Home, Case, Docs, Pay, Help
 */

import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Platform } from 'react-native';
import { useTheme } from '@contexts/ThemeContext';

export default function TabsLayout() {
  const { theme, isDark } = useTheme();
  
  return (
    <Tabs
      screenOptions={{
        headerShown: true,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: isDark ? '#94A3B8' : '#9da3ae',
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopWidth: 1,
          borderTopColor: theme.colors.elevation.level2,
          height: Platform.OS === 'ios' ? 88 : 70,
          paddingBottom: Platform.OS === 'ios' ? 28 : 10,
          paddingTop: 8,
          paddingHorizontal: 4,
          elevation: 8,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.1,
          shadowRadius: 8,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
          marginTop: 2,
          marginBottom: 0,
        },
        tabBarItemStyle: {
          paddingVertical: 4,
          flex: 1,
        },
        tabBarIconStyle: {
          marginTop: 0,
        },
        headerStyle: {
          backgroundColor: theme.colors.surface,
          elevation: 0,
          shadowOpacity: 0,
          borderBottomWidth: 1,
          borderBottomColor: theme.colors.elevation.level2,
          height: Platform.OS === 'ios' ? 100 : 70,
        },
        headerTitleStyle: {
          fontSize: 18,
          fontWeight: '700',
          color: theme.colors.onSurface,
        },
        tabBarShowLabel: true,
        tabBarAllowFontScaling: false,
      }}
    >
      {/* 1. Journey (Home/Dashboard) */}
      <Tabs.Screen
        name="journey"
        options={{
          title: 'Dashboard',
          headerShown: false, // Hide native header, use custom DashboardHeader in screen
          tabBarLabel: 'Home',
          tabBarIcon: ({ color, focused }: { color: string; focused: boolean; size?: number }) => (
            <Ionicons name={focused ? 'home' : 'home-outline'} size={24} color={color} />
          ),
        }}
      />

      {/* 2. Records */}
      <Tabs.Screen
        name="records"
        options={{
          title: 'Records',
          tabBarLabel: 'Records',
          tabBarIcon: ({ color, focused }: { color: string; focused: boolean; size?: number }) => (
            <Ionicons name={focused ? 'document-text' : 'document-text-outline'} size={24} color={color} />
          ),
        }}
      />

      {/* 3. Help */}
      <Tabs.Screen
        name="help"
        options={{
          title: 'Help',
          tabBarLabel: 'Help',
          tabBarIcon: ({ color, focused }: { color: string; focused: boolean; size?: number }) => (
            <Ionicons name={focused ? 'help-circle' : 'help-circle-outline'} size={26} color={color} />
          ),
        }}
      />

      {/* Hide nested help routes */}
      <Tabs.Screen name="help/notifications" options={{ href: null }} />
      <Tabs.Screen name="help/settings" options={{ href: null }} />
      <Tabs.Screen name="help/messages" options={{ href: null }} />
      <Tabs.Screen name="help/messages/index" options={{ href: null }} />
      <Tabs.Screen name="help/messages/[id]" options={{ href: null }} />
      <Tabs.Screen name="help/messages/search" options={{ href: null }} />
      <Tabs.Screen name="help/profile" options={{ href: null }} />
      <Tabs.Screen name="help/profile/index" options={{ href: null }} />
      <Tabs.Screen name="help/profile/edit" options={{ href: null }} />
      <Tabs.Screen name="help/profile/legal" options={{ href: null }} />
      <Tabs.Screen name="help/profile/legal/[id]" options={{ href: null }} />
      <Tabs.Screen name="help/profile/medical" options={{ href: null }} />
      <Tabs.Screen name="help/profile/reports" options={{ href: null }} />

      {/* Hide analytics route (accessed via navigation, not tab) */}
      <Tabs.Screen name="analytics" options={{ href: null }} />

      {/* Hide additional feature routes (accessed via navigation, not tab) */}
      <Tabs.Screen name="treatments" options={{ href: null }} />
      <Tabs.Screen name="treatments/index" options={{ href: null }} />
      <Tabs.Screen name="treatments/[id]" options={{ href: null }} />
      <Tabs.Screen name="surveys" options={{ href: null }} />
      <Tabs.Screen name="surveys/index" options={{ href: null }} />
      <Tabs.Screen name="surveys/[id]" options={{ href: null }} />
      <Tabs.Screen name="feedback" options={{ href: null }} />
      <Tabs.Screen name="search" options={{ href: null }} />

      {/* Hide dead/redirect/other routes */}
      <Tabs.Screen name="index" options={{ href: null }} />
    </Tabs>
  );
}
