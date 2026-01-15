/**
 * Patient App - Surveys Screen
 */

import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { surveysService } from '@services/api/surveys';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';

export default function SurveysScreen() {
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['patient-surveys', statusFilter],
    queryFn: () => surveysService.getAll({ 
      status: statusFilter !== 'all' ? statusFilter : undefined 
    }),
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const renderSurvey = ({ item }: { item: any }) => {
    const isCompleted = item.responses && item.responses.length > 0;
    const status = isCompleted ? 'COMPLETED' : 'PENDING';

    return (
      <TouchableOpacity
        style={styles.surveyCard}
        onPress={() => {
          if (!isCompleted) {
            router.push(`/(tabs)/surveys/${item.id}` as any);
          }
        }}
      >
        <View style={styles.surveyHeader}>
          <View style={styles.surveyInfo}>
            <Text style={styles.surveyType}>{item.template?.name || item.surveyType}</Text>
            {item.template?.description && (
              <Text style={styles.surveyDescription}>{item.template.description}</Text>
            )}
            {item.case && (
              <Text style={styles.caseInfo}>
                Case: {item.case.treatmentType}
              </Text>
            )}
            {item.hospital && (
              <Text style={styles.hospitalInfo}>
                Hospital: {item.hospital.name}
              </Text>
            )}
          </View>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(status) }]}>
            <Text style={styles.statusText}>{status}</Text>
          </View>
        </View>
        <View style={styles.surveyFooter}>
          <Text style={styles.date}>
            Sent: {new Date(item.sentAt || item.createdAt).toLocaleDateString()}
          </Text>
          <View style={styles.responseInfo}>
            {isCompleted ? (
              <>
                <Ionicons name="checkmark-circle" size={16} color="#34C759" />
                <Text style={styles.responseText}>Completed</Text>
              </>
            ) : (
              <>
                <Ionicons name="time-outline" size={16} color="#FF9500" />
                <Text style={styles.responseText}>Pending</Text>
              </>
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const statusFilters = [
    { label: 'All', value: 'all' },
    { label: 'Pending', value: 'pending' },
    { label: 'Completed', value: 'completed' },
  ];

  function getStatusColor(status: string): string {
    const statusColors: Record<string, string> = {
      PENDING: '#FF9500',
      COMPLETED: '#34C759',
    };
    return statusColors[status] || '#8E8E93';
  }

  if (isLoading && !data) {
    return (
      <View style={styles.center}>
        <Text style={styles.loading}>Loading surveys...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>Error loading surveys</Text>
        <TouchableOpacity style={styles.retryButton} onPress={() => refetch()}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const pendingCount = data?.surveys?.filter((s: any) => !s.responses || s.responses.length === 0).length || 0;
  const completedCount = data?.surveys?.filter((s: any) => s.responses && s.responses.length > 0).length || 0;

  return (
    <View style={styles.container}>
      {(data?.surveys && data.surveys.length > 0) && (
        <View style={styles.summary}>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Total</Text>
            <Text style={styles.summaryValue}>{data.surveys.length}</Text>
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
        data={data?.surveys || []}
        renderItem={renderSurvey}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="clipboard-outline" size={64} color="#ccc" />
            <Text style={styles.emptyText}>No surveys found</Text>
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
  surveyCard: {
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
  surveyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  surveyInfo: {
    flex: 1,
  },
  surveyType: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  surveyDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  caseInfo: {
    fontSize: 14,
    color: '#666',
    marginBottom: 2,
  },
  hospitalInfo: {
    fontSize: 14,
    color: '#666',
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
  surveyFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  date: {
    fontSize: 12,
    color: '#999',
  },
  responseInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  responseText: {
    fontSize: 14,
    color: '#666',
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
