/**
 * Patient App - Appointments List Screen
 */

import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { appointmentsService } from '@services/api/appointments';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import AppointmentCalendar from '@components/appointments/AppointmentCalendar';

export default function AppointmentsScreen() {
  const router = useRouter();
  const { id: caseId } = useLocalSearchParams<{ id: string }>();
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<'upcoming' | 'past' | 'all'>('upcoming');
  const [view, setView] = useState<'list' | 'month' | 'week' | 'day'>('list');

  const { data, isLoading, error } = useQuery({
    queryKey: ['patient-appointments', filter],
    queryFn: () => appointmentsService.getAll({ filter }),
  });

  const onRefresh = async () => {
    setRefreshing(true);
    // Refetch will happen automatically
    setRefreshing(false);
  };

  const renderAppointment = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={styles.appointmentCard}
      onPress={() => router.push(`/(tabs)/journey/case/${caseId}/appointments/${item.id}`)}
    >
      <View style={styles.appointmentHeader}>
        <View style={styles.appointmentInfo}>
          <Text style={styles.appointmentTitle}>
            {item.type || 'Medical Appointment'}
          </Text>
          {item.doctor && (
            <Text style={styles.doctorName}>Dr. {item.doctor.name}</Text>
          )}
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
          <Text style={styles.statusText}>{item.status}</Text>
        </View>
      </View>
      <View style={styles.appointmentDetails}>
        <View style={styles.detailRow}>
          <Ionicons name="calendar" size={16} color="#666" />
          <Text style={styles.detailText}>
            {new Date(item.date).toLocaleDateString()}
          </Text>
        </View>
        <View style={styles.detailRow}>
          <Ionicons name="time" size={16} color="#666" />
          <Text style={styles.detailText}>{item.time}</Text>
        </View>
        {item.location && (
          <View style={styles.detailRow}>
            <Ionicons name="location" size={16} color="#666" />
            <Text style={styles.detailText}>{item.location}</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Appointments</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.viewToggleButton}
            onPress={() => setView(view === 'list' ? 'month' : 'list')}
          >
            <Ionicons name={view === 'list' ? 'calendar' : 'list'} size={20} color="#007AFF" />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.newButton}
            onPress={() => router.push(`/(tabs)/journey/case/${caseId}/appointments/new`)}
          >
            <Ionicons name="add" size={20} color="#fff" />
            <Text style={styles.newButtonText}>New</Text>
          </TouchableOpacity>
        </View>
      </View>

      {view === 'list' && (
        <>
          <View style={styles.filters}>
            {(['upcoming', 'past', 'all'] as const).map((f) => (
              <TouchableOpacity
                key={f}
                style={[styles.filterButton, filter === f && styles.filterButtonActive]}
                onPress={() => setFilter(f)}
              >
                <Text
                  style={[styles.filterText, filter === f && styles.filterTextActive]}
                >
                  {f.charAt(0).toUpperCase() + f.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <FlatList
            data={data?.appointments || []}
            renderItem={renderAppointment}
            keyExtractor={(item: any) => item.id}
            contentContainerStyle={styles.list}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
            ListEmptyComponent={
              <View style={styles.empty}>
                <Ionicons name="calendar-outline" size={64} color="#ccc" />
                <Text style={styles.emptyText}>No appointments</Text>
                <Text style={styles.emptySubtext}>
                  {filter === 'upcoming'
                    ? 'You have no upcoming appointments'
                    : 'No appointments found'}
                </Text>
              </View>
            }
          />
        </>
      )}

      {(view === 'month' || view === 'week' || view === 'day') && (
        <AppointmentCalendar
          appointments={data?.appointments || []}
          view={view}
          onViewChange={(v) => setView(v)}
          onDateSelect={(date) => {
            // Optionally filter appointments by selected date
          }}
          onAppointmentPress={(apt) => router.push(`/(tabs)/journey/case/${caseId}/appointments/${apt.id}`)}
        />
      )}
    </View>
  );
}

function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    SCHEDULED: '#007AFF',
    CONFIRMED: '#34C759',
    CANCELLED: '#ff3b30',
    COMPLETED: '#8E8E93',
  };
  return colors[status.toUpperCase()] || '#8E8E93';
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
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
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  viewToggleButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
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
  filters: {
    flexDirection: 'row',
    padding: 16,
    gap: 8,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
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
  appointmentCard: {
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
  appointmentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  appointmentInfo: {
    flex: 1,
  },
  appointmentTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  doctorName: {
    fontSize: 14,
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
  appointmentDetails: {
    gap: 8,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  detailText: {
    fontSize: 14,
    color: '#666',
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
});
