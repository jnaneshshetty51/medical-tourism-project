/**
 * Hospital App - Settlements Screen
 */

import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { financeService } from '../../../services/api/finance';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { colors, spacing, typography, shadows } from '../../../theme';

export default function SettlementsScreen() {
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['settlements', statusFilter],
    queryFn: () => financeService.getSettlements({ status: statusFilter !== 'all' ? statusFilter : undefined }),
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const renderSettlement = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={styles.settlementCard}
      onPress={() => router.push(`/(pages)/finance/settlements/${item.id}`)}
    >
      <View style={styles.settlementHeader}>
        <View style={styles.settlementInfo}>
          <Text style={styles.settlementCase}>{item.case?.treatmentType || 'N/A'}</Text>
          <Text style={styles.settlementPatient}>Patient: {item.case?.patient?.name || 'N/A'}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
          <Text style={styles.statusText}>{item.status}</Text>
        </View>
      </View>
      <View style={styles.settlementDetails}>
        <View style={styles.amountRow}>
          <View style={styles.amountItem}>
            <Text style={styles.amountLabel}>Estimate</Text>
            <Text style={styles.amountValue}>${item.estimateAmount.toLocaleString()}</Text>
          </View>
          <View style={styles.amountItem}>
            <Text style={styles.amountLabel}>Final</Text>
            <Text style={styles.amountValue}>${item.finalAmount.toLocaleString()}</Text>
          </View>
          <View style={styles.amountItem}>
            <Text style={styles.amountLabel}>Variance</Text>
            <Text
              style={[
                styles.amountValue,
                item.variance > 0 ? styles.variancePositive : styles.varianceNegative,
              ]}
            >
              {item.variance > 0 ? '+' : ''}${item.variance.toLocaleString()}
            </Text>
          </View>
        </View>
        <View style={styles.commissionRow}>
          <Text style={styles.commissionLabel}>Commission:</Text>
          <Text style={styles.commissionValue}>
            {item.commissionRate * 100}% (${item.commissionAmount.toLocaleString()})
          </Text>
        </View>
        <View style={styles.netRow}>
          <Text style={styles.netLabel}>Net Settlement:</Text>
          <Text style={styles.netValue}>${item.netSettlement.toLocaleString()}</Text>
        </View>
        {item.varianceApprovalRequired && (
          <View style={styles.approvalBadge}>
            <Ionicons name="alert-circle" size={16} color={colors.status.warning} />
            <Text style={styles.approvalText}>Variance approval required</Text>
          </View>
        )}
      </View>
      <View style={styles.settlementFooter}>
        <Text style={styles.settlementDate}>
          Created: {new Date(item.createdAt).toLocaleDateString()}
        </Text>
        <Ionicons name="chevron-forward" size={20} color={colors.text.tertiary} />
      </View>
    </TouchableOpacity>
  );

  const statusFilters = [
    { label: 'All', value: 'all' },
    { label: 'Pending', value: 'PENDING' },
    { label: 'Approved', value: 'APPROVED' },
    { label: 'Released', value: 'RELEASED' },
    { label: 'Rejected', value: 'REJECTED' },
  ];

  if (isLoading && !data) {
    return (
      <View style={styles.center}>
        <Text style={styles.loading}>Loading settlements...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>Error loading settlements</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.filters}>
        {statusFilters.map((filter) => (
          <TouchableOpacity
            key={filter.value}
            style={[styles.filterButton, statusFilter === filter.value && styles.filterButtonActive]}
            onPress={() => setStatusFilter(filter.value)}
          >
            <Text
              style={[styles.filterText, statusFilter === filter.value && styles.filterTextActive]}
            >
              {filter.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={data?.settlements || []}
        renderItem={renderSettlement}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="document-text-outline" size={64} color={colors.gray[300]} />
            <Text style={styles.emptyText}>No settlements found</Text>
          </View>
        }
      />
    </View>
  );
}

function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    PENDING: '#D97706',
    APPROVED: '#16A34A',
    RELEASED: '#2563EB',
    REJECTED: '#DC2626',
  };
  return colors[status] || '#64748b';
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.secondary,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  filters: {
    flexDirection: 'row',
    padding: spacing.base,
    gap: spacing.sm,
    backgroundColor: colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  filterButton: {
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    borderRadius: 20,
    backgroundColor: colors.background.secondary,
  },
  filterButtonActive: {
    backgroundColor: colors.primary.DEFAULT,
  },
  filterText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    fontWeight: typography.fontWeight.medium,
  },
  filterTextActive: {
    color: '#fff',
  },
  list: {
    padding: spacing.base,
  },
  settlementCard: {
    backgroundColor: colors.background.primary,
    padding: spacing.base,
    borderRadius: 16,
    marginBottom: spacing.base,
    borderWidth: 1,
    borderColor: colors.border.light,
    ...shadows.md,
  },
  settlementHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.base,
  },
  settlementInfo: {
    flex: 1,
  },
  settlementCase: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  settlementPatient: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  statusBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  statusText: {
    fontSize: typography.fontSize.xs,
    color: '#fff',
    fontWeight: typography.fontWeight.semibold,
    textTransform: 'uppercase',
  },
  settlementDetails: {
    marginBottom: spacing.base,
    paddingTop: spacing.base,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  amountRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.base,
  },
  amountItem: {
    flex: 1,
    alignItems: 'center',
  },
  amountLabel: {
    fontSize: typography.fontSize.xs,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  amountValue: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  variancePositive: {
    color: colors.status.error,
  },
  varianceNegative: {
    color: colors.status.success,
  },
  commissionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  commissionLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  commissionValue: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
  },
  netRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  netLabel: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
  },
  netValue: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary.DEFAULT,
  },
  approvalBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.sm,
    padding: spacing.sm,
    backgroundColor: colors.status.warning + '20',
    borderRadius: 8,
  },
  approvalText: {
    fontSize: typography.fontSize.sm,
    color: colors.status.warning,
    fontWeight: typography.fontWeight.medium,
  },
  settlementFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  settlementDate: {
    fontSize: typography.fontSize.sm,
    color: colors.text.tertiary,
  },
  empty: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing['3xl'],
  },
  emptyText: {
    fontSize: typography.fontSize.md,
    color: colors.text.tertiary,
    marginTop: spacing.base,
  },
  loading: {
    fontSize: typography.fontSize.md,
    color: colors.text.secondary,
  },
  error: {
    fontSize: typography.fontSize.md,
    color: colors.status.error,
  },
});
