/**
 * Patient App - Appointment Details Screen
 */

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { appointmentsService } from '@services/api/appointments';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { socialShareService } from '@services/socialShareService';

export default function AppointmentDetailsScreen() {
  const { appointmentId: id, id: caseId } = useLocalSearchParams<{ appointmentId: string; id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [refreshing, setRefreshing] = useState(false);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['appointment', id],
    queryFn: () => appointmentsService.getById(id!),
    enabled: !!id,
  });

  const cancelMutation = useMutation({
    mutationFn: (reason?: string) => appointmentsService.cancel(id!, reason ? { reason } : undefined),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointment', id] });
      queryClient.invalidateQueries({ queryKey: ['patient-appointments'] });
      Alert.alert('Success', 'Appointment cancelled');
      router.back();
    },
    onError: (error: any) => {
      Alert.alert('Error', error.message || 'Failed to cancel appointment');
    },
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const handleCancel = () => {
    Alert.alert(
      'Cancel Appointment',
      'Are you sure you want to cancel this appointment?',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: () => cancelMutation.mutate(undefined),
        },
      ]
    );
  };

  const handleReschedule = () => {
    router.push(`/(tabs)/appointments/${id}/reschedule`);
  };

  if (isLoading && !data) {
    return (
      <View style={styles.center}>
        <Text>Loading appointment details...</Text>
      </View>
    );
  }

  if (error || !data) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>Error loading appointment</Text>
      </View>
    );
  }

  const appointment = data.appointment;
  const canCancel = appointment.status === 'SCHEDULED' || appointment.status === 'CONFIRMED';
  const canReschedule = appointment.status === 'SCHEDULED' || appointment.status === 'CONFIRMED';
  const canJoinVideo = (appointment.status === 'SCHEDULED' || appointment.status === 'CONFIRMED') &&
    appointment.type?.toLowerCase().includes('video');

  const handleJoinVideoCall = () => {
    router.push(`/(tabs)/journey/case/${caseId}/appointments/${id}/video`);
  };

  const handleShare = async () => {
    if (appointment) {
      await socialShareService.shareAppointment({
        id: appointment.id,
        type: appointment.type || 'Appointment',
        date: appointment.date,
        time: appointment.time,
        doctor: appointment.doctor,
      });
    }
  };

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <View style={styles.header}>
        <Text style={styles.title}>{appointment.type || 'Medical Appointment'}</Text>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(appointment.status) }]}>
          <Text style={styles.statusText}>{appointment.status}</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Date & Time</Text>
        <View style={styles.infoRow}>
          <Ionicons name="calendar" size={20} color="#666" />
          <Text style={styles.infoValue}>
            {new Date(appointment.date).toLocaleDateString()}
          </Text>
        </View>
        <View style={styles.infoRow}>
          <Ionicons name="time" size={20} color="#666" />
          <Text style={styles.infoValue}>{appointment.time}</Text>
        </View>
      </View>

      {appointment.doctor && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Doctor</Text>
          <Text style={styles.doctorName}>Dr. {appointment.doctor.name}</Text>
          {appointment.doctor.specialization && (
            <Text style={styles.doctorSpecialization}>
              {appointment.doctor.specialization}
            </Text>
          )}
        </View>
      )}

      {appointment.hospital && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Hospital</Text>
          <Text style={styles.hospitalName}>{appointment.hospital.name}</Text>
          {appointment.hospital.address && (
            <Text style={styles.hospitalAddress}>{appointment.hospital.address}</Text>
          )}
        </View>
      )}

      {appointment.location && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Location</Text>
          <Text style={styles.locationText}>{appointment.location}</Text>
        </View>
      )}

      {appointment.notes && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Notes</Text>
          <Text style={styles.notesText}>{appointment.notes}</Text>
        </View>
      )}

      <View style={styles.actions}>
        {canJoinVideo && (
          <TouchableOpacity
            style={[styles.actionButton, styles.videoButton]}
            onPress={handleJoinVideoCall}
          >
            <Ionicons name="videocam" size={20} color="#fff" />
            <Text style={styles.actionButtonText}>Join Video Call</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity
          style={[styles.actionButton, styles.shareButton]}
          onPress={handleShare}
        >
          <Ionicons name="share-social" size={20} color="#007AFF" />
          <Text style={[styles.actionButtonText, styles.shareButtonText]}>Share</Text>
        </TouchableOpacity>
        {canReschedule && (
          <TouchableOpacity
            style={[styles.actionButton, styles.rescheduleButton]}
            onPress={handleReschedule}
          >
            <Ionicons name="calendar-outline" size={20} color="#fff" />
            <Text style={styles.actionButtonText}>Reschedule</Text>
          </TouchableOpacity>
        )}
        {canCancel && (
          <TouchableOpacity
            style={[styles.actionButton, styles.cancelButton]}
            onPress={handleCancel}
            disabled={cancelMutation.isPending}
          >
            <Ionicons name="close-circle" size={20} color="#fff" />
            <Text style={styles.actionButtonText}>
              {cancelMutation.isPending ? 'Cancelling...' : 'Cancel'}
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </ScrollView>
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
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    backgroundColor: '#fff',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  section: {
    backgroundColor: '#fff',
    marginTop: 12,
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
    color: '#333',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  infoValue: {
    fontSize: 16,
    color: '#333',
  },
  doctorName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  doctorSpecialization: {
    fontSize: 14,
    color: '#666',
  },
  hospitalName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  hospitalAddress: {
    fontSize: 14,
    color: '#666',
  },
  locationText: {
    fontSize: 14,
    color: '#333',
  },
  notesText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  actions: {
    padding: 20,
    gap: 12,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    gap: 8,
  },
  videoButton: {
    backgroundColor: '#34C759',
  },
  rescheduleButton: {
    backgroundColor: '#007AFF',
  },
  cancelButton: {
    backgroundColor: '#ff3b30',
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  shareButton: {
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#007AFF',
  },
  shareButtonText: {
    color: '#007AFF',
  },
  error: {
    color: '#ff3b30',
    fontSize: 16,
  },
});
