/**
 * Patient App - Cases Screen
 */

import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl, Alert } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { casesService } from '@services/api/cases';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { theme } from '@theme';
import { exportService } from '@services/exportService';

export default function CasesScreen() {
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['patient-cases'],
    queryFn: () => casesService.getAll(),
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const handleExport = async (format: 'pdf' | 'csv') => {
    try {
      const cases = data?.cases || [];
      if (cases.length === 0) {
        Alert.alert('No Data', 'No cases to export');
        return;
      }

      let fileUri: string;
      if (format === 'pdf') {
        fileUri = await exportService.exportCasesToPDF(cases);
      } else {
        fileUri = await exportService.exportCasesToCSV(cases);
      }

      const filename = `cases-export-${Date.now()}.${format}`;
      await exportService.shareFile(fileUri, filename);
      Alert.alert('Success', `Cases exported successfully as ${format.toUpperCase()}`);
    } catch (error) {
      console.error('Export error:', error);
      Alert.alert('Error', 'Failed to export cases');
    }
  };

  const renderCaseItem = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={styles.caseCard}
      onPress={() => router.push(`/(tabs)/journey/case/${item.id}`)}
    >
      <View style={styles.caseHeader}>
        <Text style={styles.caseTitle}>{item.treatmentType || 'Medical Case'}</Text>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
          <Text style={styles.statusText}>{item.status}</Text>
        </View>
      </View>
      <Text style={styles.caseRef}>Ref: {item.caseReference}</Text>
      {item.destinationCity && (
        <Text style={styles.caseLocation}>
          <Ionicons name="location" size={14} /> {item.destinationCity}
        </Text>
      )}
    </TouchableOpacity>
  );

  if (isLoading) {
    return (
      <View style={styles.center}>
        <Text>Loading cases...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <View style={styles.center}>
          <Ionicons name="alert-circle-outline" size={64} color="#ff3b30" />
          <Text style={styles.error}>Error loading cases</Text>
          <Text style={styles.errorSubtext}>
            {error instanceof Error ? error.message : 'Unable to load cases. Please try again.'}
          </Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={() => refetch()}
          >
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {data?.cases && data.cases.length > 0 && (
        <View style={styles.exportButtons}>
          <TouchableOpacity
            style={styles.exportButton}
            onPress={() => handleExport('pdf')}
          >
            <Ionicons name="document" size={20} color="#007AFF" />
            <Text style={styles.exportButtonText}>Export PDF</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.exportButton}
            onPress={() => handleExport('csv')}
          >
            <Ionicons name="document-text" size={20} color="#34C759" />
            <Text style={styles.exportButtonText}>Export CSV</Text>
          </TouchableOpacity>
        </View>
      )}
      <FlatList
        data={data?.cases || []}
        renderItem={renderCaseItem}
        keyExtractor={(item: any) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="folder-outline" size={64} color="#ccc" />
            <Text style={styles.emptyText}>No cases yet</Text>
            <Text style={styles.emptySubtext}>
              Create a new case to start your medical journey
            </Text>
            <TouchableOpacity
              style={styles.newCaseButton}
              onPress={() => router.push('/(tabs)/journey/case/new')}
            >
              <Ionicons name="add" size={20} color="#fff" style={{ marginRight: 8 }} />
              <Text style={styles.newCaseText}>Create New Case</Text>
            </TouchableOpacity>
          </View>
        }
      />
    </View>
  );
}

function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    NEW: theme.colors.primary,
    REVIEW: '#FF9500',
    QUOTE_SHARED: '#34C759',
    COMPLETED: '#8E8E93',
    CLOSED: '#8E8E93',
  };
  return colors[status] || '#8E8E93';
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
  list: {
    padding: 16,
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
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  caseRef: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  caseLocation: {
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
    marginBottom: 24,
  },
  newCaseButton: {
    backgroundColor: theme.colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  error: {
    color: '#ff3b30',
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
    textAlign: 'center',
  },
  errorSubtext: {
    color: '#666',
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
    paddingHorizontal: 32,
  },
  retryButton: {
    marginTop: 24,
    backgroundColor: theme.colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 8,
    marginBottom: 24,
    textAlign: 'center',
    paddingHorizontal: 32,
  },
  exportButtons: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  exportButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    gap: 8,
  },
  exportButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
});
