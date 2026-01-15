/**
 * Patient App - Travel Requests Screen
 */

import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl, Alert } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { travelService } from '@services/api/travel';
import { casesService } from '@services/api/cases';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';

export default function TravelRequestsScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [refreshing, setRefreshing] = useState(false);

  const { data: casesData } = useQuery({
    queryKey: ['patient-cases'],
    queryFn: () => casesService.getAll(),
  });

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['travel-requests'],
    queryFn: () => travelService.getRequests(),
  });

  const createRequestMutation = useMutation({
    mutationFn: (data: { caseId: string; type: string; details?: any }) =>
      travelService.createRequest(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['travel-requests'] });
      Alert.alert('Success', 'Travel request submitted successfully');
    },
    onError: (error: any) => {
      Alert.alert('Error', error.message || 'Failed to submit request');
    },
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const handleCreateRequest = (caseId: string) => {
    Alert.alert(
      'Request Travel Coordination',
      'Select request type',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Visa Assistance',
          onPress: () =>
            createRequestMutation.mutate({ caseId, type: 'VISA_ASSISTANCE' }),
        },
        {
          text: 'Flight Booking',
          onPress: () =>
            createRequestMutation.mutate({ caseId, type: 'FLIGHT_BOOKING' }),
        },
        {
          text: 'Hotel Booking',
          onPress: () =>
            createRequestMutation.mutate({ caseId, type: 'HOTEL_BOOKING' }),
        },
        {
          text: 'Airport Pickup',
          onPress: () =>
            createRequestMutation.mutate({ caseId, type: 'AIRPORT_PICKUP' }),
        },
      ]
    );
  };

  const renderRequest = ({ item }: { item: any }) => (
    <View style={styles.requestCard}>
      <View style={styles.requestHeader}>
        <View style={styles.requestInfo}>
          <Text style={styles.requestType}>{item.type.replace('_', ' ')}</Text>
          <Text style={styles.requestDate}>
            {new Date(item.requestedDate).toLocaleDateString()}
          </Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
          <Text style={styles.statusText}>{item.status}</Text>
        </View>
      </View>
    </View>
  );

  if (isLoading && !data) {
    return (
      <View style={styles.center}>
        <Text>Loading requests...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>Error loading requests</Text>
      </View>
    );
  }

  const activeCases = casesData?.cases.filter(
    (c: any) => !['COMPLETED', 'CLOSED'].includes(c.status)
  ) || [];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Travel Requests</Text>
        {activeCases.length > 0 && (
          <TouchableOpacity
            style={styles.newButton}
            onPress={() => {
              if (activeCases.length === 1) {
                handleCreateRequest(activeCases[0].id);
              } else {
                // Show case selection
                Alert.alert(
                  'Select Case',
                  'Choose a case for travel coordination',
                  activeCases.map((c: any) => ({
                    text: c.treatmentType || c.caseReference,
                    onPress: () => handleCreateRequest(c.id),
                  }))
                );
              }
            }}
          >
            <Ionicons name="add" size={20} color="#fff" />
            <Text style={styles.newButtonText}>New Request</Text>
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={data?.requests || []}
        renderItem={renderRequest}
        keyExtractor={(item: any) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="airplane-outline" size={64} color="#ccc" />
            <Text style={styles.emptyText}>No travel requests yet</Text>
            <Text style={styles.emptySubtext}>
              Create a request to get travel coordination assistance
            </Text>
          </View>
        }
      />
    </View>
  );
}

function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    PENDING: '#FF9500',
    APPROVED: '#34C759',
    REJECTED: '#ff3b30',
    COMPLETED: '#8E8E93',
  };
  return colors[status.toUpperCase()] || '#8E8E93';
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  newButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#007AFF',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 6,
  },
  newButtonText: {
    color: '#fff',
    fontWeight: '600',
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
    alignItems: 'flex-start',
  },
  requestInfo: {
    flex: 1,
  },
  requestType: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
    textTransform: 'capitalize',
  },
  requestDate: {
    fontSize: 12,
    color: '#666',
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
  empty: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#666',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 8,
    textAlign: 'center',
  },
  error: {
    color: '#ff3b30',
    fontSize: 16,
  },
});
