/**
 * Admin App - Audit Screen (Compliance Admin)
 * Full audit log viewer with filters and details
 */

import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  Modal,
  ScrollView,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { auditService, AuditLog } from '../../services/api/audit';
import { colors, spacing, typography, shadows } from '../../theme';

const RESOURCES = [
  { value: '', label: 'All', icon: 'list-outline', color: colors.primary.DEFAULT },
  { value: 'Case', label: 'Cases', icon: 'folder-outline', color: '#f59e0b' },
  { value: 'Payment', label: 'Payments', icon: 'cash-outline', color: '#ef4444' },
  { value: 'User', label: 'Users', icon: 'person-outline', color: '#3b82f6' },
  { value: 'Quote', label: 'Quotes', icon: 'document-outline', color: '#10b981' },
];

const ACTION_COLORS: Record<string, string> = {
  CREATE: '#10b981',
  UPDATE: '#3b82f6',
  DELETE: '#ef4444',
  LOGIN: '#3b82f6',
  LOGOUT: '#64748b',
  FINANCIAL_OVERRIDE: '#ef4444',
  CASE_MERGED: '#f59e0b',
};

export default function AuditScreen() {
  const [selectedResource, setSelectedResource] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);
  const [page, setPage] = useState(1);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['admin-audit', page, selectedResource],
    queryFn: () => auditService.getLogs({
      page,
      limit: 20,
      resource: selectedResource || undefined,
    }),
  });

  const { data: stats } = useQuery({
    queryKey: ['admin-audit-stats'],
    queryFn: () => auditService.getStats(),
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const formatTimestamp = (timestamp: string) => {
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
    return date.toLocaleString();
  };

  const getActionColor = (action: string) => {
    return ACTION_COLORS[action] || colors.text.secondary;
  };

  const renderLogItem = ({ item }: { item: AuditLog }) => {
    const resourceInfo = RESOURCES.find((r) => r.value === item.resource) || RESOURCES[0];
    const actionColor = getActionColor(item.action);

    return (
      <TouchableOpacity
        style={styles.logCard}
        onPress={() => setSelectedLog(item)}
        activeOpacity={0.7}
      >
        <View style={styles.logHeader}>
          <View style={[styles.resourceBadge, { backgroundColor: resourceInfo.color + '20' }]}>
            <Ionicons name={resourceInfo.icon as any} size={14} color={resourceInfo.color} />
            <Text style={[styles.resourceText, { color: resourceInfo.color }]}>
              {item.resource}
            </Text>
          </View>
          <View style={[styles.actionBadge, { backgroundColor: actionColor + '20' }]}>
            <Text style={[styles.actionText, { color: actionColor }]}>
              {item.action.replace(/_/g, ' ')}
            </Text>
          </View>
        </View>

        <View style={styles.logContent}>
          {item.user && (
            <Text style={styles.userText}>
              by {item.user.name} ({item.user.role})
            </Text>
          )}
          {item.resourceId && (
            <Text style={styles.resourceIdText} numberOfLines={1}>
              {item.resource} #{item.resourceId.substring(0, 8)}
            </Text>
          )}
        </View>

        <View style={styles.logFooter}>
          <View style={styles.footerLeft}>
            {item.ipAddress && (
              <View style={styles.infoItem}>
                <Ionicons name="globe-outline" size={12} color={colors.text.tertiary} />
                <Text style={styles.infoText}>{item.ipAddress}</Text>
              </View>
            )}
          </View>
          <Text style={styles.timeText}>{formatTimestamp(item.createdAt)}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  if (isLoading && !data) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary.DEFAULT} />
        <Text style={styles.loadingText}>Loading audit logs...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Ionicons name="alert-circle" size={48} color={colors.status.error} />
        <Text style={styles.error}>Error loading audit logs</Text>
        <TouchableOpacity style={styles.retryButton} onPress={() => refetch()}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Audit Trails</Text>
          {stats && (
            <Text style={styles.headerSubtitle}>
              {stats.totalLogs} total logs
            </Text>
          )}
        </View>
      </View>

      {/* Stats Cards */}
      {stats && (
        <View style={styles.statsContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.statsList}>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{stats.totalLogs}</Text>
              <Text style={styles.statLabel}>Total Logs</Text>
            </View>
            {stats.byAction.slice(0, 3).map((item) => (
              <View key={item.action} style={styles.statCard}>
                <Text style={styles.statValue}>{item.count}</Text>
                <Text style={styles.statLabel}>{item.action}</Text>
              </View>
            ))}
          </ScrollView>
        </View>
      )}

      {/* Resource Filter */}
      <View style={styles.filterContainer}>
        <FlatList
          horizontal
          data={RESOURCES}
          keyExtractor={(item) => item.value}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[
                styles.filterChip,
                selectedResource === item.value && styles.filterChipActive,
                { borderColor: item.color },
              ]}
              onPress={() => setSelectedResource(item.value)}
            >
              <Ionicons
                name={item.icon as any}
                size={16}
                color={selectedResource === item.value ? item.color : colors.text.secondary}
              />
              <Text
                style={[
                  styles.filterChipText,
                  selectedResource === item.value && { color: item.color },
                ]}
              >
                {item.label}
              </Text>
            </TouchableOpacity>
          )}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterList}
        />
      </View>

      {/* Logs List */}
      <FlatList
        data={data?.logs || []}
        renderItem={renderLogItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="document-text-outline" size={64} color={colors.text.tertiary} />
            <Text style={styles.emptyText}>No audit logs found</Text>
          </View>
        }
        onEndReached={() => {
          if (data && data.logs.length < data.total) {
            setPage(page + 1);
          }
        }}
        onEndReachedThreshold={0.5}
      />

      {/* Log Detail Modal */}
      <Modal
        visible={selectedLog !== null}
        transparent
        animationType="slide"
        onRequestClose={() => setSelectedLog(null)}
      >
        {selectedLog && (
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Log Details</Text>
                <TouchableOpacity onPress={() => setSelectedLog(null)}>
                  <Ionicons name="close" size={24} color={colors.text.secondary} />
                </TouchableOpacity>
              </View>
              <ScrollView style={styles.modalBody}>
                <View style={styles.detailSection}>
                  <Text style={styles.detailLabel}>Action</Text>
                  <Text style={styles.detailValue}>{selectedLog.action.replace(/_/g, ' ')}</Text>
                </View>
                <View style={styles.detailSection}>
                  <Text style={styles.detailLabel}>Resource</Text>
                  <Text style={styles.detailValue}>{selectedLog.resource}</Text>
                  {selectedLog.resourceId && (
                    <Text style={styles.detailSubValue}>ID: {selectedLog.resourceId}</Text>
                  )}
                </View>
                {selectedLog.user && (
                  <View style={styles.detailSection}>
                    <Text style={styles.detailLabel}>User</Text>
                    <Text style={styles.detailValue}>{selectedLog.user.name}</Text>
                    <Text style={styles.detailSubValue}>
                      {selectedLog.user.email} ({selectedLog.user.role})
                    </Text>
                  </View>
                )}
                <View style={styles.detailSection}>
                  <Text style={styles.detailLabel}>Timestamp</Text>
                  <Text style={styles.detailValue}>{new Date(selectedLog.createdAt).toLocaleString()}</Text>
                </View>
                {selectedLog.ipAddress && (
                  <View style={styles.detailSection}>
                    <Text style={styles.detailLabel}>IP Address</Text>
                    <Text style={styles.detailValue}>{selectedLog.ipAddress}</Text>
                  </View>
                )}
                {selectedLog.userAgent && (
                  <View style={styles.detailSection}>
                    <Text style={styles.detailLabel}>User Agent</Text>
                    <Text style={styles.detailSubValue}>{selectedLog.userAgent}</Text>
                  </View>
                )}
                {selectedLog.details && (
                  <View style={styles.detailSection}>
                    <Text style={styles.detailLabel}>Details</Text>
                    <Text style={styles.detailSubValue}>
                      {JSON.stringify(selectedLog.details, null, 2)}
                    </Text>
                  </View>
                )}
              </ScrollView>
            </View>
          </View>
        )}
      </Modal>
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
    gap: spacing.m,
  },
  loadingText: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
    marginTop: spacing.m,
  },
  error: {
    fontSize: typography.fontSize.base,
    color: colors.status.error,
    marginTop: spacing.m,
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.m,
    backgroundColor: colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
    ...shadows.sm,
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  headerSubtitle: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginTop: spacing.xs,
  },
  statsContainer: {
    backgroundColor: colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
    paddingVertical: spacing.s,
  },
  statsList: {
    paddingHorizontal: spacing.m,
    gap: spacing.s,
  },
  statCard: {
    backgroundColor: colors.background.secondary,
    borderRadius: 8,
    padding: spacing.m,
    minWidth: 100,
    alignItems: 'center',
    marginRight: spacing.s,
  },
  statValue: {
    fontSize: typography.fontSize['2xl'],
    fontWeight: typography.fontWeight.bold,
    color: colors.primary.DEFAULT,
  },
  statLabel: {
    fontSize: typography.fontSize.xs,
    color: colors.text.secondary,
    marginTop: spacing.xs,
  },
  filterContainer: {
    backgroundColor: colors.background.primary,
    paddingVertical: spacing.s,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  filterList: {
    paddingHorizontal: spacing.m,
    gap: spacing.s,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.m,
    paddingVertical: spacing.s,
    borderRadius: 20,
    borderWidth: 1,
    marginRight: spacing.s,
    gap: spacing.xs,
  },
  filterChipActive: {
    backgroundColor: colors.primary.DEFAULT + '10',
  },
  filterChipText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  listContent: {
    padding: spacing.m,
  },
  logCard: {
    backgroundColor: colors.background.primary,
    borderRadius: 12,
    padding: spacing.m,
    marginBottom: spacing.s,
    ...shadows.sm,
  },
  logHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.s,
  },
  resourceBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.s,
    paddingVertical: spacing.xs,
    borderRadius: 12,
    gap: spacing.xs,
  },
  resourceText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.semibold,
  },
  actionBadge: {
    paddingHorizontal: spacing.s,
    paddingVertical: spacing.xs,
    borderRadius: 12,
  },
  actionText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.semibold,
  },
  logContent: {
    marginBottom: spacing.s,
  },
  userText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  resourceIdText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.tertiary,
  },
  logFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: spacing.s,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  footerLeft: {
    flexDirection: 'row',
    gap: spacing.m,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  infoText: {
    fontSize: typography.fontSize.xs,
    color: colors.text.tertiary,
  },
  timeText: {
    fontSize: typography.fontSize.xs,
    color: colors.text.tertiary,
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
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: colors.background.primary,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.m,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  modalTitle: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  modalBody: {
    padding: spacing.m,
  },
  detailSection: {
    marginBottom: spacing.m,
  },
  detailLabel: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  detailValue: {
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
  },
  detailSubValue: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginTop: spacing.xs,
  },
});
