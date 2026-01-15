/**
 * Patient App - Documents Requests Screen
 */

import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { documentsRequestsService } from '@services/api/documents-requests';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';

export default function DocumentsRequestsScreen() {
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['patient-documents-requests', statusFilter],
    queryFn: () => documentsRequestsService.getAll({
      status: statusFilter !== 'all' ? statusFilter : undefined
    }),
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const renderRequest = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={styles.requestCard}
      onPress={() => {
        // Navigate to case documents screen to upload
        if (item.case?.id) {
          router.push(`/(tabs)/journey/case/${item.case.id}/documents`);
        }
      }}
    >
      <View style={styles.requestHeader}>
        <View style={styles.requestInfo}>
          <Text style={styles.documentType}>{item.documentType}</Text>
          {item.case && (
            <Text style={styles.caseInfo}>
              {item.case.treatmentType}
              {item.case.destinationCity && ` - ${item.case.destinationCity}`}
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
      {item.fulfilledDocument && (
        <View style={styles.fulfilledInfo}>
          <Ionicons name="checkmark-circle" size={16} color="#34C759" />
          <Text style={styles.fulfilledText}>Document uploaded</Text>
        </View>
      )}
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
      PENDING: '#FF9500',
      COMPLETED: '#34C759',
      OVERDUE: '#ff3b30',
    };
    return statusColors[status] || '#8E8E93';
  }

  function getPriorityColor(priority: string): string {
    const priorityColors: Record<string, string> = {
      HIGH: '#ff3b30',
      MEDIUM: '#FF9500',
      NORMAL: '#007AFF',
      LOW: '#8E8E93',
    };
    return priorityColors[priority] || '#8E8E93';
  }

  if (isLoading && !data) {
    return (
      <View style={styles.center}>
        <Text style={styles.loading}>Loading document requests...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>Error loading document requests</Text>
        <TouchableOpacity style={styles.retryButton} onPress={() => refetch()}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const pendingCount = data?.requests?.filter((r: any) => r.status === 'PENDING').length || 0;
  const completedCount = data?.requests?.filter((r: any) => r.status === 'COMPLETED').length || 0;
  const overdueCount = data?.requests?.filter((r: any) => r.status === 'OVERDUE').length || 0;

  return (
    <View style={styles.container}>
      {(data?.requests && data.requests.length > 0) && (
        <View style={styles.summary}>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Total</Text>
            <Text style={styles.summaryValue}>{data.requests.length}</Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Pending</Text>
            <Text style={[styles.summaryValue, { color: '#FF9500' }]}>
              {pendingCount}
            </Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Completed</Text>
            <Text style={[styles.summaryValue, { color: '#34C759' }]}>
              {completedCount}
            </Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Overdue</Text>
            <Text style={[styles.summaryValue, { color: '#ff3b30' }]}>
              {overdueCount}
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
            <Ionicons name="document-text-outline" size={64} color="#ccc" />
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
    backgroundColor: '#f5f5f5',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  summary: {
    flexDirection: 'row',
    padding: 16,
    gap: 8,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  summaryCard: {
    flex: 1,
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#f5f5f5',
    borderRadius: 12,
  },
  summaryLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  summaryValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#333',
  },
  filters: {
    flexDirection: 'row',
    padding: 16,
    gap: 8,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#f5f5f5',
  },
  filterButtonActive: {
    backgroundColor: '#007AFF',
  },
  filterText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  filterTextActive: {
    color: '#fff',
  },
  list: {
    padding: 16,
  },
  requestCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  requestHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  requestInfo: {
    flex: 1,
  },
  documentType: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  caseInfo: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  description: {
    fontSize: 14,
    color: '#999',
    fontStyle: 'italic',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  statusText: {
    fontSize: 12,
    color: '#fff',
    fontWeight: '600',
  },
  requestFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  priorityText: {
    fontSize: 11,
    color: '#fff',
    fontWeight: '600',
  },
  date: {
    fontSize: 12,
    color: '#999',
    flex: 1,
  },
  expiryDate: {
    fontSize: 12,
    color: '#FF9500',
    fontWeight: '500',
  },
  fulfilledInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  fulfilledText: {
    fontSize: 14,
    color: '#34C759',
    fontWeight: '500',
  },
  empty: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    marginTop: 16,
  },
  loading: {
    fontSize: 16,
    color: '#666',
  },
  error: {
    fontSize: 16,
    color: '#ff3b30',
    marginBottom: 16,
  },
  retryButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
