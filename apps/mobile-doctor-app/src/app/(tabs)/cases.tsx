/**
 * Doctor App - Cases Screen
 * List of assigned cases with filtering and search
 */

import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  TextInput,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { casesService } from '../../services/api/cases';
import { Ionicons } from '@expo/vector-icons';
import { ErrorBoundary } from '../../components/ErrorBoundary';
import { SkeletonList, SkeletonCaseCard } from '../../components/SkeletonLoader';
import { calculateSLAStatus, getAnonymizedPatientId } from '../../utils/sla';

export default function CasesScreen() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [refreshing, setRefreshing] = useState(false);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['doctor-cases'],
    queryFn: () => casesService.getAll(),
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const getStatusColor = (status: string): string => {
    const colors: Record<string, string> = {
      PENDING: '#FF9500',
      IN_PROGRESS: '#007AFF',
      SUBMITTED: '#34C759',
      COMPLETED: '#34C759',
      CLOSED: '#8E8E93',
    };
    return colors[status] || '#8E8E93';
  };

  const filteredCases = data?.cases.filter((caseItem) => {
    const matchesSearch =
      caseItem.treatmentType?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      caseItem.referenceNumber?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      caseItem.patient.name?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || caseItem.status === statusFilter;
    return matchesSearch && matchesStatus;
  }) || [];

  const renderCaseItem = ({ item }: { item: any }) => {
    const slaStatus = calculateSLAStatus(item.slaDeadline);
    const patientId = getAnonymizedPatientId(item.id, item.patient.anonymizedId);

    return (
      <TouchableOpacity
        style={styles.caseCard}
        onPress={() => router.push(`/(tabs)/cases/${item.id}`)}
      >
        <View style={styles.caseHeader}>
          <View style={styles.caseTitleContainer}>
            <Ionicons name="medical" size={20} color="#007AFF" />
            <Text style={styles.caseTitle}>{item.treatmentType || 'Medical Case'}</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
            <Text style={styles.statusText}>{item.status}</Text>
          </View>
        </View>
        <Text style={styles.caseRef}>Ref: {item.referenceNumber}</Text>

        {/* SLA Timer */}
        {slaStatus && (
          <View style={[styles.slaTimer, { backgroundColor: `${slaStatus.color}15` }]}>
            <Ionicons name={slaStatus.icon} size={14} color={slaStatus.color} />
            <Text style={[styles.slaText, { color: slaStatus.color }]}>
              {slaStatus.isOverdue ? 'Overdue: ' : 'Due: '}{slaStatus.timeRemaining}
            </Text>
          </View>
        )}

        <View style={styles.patientInfo}>
          <Ionicons name="person-outline" size={14} color="#666" />
          <Text style={styles.patientName}>{patientId}</Text>
          {item.patient.country && (
            <>
              <Text style={styles.separator}>•</Text>
              <Text style={styles.country}>{item.patient.country}</Text>
            </>
          )}
        </View>
        <View style={styles.assignmentInfo}>
          <Text style={styles.assignmentRole}>Role: {item.role}</Text>
          <Text style={styles.assignedDate}>
            Assigned: {new Date(item.assignedAt).toLocaleDateString()}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  if (isLoading && !data) {
    return (
      <ErrorBoundary>
        <View style={styles.container}>
          <View style={styles.searchContainer}>
            <Ionicons name="search" size={20} color="#666" style={styles.searchIcon} />
            <View style={[styles.searchInput, { height: 44 }]} />
          </View>
          <View style={styles.filtersContainer}>
            <View style={styles.filtersList}>
              {[1, 2, 3, 4].map((i) => (
                <View key={i} style={[styles.filterButton, { width: 80, height: 36 }]} />
              ))}
            </View>
          </View>
          <View style={styles.list}>
            <SkeletonList count={5} />
          </View>
        </View>
      </ErrorBoundary>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Ionicons name="alert-circle" size={48} color="#FF3B30" />
        <Text style={styles.errorText}>Error loading cases</Text>
        <TouchableOpacity style={styles.retryButton} onPress={() => refetch()}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const statusOptions = ['all', 'PENDING', 'IN_PROGRESS', 'SUBMITTED', 'COMPLETED', 'CLOSED'];

  return (
    <ErrorBoundary>
      <View style={styles.container}>
        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color="#666" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search cases..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholderTextColor="#999"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={20} color="#999" />
            </TouchableOpacity>
          )}
        </View>

        {/* Status Filters */}
        <View style={styles.filtersContainer}>
          <FlatList
            horizontal
            data={statusOptions}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[
                  styles.filterButton,
                  statusFilter === item && styles.filterButtonActive,
                ]}
                onPress={() => setStatusFilter(item)}
              >
                <Text
                  style={[
                    styles.filterButtonText,
                    statusFilter === item && styles.filterButtonTextActive,
                  ]}
                >
                  {item === 'all' ? 'All' : item.replace('_', ' ')}
                </Text>
              </TouchableOpacity>
            )}
            keyExtractor={(item) => item}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filtersList}
          />
        </View>

        {/* Cases List */}
        <FlatList
          data={filteredCases}
          renderItem={renderCaseItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Ionicons name="folder-outline" size={64} color="#ccc" />
              <Text style={styles.emptyText}>
                {searchQuery || statusFilter !== 'all'
                  ? 'No cases match your filters'
                  : 'No assigned cases yet'}
              </Text>
              {searchQuery || statusFilter !== 'all' ? (
                <TouchableOpacity
                  style={styles.clearButton}
                  onPress={() => {
                    setSearchQuery('');
                    setStatusFilter('all');
                  }}
                >
                  <Text style={styles.clearButtonText}>Clear Filters</Text>
                </TouchableOpacity>
              ) : null}
            </View>
          }
        />
      </View>
    </ErrorBoundary>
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
    padding: 20,
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
  errorText: {
    fontSize: 16,
    color: '#FF3B30',
    marginTop: 12,
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 16,
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: '#007AFF',
    borderRadius: 8,
  },
  retryText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    margin: 12,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#333',
    paddingVertical: 12,
  },
  filtersContainer: {
    backgroundColor: '#fff',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  filtersList: {
    paddingHorizontal: 12,
    gap: 8,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    marginRight: 8,
  },
  filterButtonActive: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  filterButtonText: {
    fontSize: 14,
    color: '#666',
  },
  filterButtonTextActive: {
    color: '#fff',
    fontWeight: '600',
  },
  list: {
    padding: 12,
  },
  caseCard: {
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
  caseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  caseTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 8,
  },
  caseTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    color: '#fff',
    fontWeight: '600',
  },
  caseRef: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  slaTimer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    marginBottom: 8,
    alignSelf: 'flex-start',
  },
  slaText: {
    fontSize: 12,
    fontWeight: '600',
  },
  patientInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  patientName: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  separator: {
    fontSize: 14,
    color: '#999',
  },
  country: {
    fontSize: 14,
    color: '#666',
  },
  assignmentInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  assignmentRole: {
    fontSize: 12,
    color: '#666',
  },
  assignedDate: {
    fontSize: 12,
    color: '#999',
  },
  empty: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 20,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginTop: 16,
    marginBottom: 8,
    textAlign: 'center',
  },
  clearButton: {
    marginTop: 16,
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: '#007AFF',
    borderRadius: 8,
  },
  clearButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
