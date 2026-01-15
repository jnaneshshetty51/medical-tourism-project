/**
 * Admin App - Payments Screen
 * View and manage all payments across the platform
 */

import { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl, TextInput, ActivityIndicator } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { financeService, Payment } from '../../services/api/finance';
import { colors, spacing, typography, shadows } from '../../theme';

const STATUS_FILTERS = [
  { value: '', label: 'All' },
  { value: 'PAID', label: 'Paid' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'FAILED', label: 'Failed' },
  { value: 'REFUNDED', label: 'Refunded' },
];

export default function PaymentsScreen() {
  const router = useRouter();
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['admin-payments', page, statusFilter],
    queryFn: () => financeService.getPayments({ page, limit: 20, status: statusFilter || undefined }),
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const formatCurrency = (amount: number, currency: string = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
    }).format(amount);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PAID':
        return colors.status.success;
      case 'PENDING':
        return colors.status.warning;
      case 'FAILED':
        return colors.status.error;
      case 'REFUNDED':
        return colors.text.tertiary;
      default:
        return colors.text.secondary;
    }
  };

  const renderPayment = ({ item }: { item: Payment }) => (
    <TouchableOpacity
      style={styles.paymentCard}
      onPress={() => router.push(`/(pages)/cases/${item.caseId}`)}
      activeOpacity={0.7}
    >
      <View style={styles.paymentHeader}>
        <View>
          <Text style={styles.paymentAmount}>{formatCurrency(item.amount, item.currency)}</Text>
          <Text style={styles.paymentCase}>
            Case #{item.caseId.substring(0, 8)} • {item.case?.treatmentType || 'N/A'}
          </Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + '20' }]}>
          <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>{item.status}</Text>
        </View>
      </View>

      {item.case?.patient && (
        <View style={styles.patientInfo}>
          <Ionicons name="person" size={14} color={colors.text.secondary} />
          <Text style={styles.patientText}>{item.case.patient.name}</Text>
        </View>
      )}

      <View style={styles.paymentDetails}>
        {item.paymentMethod && (
          <View style={styles.detailItem}>
            <Ionicons name="card" size={14} color={colors.text.tertiary} />
            <Text style={styles.detailText}>{item.paymentMethod}</Text>
          </View>
        )}
        {item.paidDate && (
          <View style={styles.detailItem}>
            <Ionicons name="calendar" size={14} color={colors.text.tertiary} />
            <Text style={styles.detailText}>{new Date(item.paidDate).toLocaleDateString()}</Text>
          </View>
        )}
        {item.receiptNumber && (
          <View style={styles.detailItem}>
            <Ionicons name="receipt" size={14} color={colors.text.tertiary} />
            <Text style={styles.detailText}>{item.receiptNumber}</Text>
          </View>
        )}
      </View>

      {item.refundAmount && item.refundAmount > 0 && (
        <View style={styles.refundInfo}>
          <Ionicons name="arrow-undo" size={14} color={colors.status.error} />
          <Text style={styles.refundText}>Refunded: {formatCurrency(item.refundAmount, item.currency)}</Text>
        </View>
      )}
    </TouchableOpacity>
  );

  if (isLoading && !data) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary.DEFAULT} />
        <Text style={styles.loadingText}>Loading payments...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Ionicons name="alert-circle" size={48} color={colors.status.error} />
        <Text style={styles.errorText}>Error loading payments</Text>
        <TouchableOpacity style={styles.retryButton} onPress={() => refetch()}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Summary */}
      {data?.summary && (
        <View style={styles.summary}>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Total Amount</Text>
            <Text style={styles.summaryValue}>{formatCurrency(data.summary.totalAmount)}</Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Net Amount</Text>
            <Text style={styles.summaryValue}>{formatCurrency(data.summary.netAmount)}</Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Total Payments</Text>
            <Text style={styles.summaryValue}>{data.summary.count}</Text>
          </View>
        </View>
      )}

      {/* Filters */}
      <View style={styles.filters}>
        <FlatList
          horizontal
          data={STATUS_FILTERS}
          keyExtractor={(item) => item.value}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[styles.filterChip, statusFilter === item.value && styles.filterChipActive]}
              onPress={() => setStatusFilter(item.value)}
            >
              <Text style={[styles.filterText, statusFilter === item.value && styles.filterTextActive]}>
                {item.label}
              </Text>
            </TouchableOpacity>
          )}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterList}
        />
      </View>

      {/* Payments List */}
      <FlatList
        data={data?.payments || []}
        renderItem={renderPayment}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="card-outline" size={64} color={colors.text.tertiary} />
            <Text style={styles.emptyText}>No payments found</Text>
          </View>
        }
        onEndReached={() => {
          if (data && data.payments.length < data.total) {
            setPage(page + 1);
          }
        }}
        onEndReachedThreshold={0.5}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.m,
  },
  loadingText: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
  },
  errorText: {
    fontSize: typography.fontSize.base,
    color: colors.status.error,
  },
  retryButton: {
    marginTop: spacing.m,
    paddingHorizontal: spacing.l,
    paddingVertical: spacing.s,
    backgroundColor: colors.primary.DEFAULT,
    borderRadius: 8,
  },
  retryText: {
    color: colors.text.inverse,
    fontWeight: typography.fontWeight.semibold,
  },
  summary: {
    flexDirection: 'row',
    padding: spacing.m,
    gap: spacing.s,
    backgroundColor: colors.background.secondary,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: colors.background.primary,
    borderRadius: 8,
    padding: spacing.m,
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  summaryValue: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  filters: {
    paddingVertical: spacing.s,
    backgroundColor: colors.background.secondary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  filterList: {
    paddingHorizontal: spacing.m,
    gap: spacing.s,
  },
  filterChip: {
    paddingHorizontal: spacing.m,
    paddingVertical: spacing.s,
    borderRadius: 20,
    backgroundColor: colors.background.primary,
    borderWidth: 1,
    borderColor: colors.border.light,
    marginRight: spacing.s,
  },
  filterChipActive: {
    backgroundColor: colors.primary.DEFAULT,
    borderColor: colors.primary.DEFAULT,
  },
  filterText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  filterTextActive: {
    color: colors.text.inverse,
    fontWeight: typography.fontWeight.semibold,
  },
  list: {
    padding: spacing.m,
  },
  paymentCard: {
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    padding: spacing.m,
    marginBottom: spacing.m,
    ...shadows.md,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  paymentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.s,
  },
  paymentAmount: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  paymentCase: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  statusBadge: {
    paddingHorizontal: spacing.s,
    paddingVertical: spacing.xs,
    borderRadius: 12,
  },
  statusText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.semibold,
  },
  patientInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginBottom: spacing.s,
  },
  patientText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  paymentDetails: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.m,
    marginTop: spacing.s,
    paddingTop: spacing.s,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  detailText: {
    fontSize: typography.fontSize.xs,
    color: colors.text.tertiary,
  },
  refundInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.s,
    paddingTop: spacing.s,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  refundText: {
    fontSize: typography.fontSize.sm,
    color: colors.status.error,
    fontWeight: typography.fontWeight.medium,
  },
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: spacing['3xl'],
  },
  emptyText: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
    marginTop: spacing.m,
  },
});
