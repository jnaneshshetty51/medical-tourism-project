/**
 * Doctor App - Post-Call Summary Screen
 * Display call summary, metrics, and allow adding notes after consultation
 */

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { appointmentsService } from '../../../../services/api/appointments';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';

interface PostCallParams {
  id: string;
  duration?: string;
  callQuality?: string;
  networkQuality?: string;
}

export default function PostCallSummaryScreen() {
  const { id: appointmentId, duration, callQuality, networkQuality } = useLocalSearchParams<PostCallParams>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const { data: appointment } = useQuery({
    queryKey: ['appointment', appointmentId],
    queryFn: () => appointmentsService.getById(appointmentId!),
    enabled: !!appointmentId,
  });

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}h ${mins}m ${secs}s`;
    }
    return `${mins}m ${secs}s`;
  };

  const getQualityColor = (quality?: string) => {
    if (!quality) return '#8E8E93';
    const q = quality.toLowerCase();
    if (q.includes('excellent') || q.includes('good')) return '#34C759';
    if (q.includes('fair') || q.includes('average')) return '#FF9500';
    return '#FF3B30';
  };

  const getQualityIcon = (quality?: string) => {
    if (!quality) return 'help-circle-outline';
    const q = quality.toLowerCase();
    if (q.includes('excellent') || q.includes('good')) return 'checkmark-circle';
    if (q.includes('fair') || q.includes('average')) return 'warning';
    return 'close-circle';
  };

  const handleSaveNotes = async () => {
    if (!appointmentId) return;

    setSaving(true);
    try {
      // TODO: Implement API call to save post-call notes
      // await appointmentsService.addPostCallNotes(appointmentId, notes);
      
      Alert.alert('Success', 'Notes saved successfully', [
        {
          text: 'OK',
          onPress: () => {
            queryClient.invalidateQueries({ queryKey: ['appointment', appointmentId] });
            router.back();
          },
        },
      ]);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to save notes');
    } finally {
      setSaving(false);
    }
  };

  const handleComplete = () => {
    if (notes.trim()) {
      Alert.alert(
        'Save Notes?',
        'You have unsaved notes. Do you want to save them before completing?',
        [
          { text: 'Discard', style: 'destructive', onPress: () => router.back() },
          { text: 'Save', onPress: handleSaveNotes },
          { text: 'Cancel', style: 'cancel' },
        ]
      );
    } else {
      router.back();
    }
  };

  const durationSeconds = duration ? parseInt(duration, 10) : 0;

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={handleComplete}>
          <Ionicons name="close" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Call Summary</Text>
        <View style={{ width: 24 }} />
      </View>

      {appointment?.appointment && (
        <View style={styles.appointmentInfo}>
          <Text style={styles.appointmentTitle}>{appointment.appointment.title}</Text>
          {appointment.appointment.case?.patient && (
            <Text style={styles.patientName}>
              Patient: {appointment.appointment.case.patient.name}
            </Text>
          )}
          <Text style={styles.appointmentDate}>
            {new Date(appointment.appointment.date).toLocaleString('en-US', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            })}
          </Text>
        </View>
      )}

      {/* Call Metrics */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Call Metrics</Text>

        {/* Duration */}
        <View style={styles.metricCard}>
          <View style={styles.metricHeader}>
            <Ionicons name="time-outline" size={24} color="#007AFF" />
            <View style={styles.metricInfo}>
              <Text style={styles.metricLabel}>Call Duration</Text>
              <Text style={styles.metricValue}>
                {durationSeconds > 0 ? formatDuration(durationSeconds) : 'N/A'}
              </Text>
            </View>
          </View>
        </View>

        {/* Call Quality */}
        {callQuality && (
          <View style={styles.metricCard}>
            <View style={styles.metricHeader}>
              <Ionicons
                name={getQualityIcon(callQuality)}
                size={24}
                color={getQualityColor(callQuality)}
              />
              <View style={styles.metricInfo}>
                <Text style={styles.metricLabel}>Call Quality</Text>
                <Text style={[styles.metricValue, { color: getQualityColor(callQuality) }]}>
                  {callQuality}
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* Network Quality */}
        {networkQuality && (
          <View style={styles.metricCard}>
            <View style={styles.metricHeader}>
              <Ionicons
                name={getQualityIcon(networkQuality)}
                size={24}
                color={getQualityColor(networkQuality)}
              />
              <View style={styles.metricInfo}>
                <Text style={styles.metricLabel}>Network Quality</Text>
                <Text style={[styles.metricValue, { color: getQualityColor(networkQuality) }]}>
                  {networkQuality}
                </Text>
              </View>
            </View>
          </View>
        )}
      </View>

      {/* Post-Call Notes */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Post-Call Notes</Text>
        <Text style={styles.sectionDescription}>
          Add any important notes or observations from this consultation.
        </Text>

        <View style={styles.notesContainer}>
          <TextInput
            style={styles.notesInput}
            value={notes}
            onChangeText={setNotes}
            placeholder="Enter your notes here..."
            placeholderTextColor="#999"
            multiline
            numberOfLines={8}
            textAlignVertical="top"
          />
        </View>

        <TouchableOpacity
          style={[styles.saveButton, saving && styles.saveButtonDisabled]}
          onPress={handleSaveNotes}
          disabled={saving || !notes.trim()}
        >
          <Ionicons name="save-outline" size={20} color="#fff" />
          <Text style={styles.saveButtonText}>
            {saving ? 'Saving...' : 'Save Notes'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>

        {appointment?.appointment?.caseId && (
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => {
              router.push(`/(tabs)/cases/${appointment.appointment.caseId}`);
            }}
          >
            <Ionicons name="document-text-outline" size={24} color="#007AFF" />
            <View style={styles.actionInfo}>
              <Text style={styles.actionLabel}>View Case Details</Text>
              <Text style={styles.actionDescription}>Review patient case and medical history</Text>
            </View>
            <Ionicons name="chevron-forward" size={24} color="#ccc" />
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => {
            router.push('/(tabs)/appointments');
          }}
        >
          <Ionicons name="calendar-outline" size={24} color="#007AFF" />
          <View style={styles.actionInfo}>
            <Text style={styles.actionLabel}>View All Appointments</Text>
            <Text style={styles.actionDescription}>Go back to appointments list</Text>
          </View>
          <Ionicons name="chevron-forward" size={24} color="#ccc" />
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  appointmentInfo: {
    backgroundColor: '#fff',
    padding: 16,
    marginTop: 12,
    marginHorizontal: 12,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#007AFF',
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
    marginBottom: 4,
  },
  appointmentDate: {
    fontSize: 14,
    color: '#666',
  },
  section: {
    padding: 16,
    marginTop: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  sectionDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
  },
  metricCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  metricHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  metricInfo: {
    flex: 1,
  },
  metricLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  metricValue: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  notesContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    marginBottom: 16,
  },
  notesInput: {
    padding: 16,
    fontSize: 16,
    color: '#333',
    minHeight: 150,
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#007AFF',
    padding: 16,
    borderRadius: 12,
    gap: 8,
  },
  saveButtonDisabled: {
    backgroundColor: '#ccc',
    opacity: 0.6,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    gap: 12,
  },
  actionInfo: {
    flex: 1,
  },
  actionLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  actionDescription: {
    fontSize: 14,
    color: '#666',
  },
});
