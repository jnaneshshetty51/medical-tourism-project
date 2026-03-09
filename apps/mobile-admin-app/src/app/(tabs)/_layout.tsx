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
        tabBarActiveTintColor: '#6366f1',
        tabBarInactiveTintColor: '#94A3B8',
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopColor: '#E2E8F0',
          borderTopWidth: 1,
          height: 90,
          paddingBottom: 30,
          paddingTop: 10,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.05,
          shadowRadius: 8,
          elevation: 8,
        },
        headerStyle: {
          backgroundColor: '#FFFFFF',
          borderBottomWidth: 1,
          borderBottomColor: '#E2E8F0',
        },
        headerTitleStyle: {
          fontWeight: '700',
          fontSize: 18,
          color: '#0F172A',
        },
        headerTintColor: '#6366f1',
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
          marginTop: 2,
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
                tabBarIcon: ({ color, size }: { color: string; size: number }) => (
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
