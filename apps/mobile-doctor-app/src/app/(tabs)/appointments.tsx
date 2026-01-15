/**
 * Doctor App - Appointments Screen
 * View and manage appointments
 */

import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { appointmentsService } from '../../services/api/appointments';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import AppointmentCalendar from '../../components/AppointmentCalendar';
import { ErrorBoundary } from '../../components/ErrorBoundary';
import { SkeletonAppointmentCard } from '../../components/SkeletonLoader';

export default function AppointmentsScreen() {
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<'all' | 'upcoming' | 'past'>('all');
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['doctor-appointments', filter],
    queryFn: () => {
      const now = new Date();
      const params: any = {};

      if (filter === 'upcoming') {
        params.startDate = now.toISOString();
      } else if (filter === 'past') {
        params.endDate = now.toISOString();
      }

      return appointmentsService.getAll(params);
    },
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const handleAppointmentPress = (appointment: any) => {
    if (appointment.meetingLink) {
      // Route to pre-call test before joining video call
      router.push(`/(tabs)/consultations/${appointment.id}/pre-call`);
    } else {
      // Show appointment details or navigate to case
      if (appointment.caseId) {
        router.push(`/(tabs)/cases/${appointment.caseId}`);
      }
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'CONFIRMED':
        return '#34C759';
      case 'PENDING':
        return '#FF9500';
      case 'COMPLETED':
        return '#007AFF';
      case 'CANCELLED':
        return '#FF3B30';
      default:
        return '#8E8E93';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const renderAppointment = ({ item }: { item: any }) => {
    const statusColor = getStatusColor(item.status);
    const isUpcoming = new Date(item.date) > new Date();

    return (
      <TouchableOpacity
        style={styles.appointmentCard}
        onPress={() => handleAppointmentPress(item)}
      >
        <View style={styles.appointmentHeader}>
          <View style={styles.appointmentTitleRow}>
            <Ionicons
              name={item.type === 'CONSULTATION' ? 'videocam' : 'calendar'}
              size={24}
              color={statusColor}
            />
            <View style={styles.appointmentTitleContainer}>
              <Text style={styles.appointmentTitle}>{item.title}</Text>
              {item.case?.patient && (
                <Text style={styles.patientName}>
                  Patient: {item.case.patient.name}
                </Text>
              )}
            </View>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: `${statusColor}20` }]}>
            <Text style={[styles.statusText, { color: statusColor }]}>
              {item.status}
            </Text>
          </View>
        </View>

        <View style={styles.appointmentDetails}>
          <View style={styles.detailRow}>
            <Ionicons name="calendar" size={16} color="#666" />
            <Text style={styles.detailText}>{formatDate(item.date)}</Text>
          </View>
          <View style={styles.detailRow}>
            <Ionicons name="time" size={16} color="#666" />
            <Text style={styles.detailText}>{item.duration} minutes</Text>
          </View>
          {item.case && (
            <View style={styles.detailRow}>
              <Ionicons name="folder" size={16} color="#666" />
              <Text style={styles.detailText}>
                Case: {item.case.treatmentType || item.case.referenceNumber}
              </Text>
            </View>
          )}
          {item.meetingLink && (
            <View style={styles.detailRow}>
              <Ionicons name="videocam" size={16} color="#007AFF" />
              <Text style={[styles.detailText, styles.videoLink]}>
                Video call available
              </Text>
            </View>
          )}
        </View>

        {item.description && (
          <Text style={styles.description} numberOfLines={2}>
            {item.description}
          </Text>
        )}

        {isUpcoming && item.meetingLink && (
          <TouchableOpacity
            style={styles.joinButton}
            onPress={() => router.push(`/(tabs)/consultations/${item.id}/pre-call`)}
          >
            <Ionicons name="videocam" size={20} color="#fff" />
            <Text style={styles.joinButtonText}>Join Video Call</Text>
          </TouchableOpacity>
        )}
      </TouchableOpacity>
    );
  };

  const filters = [
    { label: 'All', value: 'all' },
    { label: 'Upcoming', value: 'upcoming' },
    { label: 'Past', value: 'past' },
  ];

  if (isLoading && !data) {
    return (
      <ErrorBoundary>
        <View style={styles.container}>
          <View style={styles.filters}>
            {[1, 2, 3].map((i) => (
              <View key={i} style={[styles.filterButton, { width: 80, height: 36 }]} />
            ))}
          </View>
          <View style={styles.list}>
            {[1, 2, 3, 4].map((i) => (
              <SkeletonAppointmentCard key={i} />
            ))}
          </View>
        </View>
      </ErrorBoundary>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Ionicons name="alert-circle" size={48} color="#FF3B30" />
        <Text style={styles.errorText}>Error loading appointments</Text>
        <TouchableOpacity style={styles.retryButton} onPress={() => refetch()}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const appointments = data?.appointments || [];

  return (
    <ErrorBoundary>
      <View style={styles.container}>
        {/* View Toggle and Filters */}
        <View style={styles.header}>
          <View style={styles.viewToggle}>
            <TouchableOpacity
              style={[
                styles.toggleButton,
                viewMode === 'list' && styles.toggleButtonActive,
              ]}
              onPress={() => setViewMode('list')}
            >
              <Ionicons
                name="list"
                size={20}
                color={viewMode === 'list' ? '#fff' : '#666'}
              />
              <Text
                style={[
                  styles.toggleText,
                  viewMode === 'list' && styles.toggleTextActive,
                ]}
              >
                List
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.toggleButton,
                viewMode === 'calendar' && styles.toggleButtonActive,
              ]}
              onPress={() => setViewMode('calendar')}
            >
              <Ionicons
                name="calendar"
                size={20}
                color={viewMode === 'calendar' ? '#fff' : '#666'}
              />
              <Text
                style={[
                  styles.toggleText,
                  viewMode === 'calendar' && styles.toggleTextActive,
                ]}
              >
                Calendar
              </Text>
            </TouchableOpacity>
          </View>

          {viewMode === 'list' && (
            <View style={styles.filters}>
              {filters.map((f) => (
                <TouchableOpacity
                  key={f.value}
                  style={[
                    styles.filterButton,
                    filter === f.value && styles.filterButtonActive,
                  ]}
                  onPress={() => setFilter(f.value as any)}
                >
                  <Text
                    style={[
                      styles.filterText,
                      filter === f.value && styles.filterTextActive,
                    ]}
                  >
                    {f.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        {/* Appointments List or Calendar */}
        {viewMode === 'list' ? (
          <FlatList
            data={appointments}
            renderItem={renderAppointment}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.list}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
            ListEmptyComponent={
              <View style={styles.empty}>
                <Ionicons name="calendar-outline" size={64} color="#ccc" />
                <Text style={styles.emptyText}>No appointments found</Text>
              </View>
            }
          />
        ) : (
          <AppointmentCalendar
            appointments={appointments}
            onDateSelect={(date) => {
              console.log('Date selected:', date);
            }}
            onAppointmentPress={handleAppointmentPress}
          />
        )}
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
  header: {
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  viewToggle: {
    flexDirection: 'row',
    padding: 16,
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  toggleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
    gap: 6,
  },
  toggleButtonActive: {
    backgroundColor: '#007AFF',
  },
  toggleText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  toggleTextActive: {
    color: '#fff',
  },
  filters: {
    flexDirection: 'row',
    padding: 16,
    gap: 8,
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
  appointmentTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  appointmentTitleContainer: {
    flex: 1,
  },
  appointmentTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  patientName: {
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
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  appointmentDetails: {
    gap: 8,
    marginBottom: 12,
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
  videoLink: {
    color: '#007AFF',
    fontWeight: '500',
  },
  description: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
    lineHeight: 20,
  },
  joinButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#007AFF',
    padding: 12,
    borderRadius: 8,
    marginTop: 12,
    gap: 8,
  },
  joinButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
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
});
