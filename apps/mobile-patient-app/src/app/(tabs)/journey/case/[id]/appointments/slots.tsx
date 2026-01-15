/**
 * Patient App - Available Slots Screen
 */

import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { appointmentsService } from '@services/api/appointments';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';

export default function AvailableSlotsScreen() {
  const router = useRouter();
  const { id: caseId } = useLocalSearchParams<{ id: string }>();
  const [refreshing, setRefreshing] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['available-slots', selectedDate],
    queryFn: () => appointmentsService.getAvailableSlots({ date: selectedDate }),
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const renderSlot = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={styles.slotCard}
      onPress={() => {
        // Navigate to request appointment with pre-filled slot
        router.push({
          pathname: `/(tabs)/journey/case/${caseId}/appointments/new`,
          params: { time: item.time, date: item.date },
        });
      }}
    >
      <View style={styles.slotInfo}>
        <Ionicons name="time" size={20} color="#007AFF" />
        <Text style={styles.slotTime}>{item.time}</Text>
      </View>
      {item.doctorName && (
        <Text style={styles.slotDoctor}>Dr. {item.doctorName}</Text>
      )}
      <Ionicons name="chevron-forward" size={20} color="#999" />
    </TouchableOpacity>
  );

  if (isLoading && !data) {
    return (
      <View style={styles.center}>
        <Text>Loading available slots...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>Error loading slots</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Available Slots</Text>
        <Text style={styles.subtitle}>
          {new Date(selectedDate).toLocaleDateString()}
        </Text>
      </View>

      <FlatList
        data={data?.slots || []}
        renderItem={renderSlot}
        keyExtractor={(item: any, index: number) => `${item.date}-${item.time}-${index}`}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="calendar-outline" size={64} color="#ccc" />
            <Text style={styles.emptyText}>No available slots</Text>
            <Text style={styles.emptySubtext}>
              Try selecting a different date
            </Text>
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
  header: {
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
  },
  list: {
    padding: 16,
  },
  slotCard: {
    flexDirection: 'row',
    alignItems: 'center',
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
  slotInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  slotTime: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  slotDoctor: {
    fontSize: 14,
    color: '#666',
    marginRight: 8,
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
  },
  error: {
    color: '#ff3b30',
    fontSize: 16,
  },
});
