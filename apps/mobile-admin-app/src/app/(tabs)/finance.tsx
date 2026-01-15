/**
 * Admin App - Finance Screen (Super Admin)
 * Main finance hub with navigation to all finance modules
 */

import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography, shadows } from '../../theme';

const FINANCE_MODULES = [
  {
    id: 'payments',
    title: 'Payments',
    subtitle: 'View and manage all payments',
    icon: 'card-outline',
    route: '/(pages)/payments',
    color: '#007AFF',
  },
  {
    id: 'settlements',
    title: 'Settlements',
    subtitle: 'Hospital settlements and commissions',
    icon: 'swap-horizontal-outline',
    route: '/(pages)/settlements',
    color: '#34C759',
  },
  {
    id: 'invoices',
    title: 'Invoices',
    subtitle: 'Generated invoices and receipts',
    icon: 'receipt-outline',
    route: '/(pages)/invoices',
    color: '#FF9500',
  },
  {
    id: 'commissions',
    title: 'Commissions',
    subtitle: 'Commission records and tracking',
    icon: 'percent-outline',
    route: '/(pages)/commissions',
    color: '#5856D6',
  },
  {
    id: 'overrides',
    title: 'Financial Overrides',
    subtitle: 'Payment adjustments and waivers',
    icon: 'settings-outline',
    route: '/(pages)/finance/overrides',
    color: '#FF3B30',
  },
];

export default function FinanceScreen() {
  const router = useRouter();

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Finance Management</Text>
        <Text style={styles.subtitle}>Comprehensive financial oversight and controls</Text>
      </View>

      <View style={styles.modulesGrid}>
        {FINANCE_MODULES.map((module) => (
          <TouchableOpacity
            key={module.id}
            style={styles.moduleCard}
            onPress={() => router.push(module.route as any)}
            activeOpacity={0.7}
          >
            <View style={[styles.moduleIcon, { backgroundColor: module.color + '20' }]}>
              <Ionicons name={module.icon as any} size={32} color={module.color} />
            </View>
            <Text style={styles.moduleTitle}>{module.title}</Text>
            <Text style={styles.moduleSubtitle}>{module.subtitle}</Text>
            <Ionicons name="chevron-forward" size={20} color={colors.text.tertiary} style={styles.chevron} />
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  header: {
    padding: spacing.xl,
    backgroundColor: colors.background.secondary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  title: {
    fontSize: typography.fontSize['2xl'],
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
  },
  modulesGrid: {
    padding: spacing.m,
    gap: spacing.m,
  },
  moduleCard: {
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    padding: spacing.m,
    ...shadows.md,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  moduleIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.m,
  },
  moduleTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  moduleSubtitle: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginBottom: spacing.s,
  },
  chevron: {
    position: 'absolute',
    right: spacing.m,
    top: spacing.m,
  },
});
