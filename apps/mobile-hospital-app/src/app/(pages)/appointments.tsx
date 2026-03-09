/**
 * Hospital App - Appointments Screen
 */

import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl, Modal, TextInput, Alert, ScrollView, ActivityIndicator } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { appointmentsService } from '../../services/api/appointments';
import { casesService } from '../../services/api/cases';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Button } from '@medical-tourism-project/mobile-shared';
import { colors } from '../../theme';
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
          <Ionicons name="calendar" size={16} color={colors.text.secondary} />
          <Text style={styles.detailText}>
            {new Date(item.date).toLocaleDateString()} at {new Date(item.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </Text>
        </View>
        <View style={styles.detailRow}>
          <Ionicons name="time" size={16} color={colors.text.secondary} />
          <Text style={styles.detailText}>{item.duration} minutes</Text>
        </View>
        {item.type && (
          <View style={styles.detailRow}>
            <Ionicons name="medical" size={16} color={colors.text.secondary} />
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
          <Ionicons name="notifications-outline" size={18} color={colors.primary.DEFAULT} />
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
        <ActivityIndicator size="large" color={colors.primary.DEFAULT} />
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
            <Ionicons name="list" size={20} color={view === 'list' ? colors.text.inverse : colors.text.secondary} />
            <Text style={[styles.viewButtonText, view === 'list' && styles.viewButtonTextActive]}>
              List
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.viewButton, view === 'month' && styles.viewButtonActive]}
            onPress={() => setView('month')}
          >
            <Ionicons name="calendar" size={20} color={view === 'month' ? colors.text.inverse : colors.text.secondary} />
            <Text style={[styles.viewButtonText, view === 'month' && styles.viewButtonTextActive]}>
              Month
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.viewButton, view === 'week' && styles.viewButtonActive]}
            onPress={() => setView('week')}
          >
            <Ionicons name="calendar-outline" size={20} color={view === 'week' ? colors.text.inverse : colors.text.secondary} />
            <Text style={[styles.viewButtonText, view === 'week' && styles.viewButtonTextActive]}>
              Week
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.viewButton, view === 'day' && styles.viewButtonActive]}
            onPress={() => setView('day')}
          >
            <Ionicons name="today" size={20} color={view === 'day' ? colors.text.inverse : colors.text.secondary} />
            <Text style={[styles.viewButtonText, view === 'day' && styles.viewButtonTextActive]}>
              Day
            </Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity
          style={styles.createButton}
          onPress={() => setShowCreateModal(true)}
        >
          <Ionicons name="add" size={24} color={colors.text.inverse} />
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
                <Ionicons name="calendar-outline" size={64} color={colors.gray[300]} />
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
                <Ionicons name="close" size={24} color={colors.text.primary} />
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
                      <Ionicons name="checkmark" size={20} color={colors.primary.DEFAULT} />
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
                      <Ionicons name="checkmark" size={20} color={colors.primary.DEFAULT} />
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
                      <Ionicons name="checkmark" size={20} color={colors.primary.DEFAULT} />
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
                <Ionicons name="close" size={24} color={colors.text.primary} />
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
  const statusColors: Record<string, string> = {
    PENDING: colors.status.warning,
    CONFIRMED: colors.primary.DEFAULT,
    COMPLETED: colors.status.success,
    CANCELLED: colors.status.error,
  };
  return statusColors[status] || colors.gray[400];
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.secondary,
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
    backgroundColor: colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.DEFAULT,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    padding: 12,
    backgroundColor: colors.background.secondary,
    borderRadius: 8,
  },
  statNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.primary.DEFAULT,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: colors.text.secondary,
  },
  filters: {
    flexDirection: 'row',
    padding: 16,
    gap: 8,
    backgroundColor: colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.DEFAULT,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: colors.border.light,
  },
  filterButtonActive: {
    backgroundColor: colors.primary.DEFAULT,
  },
  filterText: {
    fontSize: 14,
    color: colors.text.secondary,
    fontWeight: '500',
  },
  filterTextActive: {
    color: colors.text.inverse,
  },
  list: {
    padding: 16,
  },
  appointmentCard: {
    backgroundColor: colors.background.primary,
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
    color: colors.text.primary,
    marginBottom: 4,
  },
  appointmentPatient: {
    fontSize: 14,
    color: colors.text.secondary,
    marginBottom: 2,
  },
  appointmentCase: {
    fontSize: 14,
    color: colors.text.secondary,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  statusText: {
    color: colors.text.inverse,
    fontSize: 12,
    fontWeight: '600',
  },
  appointmentDetails: {
    gap: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  detailText: {
    fontSize: 14,
    color: colors.text.secondary,
  },
  empty: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 16,
    color: colors.text.tertiary,
    marginTop: 16,
  },
  error: {
    color: colors.status.error,
    marginBottom: 16,
  },
  retryButton: {
    backgroundColor: colors.primary.DEFAULT,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryText: {
    color: colors.text.inverse,
    fontSize: 16,
    fontWeight: '600',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.DEFAULT,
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
    backgroundColor: colors.border.light,
  },
  viewButtonActive: {
    backgroundColor: colors.primary.DEFAULT,
  },
  viewButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.text.secondary,
  },
  viewButtonTextActive: {
    color: colors.text.inverse,
  },
  createButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primary.DEFAULT,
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
    backgroundColor: colors.status.info + '20',
    borderRadius: 8,
  },
  videoCallText: {
    fontSize: 14,
    color: colors.primary.DEFAULT,
    fontWeight: '600',
  },
  appointmentActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    padding: 8,
    backgroundColor: colors.background.secondary,
    borderRadius: 8,
    flex: 1,
    justifyContent: 'center',
  },
  actionButtonText: {
    fontSize: 12,
    color: colors.primary.DEFAULT,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: colors.background.primary,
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
    borderBottomColor: colors.border.DEFAULT,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text.primary,
  },
  modalBody: {
    padding: 20,
  },
  modalLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text.primary,
    marginTop: 12,
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    color: colors.text.primary,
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
    backgroundColor: colors.background.secondary,
    borderRadius: 8,
    marginBottom: 8,
  },
  selectOptionActive: {
    backgroundColor: colors.status.info + '20',
    borderWidth: 2,
    borderColor: colors.primary.DEFAULT,
  },
  selectOptionText: {
    fontSize: 14,
    color: colors.text.primary,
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
    backgroundColor: colors.border.light,
  },
  reminderOptionActive: {
    backgroundColor: colors.primary.DEFAULT,
  },
  reminderOptionText: {
    fontSize: 14,
    color: colors.text.secondary,
    fontWeight: '600',
  },
  reminderOptionTextActive: {
    color: colors.text.inverse,
  },
  infoText: {
    fontSize: 14,
    color: colors.text.secondary,
    marginBottom: 4,
  },
});
