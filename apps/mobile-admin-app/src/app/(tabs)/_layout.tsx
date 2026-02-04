/**
 * Admin App - Role-Based Tabs Layout
 */

import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '@/store/authStore';
import { AdminRole } from '@/config/roles';
import { theme, colors } from '@/theme';

export default function TabsLayout() {
  const { user } = useAuthStore();
  const role = user?.role || AdminRole.OPERATIONS_ADMIN;

  // Define tabs based on role
  const getTabsForRole = (role: AdminRole) => {
    switch (role) {
      case AdminRole.SUPER_ADMIN:
        return [
          { name: 'dashboard', title: 'Dashboard', icon: 'home' },
          { name: 'cases', title: 'Cases', icon: 'folder-open' },
          { name: 'doctors', title: 'Doctors', icon: 'person' },
          { name: 'reports', title: 'Reports', icon: 'bar-chart' },
          { name: 'more', title: 'More', icon: 'menu' },
        ];
      case AdminRole.OPERATIONS_ADMIN:
        return [
          { name: 'dashboard', title: 'Dashboard', icon: 'home' },
          { name: 'cases', title: 'Cases', icon: 'folder-open' },
          { name: 'hospitals', title: 'Hospitals', icon: 'medical' },
          { name: 'reports', title: 'Reports', icon: 'bar-chart' },
          { name: 'sla', title: 'SLA', icon: 'time' },
          { name: 'more', title: 'More', icon: 'menu' },
        ];
      case AdminRole.MEDICAL_ADMIN:
        return [
          { name: 'dashboard', title: 'Dashboard', icon: 'home' },
          { name: 'doctors', title: 'Doctors', icon: 'person' },
          { name: 'compliance', title: 'Compliance', icon: 'checkmark-circle' },
          { name: 'eligibility', title: 'Eligibility', icon: 'document-text' },
          { name: 'opinions', title: 'Opinions', icon: 'clipboard' },
        ];
      case AdminRole.FINANCE_ADMIN:
        return [
          { name: 'dashboard', title: 'Dashboard', icon: 'home' },
          { name: 'payments', title: 'Payments', icon: 'card' },
          { name: 'settlements', title: 'Settlements', icon: 'swap-horizontal' },
          { name: 'reports', title: 'Reports', icon: 'bar-chart' },
          { name: 'invoices', title: 'Invoices', icon: 'receipt' },
          { name: 'commissions', title: 'Commissions', icon: 'percent' },
        ];
      case AdminRole.COMPLIANCE_ADMIN:
        return [
          { name: 'dashboard', title: 'Dashboard', icon: 'home' },
          { name: 'documents', title: 'Documents', icon: 'document' },
          { name: 'consents', title: 'Consents', icon: 'checkbox' },
          { name: 'incidents', title: 'Incidents', icon: 'warning' },
          { name: 'audit', title: 'Audit', icon: 'search' },
        ];
      default:
        return [
          { name: 'dashboard', title: 'Dashboard', icon: 'home' },
          { name: 'more', title: 'More', icon: 'menu' },
        ];
    }
  };

  // List of all file-based routes in (tabs) to manage their visibility
  const ALL_TAB_FILES = [
    'dashboard', 'cases', 'doctors', 'reports', 'more', // Common ones
    'hospitals', 'partners', 'finance', 'settings', // Super Admin extras
    'audit', 'commissions', 'compliance', 'consents', 'documents', 'eligibility',
    'incidents', 'invoices', 'opinions', 'payments', 'settlements', 'sla'
  ];

  const activeTabs = getTabsForRole(role);

  return (
    <Tabs
      screenOptions={{
        headerShown: true,
        tabBarActiveTintColor: colors.primary.DEFAULT,
        tabBarInactiveTintColor: colors.text.tertiary,
        tabBarStyle: {
          backgroundColor: colors.background.secondary,
          borderTopColor: colors.border.light,
          height: 90, // Increased height for better touch targets & safe area
          paddingBottom: 30, // Safe area padding
          paddingTop: 10,
        },
        headerStyle: {
          backgroundColor: colors.background.secondary,
          borderBottomWidth: 1,
          borderBottomColor: colors.border.light,
        },
        headerTitleStyle: {
          fontWeight: '600',
          fontSize: 18,
          color: colors.text.primary,
        },
        headerTintColor: colors.text.primary,
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '500',
          marginTop: 4,
        },
      }}
    >
      {ALL_TAB_FILES.map((fileName) => {
        const activeTabConfig = activeTabs.find(tab => tab.name === fileName);

        if (activeTabConfig) {
          return (
            <Tabs.Screen
              key={fileName}
              name={fileName}
              options={{
                title: activeTabConfig.title,
                tabBarIcon: ({ color, size }) => (
                  <Ionicons name={activeTabConfig.icon as any} size={24} color={color} />
                ),
              }}
            />
          );
        } else {
          // Hide this route from the tab bar but keep it accessible if needed (though unlikely in tabs)
          return (
            <Tabs.Screen
              key={fileName}
              name={fileName}
              options={{
                href: null,
              }}
            />
          );
        }
      })}
    </Tabs>
  );
}
