/**
 * Admin App - Audit Screen (Clean Minimal Redesign)
 */

import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  RefreshControl, ActivityIndicator, Modal, ScrollView,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { auditService, AuditLog } from '../../services/api/audit';

const C = {
  bg: '#F8FAFC', white: '#FFFFFF', primary: '#6366f1',
  text1: '#0F172A', text2: '#64748B', text3: '#94A3B8', border: '#E2E8F0',
  success: '#10b981', warning: '#f59e0b', error: '#ef4444', info: '#3b82f6',
};

const RESOURCES = [
  { value: '', label: 'All', icon: 'list-outline' as const, color: C.primary },
  { value: 'Case', label: 'Cases', icon: 'folder-outline' as const, color: C.warning },
  { value: 'Payment', label: 'Payments', icon: 'cash-outline' as const, color: C.error },
  { value: 'User', label: 'Users', icon: 'person-outline' as const, color: C.info },
  { value: 'Quote', label: 'Quotes', icon: 'document-outline' as const, color: C.success },
];

const ACTION_COLORS: Record<string, string> = {
  CREATE: C.success, UPDATE: C.info, DELETE: C.error,
  LOGIN: C.info, LOGOUT: C.text3,
  FINANCIAL_OVERRIDE: C.error, CASE_MERGED: C.warning,
};

const getActionColor = (action: string) => ACTION_COLORS[action] || C.text2;

const formatTimestamp = (timestamp: string) => {
  const date = new Date(timestamp);
  const diffMs = Date.now() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString();
};

