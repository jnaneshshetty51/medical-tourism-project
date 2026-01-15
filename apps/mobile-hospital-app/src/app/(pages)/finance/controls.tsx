/**
 * Hospital App - Financial Controls Screen
 * Approval thresholds, audit trail, and export to accounting systems
 */

import { View, Text, StyleSheet, ScrollView, TouchableOpacity, FlatList, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { financeService } from '../../../services/api/finance';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { colors, spacing, typography, shadows } from '../../../theme';

export default function FinancialControlsScreen() {
  const router = useRouter();

  const menuItems = [
    {
      id: 'thresholds',
      title: 'Approval Thresholds',
      description: 'Configure manual approval thresholds for payments, refunds, and settlements',
      icon: 'shield-checkmark-outline',
      color: colors.primary.DEFAULT,
      onPress: () => router.push('/(pages)/finance/controls/thresholds'),
    },
    {
      id: 'audit-trail',
      title: 'Audit Trail',
      description: 'View complete audit log of all financial transactions and changes',
      icon: 'document-text-outline',
      color: colors.status.info,
      onPress: () => router.push('/(pages)/finance/controls/audit-trail'),
    },
    {
      id: 'export',
      title: 'Export to Accounting',
      description: 'Export financial data to QuickBooks, Xero, CSV, Excel, or JSON',
      icon: 'download-outline',
      color: colors.status.success,
      onPress: () => router.push('/(pages)/finance/controls/export'),
    },
  ];

  const renderMenuItem = ({ item }: { item: typeof menuItems[0] }) => (
    <TouchableOpacity style={styles.menuItem} onPress={item.onPress}>
      <View style={[styles.menuIcon, { backgroundColor: item.color + '20' }]}>
        <Ionicons name={item.icon as any} size={32} color={item.color} />
      </View>
      <View style={styles.menuContent}>
        <Text style={styles.menuTitle}>{item.title}</Text>
        <Text style={styles.menuDescription}>{item.description}</Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color={colors.text.tertiary} />
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={menuItems}
        renderItem={renderMenuItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Financial Controls</Text>
            <Text style={styles.headerDescription}>
              Manage approval thresholds, view audit trails, and export financial data
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.secondary,
  },
  header: {
    padding: spacing.xl,
    backgroundColor: colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  headerTitle: {
    fontSize: typography.fontSize['2xl'],
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  headerDescription: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
  },
  list: {
    padding: spacing.base,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.primary,
    padding: spacing.base,
    borderRadius: 16,
    marginBottom: spacing.base,
    borderWidth: 1,
    borderColor: colors.border.light,
    ...shadows.md,
  },
  menuIcon: {
    width: 56,
    height: 56,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.base,
  },
  menuContent: {
    flex: 1,
  },
  menuTitle: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  menuDescription: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    lineHeight: 20,
  },
});
