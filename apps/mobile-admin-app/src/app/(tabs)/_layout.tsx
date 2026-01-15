/**
 * Admin App - Role-Based Tabs Layout
 */

import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../store/authStore';
import { AdminRole } from '../../config/roles';
import { theme, colors } from '../../theme';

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
          { name: 'partners', title: 'Partners', icon: 'business' },
          { name: 'doctors', title: 'Doctors', icon: 'person' },
          { name: 'reports', title: 'Reports', icon: 'bar-chart' },
          { name: 'finance', title: 'Finance', icon: 'cash' },
          { name: 'settings', title: 'Settings', icon: 'settings' },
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

  const tabs = getTabsForRole(role);

  return (
    <Tabs
      screenOptions={{
        headerShown: true,
        tabBarActiveTintColor: colors.primary.DEFAULT,
        tabBarInactiveTintColor: colors.text.tertiary,
        tabBarStyle: {
          backgroundColor: colors.background.secondary,
          borderTopColor: colors.border.light,
          height: 60,
          paddingBottom: 8,
          paddingTop: 8,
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
        },
      }}
    >
      {tabs.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.title,
            tabBarIcon: ({ color, size }) => (
              <Ionicons name={tab.icon as any} size={size} color={color} />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