export default function AuditScreen() {
  const [selectedResource, setSelectedResource] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);
  const [page, setPage] = useState(1);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['admin-audit', page, selectedResource],
    queryFn: () => auditService.getLogs({ page, limit: 20, resource: selectedResource || undefined }),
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

  if (isLoading && !data) {
    return (
      <View style={s.center}>
        <ActivityIndicator size="large" color={C.primary} />
        <Text style={s.loadingText}>Loading audit logs...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={s.center}>
        <Ionicons name="alert-circle" size={48} color={C.error} />
        <Text style={s.errorText}>Error loading audit logs</Text>
        <TouchableOpacity style={s.retryBtn} onPress={() => refetch()}>
          <Text style={s.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const renderLogItem = ({ item }: { item: AuditLog }) => {
    const resourceInfo = RESOURCES.find(r => r.value === item.resource) || RESOURCES[0];
    const actionColor = getActionColor(item.action);

    return (
      <TouchableOpacity style={s.logCard} onPress={() => setSelectedLog(item)} activeOpacity={0.75}>
        {/* Left colored border accent */}
        <View style={[s.logAccent, { backgroundColor: actionColor }]} />
        <View style={s.logBody}>
          {/* Top row: action + resource + time */}
          <View style={s.logTop}>
            <View style={{ flex: 1 }}>
              <Text style={s.logAction}>{item.action.replace(/_/g, ' ')}</Text>
              <View style={s.logResourceRow}>
                <Ionicons name={resourceInfo.icon} size={12} color={resourceInfo.color} />
                <Text style={[s.logResource, { color: resourceInfo.color }]}>{item.resource}</Text>
                {item.resourceId && (
                  <Text style={s.logResourceId} numberOfLines={1}>
                    #{item.resourceId.substring(0, 8)}
                  </Text>
                )}
              </View>
            </View>
            <Text style={s.logTime}>{formatTimestamp(item.createdAt)}</Text>
          </View>

          {/* User info */}
          {item.user && (
            <View style={s.logUser}>
              <View style={s.userDot}>
                <Text style={s.userDotText}>{item.user.name[0]?.toUpperCase()}</Text>
              </View>
              <Text style={s.userText}>{item.user.name}</Text>
              <Text style={s.userRole}>• {item.user.role.replace(/_/g, ' ')}</Text>
            </View>
          )}

          {/* Footer: IP */}
          {item.ipAddress && (
            <View style={s.logFooter}>
              <Ionicons name="globe-outline" size={11} color={C.text3} />
              <Text style={s.ipText}>{item.ipAddress}</Text>
            </View>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={s.root}>
      {/* Stats strip */}
      {stats && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false}
          style={s.statsStrip} contentContainerStyle={s.statsContent}>
          <View style={s.statCard}>
            <Text style={s.statVal}>{stats.totalLogs}</Text>
            <Text style={s.statLabel}>Total</Text>
          </View>
          {Object.entries(stats.byAction).slice(0, 4).map(([action, count]) => (
            <View key={action} style={s.statCard}>
              <Text style={[s.statVal, { color: getActionColor(action) }]}>{count}</Text>
              <Text style={s.statLabel}>{action}</Text>
            </View>
          ))}
        </ScrollView>
      )}

      {/* Resource filter chips */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false}
        style={s.filterStrip} contentContainerStyle={s.filterContent}>
        {RESOURCES.map(r => (
          <TouchableOpacity
            key={r.value}
            style={[s.chip, selectedResource === r.value && { backgroundColor: r.color + '15', borderColor: r.color }]}
            onPress={() => setSelectedResource(r.value)}
          >
            <Ionicons name={r.icon} size={14} color={selectedResource === r.value ? r.color : C.text3} />
            <Text style={[s.chipText, selectedResource === r.value && { color: r.color, fontWeight: '600' }]}>
              {r.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* List */}
      <FlatList
        data={data?.logs || []}
        renderItem={renderLogItem}
        keyExtractor={item => item.id}
        contentContainerStyle={s.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={C.primary} />}
        ListEmptyComponent={
          <View style={s.empty}>
            <Ionicons name="document-text-outline" size={56} color={C.text3} />
            <Text style={s.emptyText}>No audit logs found</Text>
          </View>
        }
        onEndReached={() => {
          if (data && data.logs.length < data.total) setPage(p => p + 1);
        }}
        onEndReachedThreshold={0.5}
      />

      {/* Detail Modal */}
      <Modal visible={selectedLog !== null} transparent animationType="slide" onRequestClose={() => setSelectedLog(null)}>
        {selectedLog && (
          <View style={s.overlay}>
            <View style={s.modal}>
              <View style={s.modalHeader}>
                <Text style={s.modalTitle}>Log Details</Text>
                <TouchableOpacity onPress={() => setSelectedLog(null)} style={s.closeBtn}>
                  <Ionicons name="close" size={20} color={C.text2} />
                </TouchableOpacity>
              </View>
              <ScrollView style={{ padding: 20 }}>
                {[
                  { label: 'Action', value: selectedLog.action.replace(/_/g, ' ') },
                  { label: 'Resource', value: selectedLog.resource + (selectedLog.resourceId ? ` #${selectedLog.resourceId}` : '') },
                  { label: 'User', value: selectedLog.user ? `${selectedLog.user.name} (${selectedLog.user.email})` : 'System' },
                  { label: 'Role', value: selectedLog.user?.role?.replace(/_/g, ' ') || '—' },
                  { label: 'Timestamp', value: new Date(selectedLog.createdAt).toLocaleString() },
                  { label: 'IP Address', value: selectedLog.ipAddress || '—' },
                ].map(row => (
                  <View key={row.label} style={s.detailRow}>
                    <Text style={s.detailLabel}>{row.label}</Text>
                    <Text style={s.detailValue}>{row.value}</Text>
                  </View>
                ))}
                {selectedLog.userAgent && (
                  <View style={s.detailRow}>
                    <Text style={s.detailLabel}>User Agent</Text>
                    <Text style={[s.detailValue, { fontSize: 11, color: C.text3 }]}>{selectedLog.userAgent}</Text>
                  </View>
                )}
                {selectedLog.details && (
                  <View style={s.detailRow}>
                    <Text style={s.detailLabel}>Details</Text>
                    <Text style={[s.detailValue, { fontSize: 11, color: C.text3, fontFamily: 'monospace' }]}>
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

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12 },
  loadingText: { fontSize: 14, color: C.text2 },
  errorText: { fontSize: 14, color: C.error },
  retryBtn: { backgroundColor: C.primary, borderRadius: 8, paddingHorizontal: 20, paddingVertical: 10 },
  retryText: { color: C.white, fontWeight: '600' },

  statsStrip: { backgroundColor: C.white, borderBottomWidth: 1, borderBottomColor: C.border, maxHeight: 80 },
  statsContent: { paddingHorizontal: 16, paddingVertical: 12, gap: 10 },
  statCard: {
    backgroundColor: C.bg, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 10,
    alignItems: 'center', minWidth: 80,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 1,
  },
  statVal: { fontSize: 20, fontWeight: '800', color: C.primary },
  statLabel: { fontSize: 10, color: C.text3, marginTop: 2, textTransform: 'uppercase', letterSpacing: 0.5 },

  filterStrip: { backgroundColor: C.white, borderBottomWidth: 1, borderBottomColor: C.border, maxHeight: 56 },
  filterContent: { paddingHorizontal: 16, paddingVertical: 10, gap: 8 },
  chip: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 99,
    borderWidth: 1, borderColor: C.border, backgroundColor: C.white,
  },
  chipText: { fontSize: 13, color: C.text2 },

  list: { padding: 16, paddingBottom: 40 },
  logCard: {
    flexDirection: 'row', backgroundColor: C.white, borderRadius: 14, marginBottom: 10,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
    overflow: 'hidden',
  },
  logAccent: { width: 4, borderRadius: 4 },
  logBody: { flex: 1, padding: 14 },
  logTop: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 8 },
  logAction: { fontSize: 14, fontWeight: '700', color: C.text1, marginBottom: 3, textTransform: 'capitalize' },
  logResourceRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  logResource: { fontSize: 12, fontWeight: '600' },
  logResourceId: { fontSize: 11, color: C.text3 },
  logTime: { fontSize: 11, color: C.text3, marginLeft: 8 },

  logUser: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 },
  userDot: { width: 20, height: 20, borderRadius: 10, backgroundColor: C.primary + '20', justifyContent: 'center', alignItems: 'center' },
  userDotText: { fontSize: 10, fontWeight: '700', color: C.primary },
  userText: { fontSize: 12, color: C.text2, fontWeight: '500' },
  userRole: { fontSize: 11, color: C.text3 },

  logFooter: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  ipText: { fontSize: 11, color: C.text3 },

  empty: { alignItems: 'center', paddingVertical: 60, gap: 12 },
  emptyText: { fontSize: 14, color: C.text2 },

  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  modal: { backgroundColor: C.white, borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: '85%' },
  modalHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    padding: 20, borderBottomWidth: 1, borderBottomColor: C.border,
  },
  modalTitle: { fontSize: 17, fontWeight: '700', color: C.text1 },
  closeBtn: { width: 32, height: 32, borderRadius: 16, backgroundColor: C.bg, justifyContent: 'center', alignItems: 'center' },
  detailRow: { marginBottom: 16 },
  detailLabel: { fontSize: 11, fontWeight: '700', color: C.text3, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 },
  detailValue: { fontSize: 14, color: C.text1 },
});
