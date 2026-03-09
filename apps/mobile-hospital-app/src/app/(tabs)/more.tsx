/**
 * Hospital App - More Screen
 * Combines Profile, Settings, Notifications, and Analytics
 */

import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography, shadows } from '../../theme';
import { useAuthStore } from '../../store/authStore';

export default function MoreScreen() {
  const router = useRouter();
  const { user } = useAuthStore();

  const accountOptions = [
    {
      id: 'profile',
      title: 'Profile',
      icon: 'person',
      description: 'View and edit your hospital profile',
      route: '/(pages)/profile',
    },
    {
      id: 'notifications',
      title: 'Notifications',
      icon: 'notifications',
      description: 'View and manage notifications',
      route: '/(pages)/notifications',
      badge: true,
    },
    {
      id: 'analytics',
      title: 'Analytics',
      icon: 'stats-chart',
      description: 'View hospital analytics and reports',
      route: '/(pages)/analytics',
    },
    {
      id: 'reports',
      title: 'Advanced Reports',
      icon: 'document-text',
      description: 'Create and manage custom reports',
      route: '/(pages)/reports',
    },
    {
      id: 'settings',
      title: 'Settings',
      icon: 'settings',
      description: 'App settings and preferences',
      route: '/(pages)/settings',
    },
  ];

  const managementOptions = [
    {
      id: 'communication',
      title: 'Communication & Escalation',
      icon: 'mail',
      description: 'Unified inbox and escalation workflow',
      route: '/(pages)/communication/inbox',
      badge: true,
    },
    {
      id: 'surveys',
      title: 'Surveys',
      icon: 'clipboard',
      description: 'Manage patient surveys and responses',
      route: '/(pages)/surveys',
    },
    {
      id: 'documents-requests',
      title: 'Document Requests',
      icon: 'document-text',
      description: 'Request and track patient documents',
      route: '/(pages)/documents-requests',
    },
    {
      id: 'quality-metrics',
      title: 'Quality Metrics',
      icon: 'bar-chart',
      description: 'View quality metrics and benchmarks',
      route: '/(pages)/quality/metrics',
    },
    {
      id: 'testimonials',
      title: 'Testimonials',
      icon: 'star',
      description: 'Manage patient testimonials',
      route: '/(pages)/quality/testimonials',
    },
    {
      id: 'payments',
      title: 'Payments',
      icon: 'cash',
      description: 'View payments and financial reports',
      route: '/(pages)/finance/payments',
    },
  ];

  const governanceOptions = [
    {
      id: 'audit-logs',
      title: 'Audit Logs',
      icon: 'document-text',
      description: 'Immutable logs for compliance and governance',
      route: '/(pages)/governance/audit-logs',
    },
    {
      id: 'system-controls',
      title: 'System Controls',
      icon: 'settings',
      description: 'Feature toggles and country/treatment controls',
      route: '/(pages)/governance/system-controls',
    },
  ];

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.userInfo}>
          <View style={styles.avatar}>
            <Ionicons name="business" size={32} color={colors.primary.DEFAULT} />
          </View>
          <View style={styles.userDetails}>
            <Text style={styles.userName}>{user?.name || 'Hospital'}</Text>
            <Text style={styles.userEmail}>{user?.email || ''}</Text>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Account & Settings</Text>
        {accountOptions.map((option) => (
          <TouchableOpacity
            key={option.id}
            style={styles.optionCard}
            onPress={() => router.push(option.route as any)}
          >
            <View style={styles.optionLeft}>
              <View style={styles.optionIcon}>
                <Ionicons name={option.icon as any} size={24} color={colors.primary.DEFAULT} />
              </View>
              <View style={styles.optionContent}>
                <Text style={styles.optionTitle}>{option.title}</Text>
                <Text style={styles.optionDescription}>{option.description}</Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.text.tertiary} />
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Management</Text>
        {managementOptions.map((option) => (
          <TouchableOpacity
            key={option.id}
            style={styles.optionCard}
            onPress={() => router.push(option.route as any)}
          >
            <View style={styles.optionLeft}>
              <View style={styles.optionIcon}>
                <Ionicons name={option.icon as any} size={24} color={colors.secondary.DEFAULT} />
              </View>
              <View style={styles.optionContent}>
                <Text style={styles.optionTitle}>{option.title}</Text>
                <Text style={styles.optionDescription}>{option.description}</Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.text.tertiary} />
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Governance</Text>
        {governanceOptions.map((option) => (
          <TouchableOpacity
            key={option.id}
            style={styles.optionCard}
            onPress={() => router.push(option.route as any)}
          >
            <View style={styles.optionLeft}>
              <View style={styles.optionIcon}>
                <Ionicons name={option.icon as any} size={24} color={colors.text.tertiary} />
              </View>
              <View style={styles.optionContent}>
                <Text style={styles.optionTitle}>{option.title}</Text>
                <Text style={styles.optionDescription}>{option.description}</Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.text.tertiary} />
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.secondary,
  },
  header: {
    backgroundColor: colors.background.primary,
    padding: spacing.xl,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.primary.subtle,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.m,
  },
  userDetails: {
    flex: 1,
  },
  userName: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  userEmail: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
  },
  section: {
    padding: spacing.m,
  },
  sectionTitle: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.tertiary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: spacing.m,
    marginTop: spacing.s,
  },
  optionCard: {
    backgroundColor: colors.background.primary,
    borderRadius: 12,
    padding: spacing.m,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.s,
    ...shadows.sm,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  optionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  optionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary.subtle,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.m,
  },
  optionContent: {
    flex: 1,
  },
  optionTitle: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  optionDescription: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
});
