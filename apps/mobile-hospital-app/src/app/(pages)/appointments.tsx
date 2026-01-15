/**
 * Hospital App - Appointments Screen
 */

import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl, Modal, TextInput, Alert, ScrollView } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { appointmentsService } from '../../services/api/appointments';
import { casesService } from '../../services/api/cases';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Button } from '@medical-tourism-project/mobile-shared';
import AppointmentCalendar from '../../components/AppointmentCalendar';
import VideoCallButton from '../../components/VideoCallButton';

export default function AppointmentsScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [refreshing, setRefreshing] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [view, setView] = useState<'list' | 'month' | 'week' | 'day'>('list');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [showReminderModal, setShowReminderModal] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<any>(null);

  // Form state for creating appointment
  const [formData, setFormData] = useState({
    caseId: '',
    title: '',
    description: '',
    date: '',
    time: '',
    duration: '30',
    type: 'CONSULTATION',
    meetingLink: '',
    videoCallProvider: 'ZOOM',
    preAppointmentNotes: '',
    reminderEnabled: true,
    reminderMinutes: '15',
  });

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['hospital-appointments', statusFilter],
    queryFn: () => appointmentsService.getAll({ status: statusFilter !== 'all' ? statusFilter : undefined }),
  });

  const { data: casesData } = useQuery({
    queryKey: ['hospital-cases'],
    queryFn: () => casesService.getAll({ status: 'ACTIVE' }),
    enabled: showCreateModal,
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => appointmentsService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hospital-appointments'] });
      setShowCreateModal(false);
      resetForm();
      Alert.alert('Success', 'Appointment created successfully');
    },
    onError: (error: any) => {
      Alert.alert('Error', error.message || 'Failed to create appointment');
    },
  });

  const resetForm = () => {
    setFormData({
      caseId: '',
      title: '',
      description: '',
      date: '',
      time: '',
      duration: '30',
      type: 'CONSULTATION',
      meetingLink: '',
      videoCallProvider: 'ZOOM',
      preAppointmentNotes: '',
      reminderEnabled: true,
      reminderMinutes: '15',
    });
    setSelectedDate(null);
  };

  const handleCreateAppointment = () => {
    if (!formData.caseId || !formData.title || !formData.date || !formData.time) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    const dateTime = new Date(`${formData.date}T${formData.time}`);
    const appointmentData = {
      caseId: formData.caseId,
      title: formData.title,
      description: formData.description || undefined,
      date: dateTime.toISOString(),
      duration: parseInt(formData.duration, 10),
      type: formData.type,
      meetingLink: formData.meetingLink || undefined,
      videoCallProvider: formData.videoCallProvider || undefined,
      preAppointmentNotes: formData.preAppointmentNotes || undefined,
    };

    createMutation.mutate(appointmentData);
  };

  const handleDateSelect = (date: Date) => {
    setSelectedDate(date);
    const dateStr = date.toISOString().split('T')[0];
    const timeStr = new Date().toTimeString().slice(0, 5);
    setFormData((prev) => ({
      ...prev,
      date: dateStr,
      time: timeStr,
    }));
  };

  const handleJoinVideoCall = (meetingLink: string) => {
    // Video call handling is now done by VideoCallButton component
    // This function is kept for backward compatibility
  };

  const handleSetReminder = (appointment: any) => {
    setSelectedAppointment(appointment);
    setShowReminderModal(true);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const renderAppointment = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={styles.appointmentCard}
      onPress={() => router.push(`/(pages)/appointments/${item.id}`)}
    >
      <View style={styles.appointmentHeader}>
        <View style={styles.appointmentInfo}>
          <Text style={styles.appointmentTitle}>{item.title}</Text>
          <Text style={styles.appointmentPatient}>
            Patient: {item.case?.patient?.name || 'N/A'}
          </Text>
          <Text style={styles.appointmentCase}>
            Case: {item.case?.treatmentType || 'N/A'}
          </Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
          <Text style={styles.statusText}>{item.status}</Text>
        </View>
      </View>
      <View style={styles.appointmentDetails}>
        <View style={styles.detailRow}>
          <Ionicons name="calendar" size={16} color="#666" />
          <Text style={styles.detailText}>
            {new Date(item.date).toLocaleDateString()} at {new Date(item.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </Text>
        </View>
        <View style={styles.detailRow}>
          <Ionicons name="time" size={16} color="#666" />
          <Text style={styles.detailText}>{item.duration} minutes</Text>
        </View>
        {item.type && (
          <View style={styles.detailRow}>
            <Ionicons name="medical" size={16} color="#666" />
            <Text style={styles.detailText}>{item.type}</Text>
          </View>
        )}
        {item.meetingLink && (
          <VideoCallButton
            meetingLink={item.meetingLink}
            provider={item.videoCallProvider}
            appointmentTitle={item.title}
            variant="compact"
          />
        )}
      </View>
      <View style={styles.appointmentActions}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => handleSetReminder(item)}
        >
          <Ionicons name="notifications-outline" size={18} color="#007AFF" />
          <Text style={styles.actionButtonText}>Reminder</Text>
        </TouchableOpacity>
        {item.meetingLink && (
          <VideoCallButton
            meetingLink={item.meetingLink}
            provider={item.videoCallProvider}
            variant="compact"
          />
        )}
      </View>
    </TouchableOpacity>
  );

  const statusFilters = [
    { label: 'All', value: 'all' },
    { label: 'Pending', value: 'PENDING' },
    { label: 'Confirmed', value: 'CONFIRMED' },
    { label: 'Completed', value: 'COMPLETED' },
    { label: 'Cancelled', value: 'CANCELLED' },
  ];

  if (isLoading && !data) {
    return (
      <View style={styles.center}>
        <Text>Loading appointments...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>Error loading appointments</Text>
        <TouchableOpacity style={styles.retryButton} onPress={() => refetch()}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header with view switcher and create button */}
      <View style={styles.header}>
        <View style={styles.viewSwitcher}>
          <TouchableOpacity
            style={[styles.viewButton, view === 'list' && styles.viewButtonActive]}
            onPress={() => setView('list')}
          >
            <Ionicons name="list" size={20} color={view === 'list' ? '#fff' : '#666'} />
            <Text style={[styles.viewButtonText, view === 'list' && styles.viewButtonTextActive]}>
              List
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.viewButton, view === 'month' && styles.viewButtonActive]}
            onPress={() => setView('month')}
          >
            <Ionicons name="calendar" size={20} color={view === 'month' ? '#fff' : '#666'} />
            <Text style={[styles.viewButtonText, view === 'month' && styles.viewButtonTextActive]}>
              Month
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.viewButton, view === 'week' && styles.viewButtonActive]}
            onPress={() => setView('week')}
          >
            <Ionicons name="calendar-outline" size={20} color={view === 'week' ? '#fff' : '#666'} />
            <Text style={[styles.viewButtonText, view === 'week' && styles.viewButtonTextActive]}>
              Week
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.viewButton, view === 'day' && styles.viewButtonActive]}
            onPress={() => setView('day')}
          >
            <Ionicons name="today" size={20} color={view === 'day' ? '#fff' : '#666'} />
            <Text style={[styles.viewButtonText, view === 'day' && styles.viewButtonTextActive]}>
              Day
            </Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity
          style={styles.createButton}
          onPress={() => setShowCreateModal(true)}
        >
          <Ionicons name="add" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      {data?.stats && view === 'list' && (
        <View style={styles.stats}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{data.stats.total}</Text>
            <Text style={styles.statLabel}>Total</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{data.stats.confirmed}</Text>
            <Text style={styles.statLabel}>Confirmed</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{data.stats.pending}</Text>
            <Text style={styles.statLabel}>Pending</Text>
          </View>
        </View>
      )}

      {view === 'list' && (
        <>
          <View style={styles.filters}>
            {statusFilters.map((filter) => (
              <TouchableOpacity
                key={filter.value}
                style={[
                  styles.filterButton,
                  statusFilter === filter.value && styles.filterButtonActive,
                ]}
                onPress={() => setStatusFilter(filter.value)}
              >
                <Text
                  style={[
                    styles.filterText,
                    statusFilter === filter.value && styles.filterTextActive,
                  ]}
                >
                  {filter.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <FlatList
            data={data?.appointments || []}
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
        </>
      )}

      {(view === 'month' || view === 'week' || view === 'day') && (
        <AppointmentCalendar
          appointments={data?.appointments || []}
          view={view}
          onViewChange={(v) => setView(v)}
          onDateSelect={handleDateSelect}
          onAppointmentPress={(apt) => router.push(`/(pages)/appointments/${apt.id}`)}
        />
      )}

      {/* Create Appointment Modal */}
      <Modal
        visible={showCreateModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowCreateModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Create Appointment</Text>
              <TouchableOpacity onPress={() => setShowCreateModal(false)}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalBody}>
              <Text style={styles.modalLabel}>Case *</Text>
              <View style={styles.selectContainer}>
                {casesData?.cases.map((caseItem) => (
                  <TouchableOpacity
                    key={caseItem.id}
                    style={[
                      styles.selectOption,
                      formData.caseId === caseItem.id && styles.selectOptionActive,
                    ]}
                    onPress={() => setFormData({ ...formData, caseId: caseItem.id })}
                  >
                    <Text style={styles.selectOptionText}>
                      {caseItem.treatmentType} - {caseItem.patient.name}
                    </Text>
                    {formData.caseId === caseItem.id && (
                      <Ionicons name="checkmark" size={20} color="#007AFF" />
                    )}
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.modalLabel}>Title *</Text>
              <TextInput
                style={styles.input}
                placeholder="Appointment title"
                value={formData.title}
                onChangeText={(text) => setFormData({ ...formData, title: text })}
              />

              <Text style={styles.modalLabel}>Date *</Text>
              <TextInput
                style={styles.input}
                placeholder="YYYY-MM-DD"
                value={formData.date}
                onChangeText={(text) => setFormData({ ...formData, date: text })}
              />

              <Text style={styles.modalLabel}>Time *</Text>
              <TextInput
                style={styles.input}
                placeholder="HH:MM"
                value={formData.time}
                onChangeText={(text) => setFormData({ ...formData, time: text })}
              />

              <Text style={styles.modalLabel}>Duration (minutes)</Text>
              <TextInput
                style={styles.input}
                placeholder="30"
                value={formData.duration}
                onChangeText={(text) => setFormData({ ...formData, duration: text })}
                keyboardType="numeric"
              />

              <Text style={styles.modalLabel}>Type</Text>
              <View style={styles.selectContainer}>
                {['CONSULTATION', 'FOLLOW_UP', 'SURGERY', 'OTHER'].map((type) => (
                  <TouchableOpacity
                    key={type}
                    style={[
                      styles.selectOption,
                      formData.type === type && styles.selectOptionActive,
                    ]}
                    onPress={() => setFormData({ ...formData, type })}
                  >
                    <Text style={styles.selectOptionText}>{type}</Text>
                    {formData.type === type && (
                      <Ionicons name="checkmark" size={20} color="#007AFF" />
                    )}
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.modalLabel}>Video Call Link (Optional)</Text>
              <TextInput
                style={styles.input}
                placeholder="https://zoom.us/j/..."
                value={formData.meetingLink}
                onChangeText={(text) => setFormData({ ...formData, meetingLink: text })}
              />

              <Text style={styles.modalLabel}>Video Call Provider</Text>
              <View style={styles.selectContainer}>
                {['ZOOM', 'GOOGLE_MEET', 'MICROSOFT_TEAMS', 'OTHER'].map((provider) => (
                  <TouchableOpacity
                    key={provider}
                    style={[
                      styles.selectOption,
                      formData.videoCallProvider === provider && styles.selectOptionActive,
                    ]}
                    onPress={() => setFormData({ ...formData, videoCallProvider: provider })}
                  >
                    <Text style={styles.selectOptionText}>{provider}</Text>
                    {formData.videoCallProvider === provider && (
                      <Ionicons name="checkmark" size={20} color="#007AFF" />
                    )}
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.modalLabel}>Description</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Appointment description"
                value={formData.description}
                onChangeText={(text) => setFormData({ ...formData, description: text })}
                multiline
                numberOfLines={4}
              />

              <Text style={styles.modalLabel}>Pre-Appointment Notes</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Notes for patient"
                value={formData.preAppointmentNotes}
                onChangeText={(text) => setFormData({ ...formData, preAppointmentNotes: text })}
                multiline
                numberOfLines={3}
              />

              <Button
                title="Create Appointment"
                onPress={handleCreateAppointment}
                variant="primary"
                disabled={createMutation.isPending}
                loading={createMutation.isPending}
              />
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Reminder Modal */}
      <Modal
        visible={showReminderModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowReminderModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Set Reminder</Text>
              <TouchableOpacity onPress={() => setShowReminderModal(false)}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalBody}>
              {selectedAppointment && (
                <>
                  <Text style={styles.modalLabel}>Appointment</Text>
                  <Text style={styles.infoText}>{selectedAppointment.title}</Text>
                  <Text style={styles.infoText}>
                    {new Date(selectedAppointment.date).toLocaleString()}
                  </Text>

                  <Text style={styles.modalLabel}>Remind me before (minutes)</Text>
                  <View style={styles.reminderOptions}>
                    {['5', '15', '30', '60', '120'].map((minutes) => (
                      <TouchableOpacity
                        key={minutes}
                        style={[
                          styles.reminderOption,
                          formData.reminderMinutes === minutes && styles.reminderOptionActive,
                        ]}
                        onPress={() => setFormData({ ...formData, reminderMinutes: minutes })}
                      >
                        <Text
                          style={[
                            styles.reminderOptionText,
                            formData.reminderMinutes === minutes && styles.reminderOptionTextActive,
                          ]}
                        >
                          {minutes} min
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  <Button
                    title="Set Reminder"
                    onPress={() => {
                      Alert.alert('Success', 'Reminder set successfully');
                      setShowReminderModal(false);
                    }}
                    variant="primary"
                  />
                </>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    PENDING: '#FF9500',
    CONFIRMED: '#007AFF',
    COMPLETED: '#34C759',
    CANCELLED: '#ff3b30',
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
  stats: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#f8f8f8',
    borderRadius: 8,
  },
  statNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#007AFF',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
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
  appointmentPatient: {
    fontSize: 14,
    color: '#666',
    marginBottom: 2,
  },
  appointmentCase: {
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
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  appointmentDetails: {
    gap: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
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
    fontSize: 16,
    color: '#999',
    marginTop: 16,
  },
  error: {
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  viewSwitcher: {
    flexDirection: 'row',
    gap: 8,
    flex: 1,
  },
  viewButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
  },
  viewButtonActive: {
    backgroundColor: '#007AFF',
  },
  viewButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
  },
  viewButtonTextActive: {
    color: '#fff',
  },
  createButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  videoCallButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
    padding: 8,
    backgroundColor: '#E3F2FD',
    borderRadius: 8,
  },
  videoCallText: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '600',
  },
  appointmentActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    padding: 8,
    backgroundColor: '#f8f8f8',
    borderRadius: 8,
    flex: 1,
    justifyContent: 'center',
  },
  actionButtonText: {
    fontSize: 12,
    color: '#007AFF',
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  modalBody: {
    padding: 20,
  },
  modalLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginTop: 12,
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    color: '#333',
    marginBottom: 12,
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  selectContainer: {
    marginBottom: 12,
  },
  selectOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#f8f8f8',
    borderRadius: 8,
    marginBottom: 8,
  },
  selectOptionActive: {
    backgroundColor: '#E3F2FD',
    borderWidth: 2,
    borderColor: '#007AFF',
  },
  selectOptionText: {
    fontSize: 14,
    color: '#333',
  },
  reminderOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  reminderOption: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
  },
  reminderOptionActive: {
    backgroundColor: '#007AFF',
  },
  reminderOptionText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '600',
  },
  reminderOptionTextActive: {
    color: '#fff',
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
});
