/**
 * Hospital App - Documents Requests Screen
 */

import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { documentsRequestsService } from '../../services/api/documents-requests';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { colors, spacing, typography, shadows } from '../../theme';

export default function DocumentsRequestsScreen() {
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['hospital-documents-requests', statusFilter],
    queryFn: () => documentsRequestsService.getAll({ status: statusFilter !== 'all' ? statusFilter : undefined }),
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const renderRequest = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={styles.requestCard}
      onPress={() => router.push(`/(pages)/documents-requests/${item.id}`)}
    >
      <View style={styles.requestHeader}>
        <View style={styles.requestInfo}>
          <Text style={styles.documentType}>{item.documentType}</Text>
          {item.case && (
            <Text style={styles.caseInfo}>
              {item.case.treatmentType} - {item.case.patient?.name}
            </Text>
          )}
          {item.description && (
            <Text style={styles.description}>{item.description}</Text>
          )}
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
          <Text style={styles.statusText}>{item.status}</Text>
        </View>
      </View>
      <View style={styles.requestFooter}>
        <View style={[styles.priorityBadge, { backgroundColor: getPriorityColor(item.priority) }]}>
          <Text style={styles.priorityText}>{item.priority}</Text>
        </View>
        <Text style={styles.date}>
          {new Date(item.createdAt).toLocaleDateString()}
        </Text>
        {item.expiryDate && (
          <Text style={styles.expiryDate}>
            Expires: {new Date(item.expiryDate).toLocaleDateString()}
          </Text>
        )}
      </View>
      {(item.isOverdue || item.isExpiring) && (
        <View style={styles.alertBadge}>
          <Ionicons
            name={item.isOverdue ? 'alert-circle' : 'time-outline'}
            size={16}
            color={colors.status.error}
          />
          <Text style={styles.alertText}>
            {item.isOverdue ? 'Overdue' : 'Expiring Soon'}
          </Text>
        </View>
      )}
      <Ionicons name="chevron-forward" size={20} color={colors.text.tertiary} style={styles.chevron} />
    </TouchableOpacity>
  );

  const statusFilters = [
    { label: 'All', value: 'all' },
    { label: 'Pending', value: 'PENDING' },
    { label: 'Completed', value: 'COMPLETED' },
    { label: 'Overdue', value: 'OVERDUE' },
  ];

  function getStatusColor(status: string): string {
    const statusColors: Record<string, string> = {
      PENDING: colors.status.warning,
      COMPLETED: colors.status.success,
      OVERDUE: colors.status.error,
    };
    return statusColors[status] || colors.gray[400];
  }

  function getPriorityColor(priority: string): string {
    const priorityColors: Record<string, string> = {
      HIGH: colors.status.error,
      MEDIUM: colors.status.warning,
      NORMAL: colors.primary.DEFAULT,
      LOW: colors.gray[400],
    };
    return priorityColors[priority] || colors.gray[400];
  }

  if (isLoading && !data) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary.DEFAULT} />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>Error loading document requests</Text>
        <TouchableOpacity onPress={() => refetch()} style={styles.retryButton}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Create Button */}
      <TouchableOpacity
        style={styles.createButton}
        onPress={() => router.push('/(pages)/documents-requests/create')}
      >
        <Ionicons name="add-circle" size={24} color={colors.primary.DEFAULT} />
        <Text style={styles.createButtonText}>Create Document Request</Text>
      </TouchableOpacity>

      {data?.summary && (
        <View style={styles.summary}>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Total</Text>
            <Text style={styles.summaryValue}>{data.summary.total}</Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Pending</Text>
            <Text style={[styles.summaryValue, { color: colors.status.warning }]}>
              {data.summary.pending}
            </Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Completed</Text>
            <Text style={[styles.summaryValue, { color: colors.status.success }]}>
              {data.summary.completed}
            </Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Overdue</Text>
            <Text style={[styles.summaryValue, { color: colors.status.error }]}>
              {data.summary.overdue}
            </Text>
          </View>
        </View>
      )}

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
        data={data?.requests || []}
        renderItem={renderRequest}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="document-text-outline" size={64} color={colors.gray[300]} />
            <Text style={styles.emptyText}>No document requests found</Text>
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
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  summary: {
    flexDirection: 'row',
    padding: spacing.base,
    gap: spacing.sm,
    backgroundColor: colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  summaryCard: {
    flex: 1,
    alignItems: 'center',
    padding: spacing.base,
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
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
  requestCard: {
    backgroundColor: colors.background.primary,
    padding: spacing.base,
    borderRadius: 16,
    marginBottom: spacing.base,
    borderWidth: 1,
    borderColor: colors.border.light,
    ...shadows.md,
    position: 'relative',
  },
  chevron: {
    position: 'absolute',
    right: spacing.base,
    top: '50%',
    marginTop: -10,
  },
  alertBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.sm,
    padding: spacing.xs,
    backgroundColor: colors.status.error + '20',
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  alertText: {
    fontSize: typography.fontSize.xs,
    color: colors.status.error,
    fontWeight: typography.fontWeight.semibold,
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    margin: spacing.base,
    padding: spacing.base,
    backgroundColor: colors.background.primary,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: colors.primary.DEFAULT,
    borderStyle: 'dashed',
    ...shadows.sm,
  },
  createButtonText: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.primary.DEFAULT,
  },
  requestHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  requestInfo: {
    flex: 1,
  },
  documentType: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  caseInfo: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  description: {
    fontSize: typography.fontSize.sm,
    color: colors.text.tertiary,
    fontStyle: 'italic',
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
  },
  requestFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  priorityBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: 8,
  },
  priorityText: {
    fontSize: typography.fontSize.xs,
    color: '#fff',
    fontWeight: typography.fontWeight.semibold,
  },
  date: {
    fontSize: typography.fontSize.sm,
    color: colors.text.tertiary,
    flex: 1,
  },
  expiryDate: {
    fontSize: typography.fontSize.sm,
    color: colors.status.warning,
    fontWeight: typography.fontWeight.medium,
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
    marginBottom: spacing.base,
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: colors.primary.DEFAULT,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: 8,
  },
  retryText: {
    color: '#fff',
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
  },
});
