/**
 * Hospital App - Audit Trail Screen
 */

import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl, ActivityIndicator } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { financeService } from '../../../../services/api/finance';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { colors, spacing, typography, shadows } from '../../../../theme';

export default function AuditTrailScreen() {
  const [refreshing, setRefreshing] = useState(false);
  const [entityTypeFilter, setEntityTypeFilter] = useState<string>('all');
  const [page, setPage] = useState(1);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['audit-trail', entityTypeFilter, page],
    queryFn: () =>
      financeService.getAuditTrail({
        entityType: entityTypeFilter !== 'all' ? (entityTypeFilter as any) : undefined,
        page,
        pageSize: 20,
      }),
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const renderAuditLog = ({ item }: { item: any }) => (
    <View style={styles.logCard}>
      <View style={styles.logHeader}>
        <View style={styles.logIconContainer}>
          <Ionicons name={getEntityIcon(item.entityType) as any} size={24} color={getEntityColor(item.entityType)} />
        </View>
        <View style={styles.logInfo}>
          <Text style={styles.logAction}>{item.action}</Text>
          <Text style={styles.logEntity}>
            {item.entityType} - {item.entityId.slice(0, 8)}
          </Text>
        </View>
        <Text style={styles.logTime}>{formatTime(item.timestamp)}</Text>
      </View>
      <View style={styles.logDetails}>
        <View style={styles.logUser}>
          <Ionicons name="person-outline" size={16} color={colors.text.secondary} />
          <Text style={styles.logUserName}>{item.userName}</Text>
        </View>
        {Object.keys(item.changes).length > 0 && (
          <View style={styles.changesContainer}>
            <Text style={styles.changesTitle}>Changes:</Text>
            {Object.entries(item.changes).map(([key, value]: [string, any]) => (
              <Text key={key} style={styles.changeItem}>
                {key}: {JSON.stringify(value)}
              </Text>
            ))}
          </View>
        )}
      </View>
    </View>
  );

  const getEntityIcon = (entityType: string): string => {
    const icons: Record<string, string> = {
      PAYMENT: 'cash-outline',
      SETTLEMENT: 'document-text-outline',
      REFUND: 'return-down-back-outline',
      INVOICE: 'receipt-outline',
    };
    return icons[entityType] || 'document-outline';
  };

  const getEntityColor = (entityType: string): string => {
    const colors_map: Record<string, string> = {
      PAYMENT: colors.primary.DEFAULT,
      SETTLEMENT: colors.status.info,
      REFUND: colors.status.warning,
      INVOICE: colors.status.success,
    };
    return colors_map[entityType] || colors.text.secondary;
  };

  const formatTime = (timestamp: string): string => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  const entityTypeFilters = [
    { label: 'All', value: 'all' },
    { label: 'Payments', value: 'PAYMENT' },
    { label: 'Settlements', value: 'SETTLEMENT' },
    { label: 'Refunds', value: 'REFUND' },
    { label: 'Invoices', value: 'INVOICE' },
  ];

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
        <Text style={styles.error}>Error loading audit trail</Text>
        <TouchableOpacity onPress={() => refetch()} style={styles.retryButton}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.filters}>
        {entityTypeFilters.map((filter) => (
          <TouchableOpacity
            key={filter.value}
            style={[
              styles.filterButton,
              entityTypeFilter === filter.value && styles.filterButtonActive,
            ]}
            onPress={() => setEntityTypeFilter(filter.value)}
          >
            <Text
              style={[
                styles.filterText,
                entityTypeFilter === filter.value && styles.filterTextActive,
              ]}
            >
              {filter.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={data?.logs || []}
        renderItem={renderAuditLog}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="document-text-outline" size={64} color={colors.gray[300]} />
            <Text style={styles.emptyText}>No audit logs found</Text>
          </View>
        }
        onEndReached={() => {
          if (data && data.logs.length < data.total) {
            setPage(page + 1);
          }
        }}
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
  logCard: {
    backgroundColor: colors.background.primary,
    padding: spacing.base,
    borderRadius: 16,
    marginBottom: spacing.base,
    borderWidth: 1,
    borderColor: colors.border.light,
    ...shadows.md,
  },
  logHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.base,
  },
  logIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.background.secondary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.base,
  },
  logInfo: {
    flex: 1,
  },
  logAction: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  logEntity: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  logTime: {
    fontSize: typography.fontSize.xs,
    color: colors.text.tertiary,
  },
  logDetails: {
    gap: spacing.sm,
  },
  logUser: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  logUserName: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  changesContainer: {
    marginTop: spacing.sm,
    padding: spacing.sm,
    backgroundColor: colors.background.secondary,
    borderRadius: 8,
  },
  changesTitle: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  changeItem: {
    fontSize: typography.fontSize.xs,
    color: colors.text.secondary,
    fontFamily: 'monospace',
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
