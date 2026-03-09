/**
 * Hospital App - Appointment Details Screen
 */

import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl, Alert, Modal, TextInput, Linking, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { appointmentsService } from '../../../services/api/appointments';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '@medical-tourism-project/mobile-shared';
import { useState, useEffect } from 'react';
import { colors, spacing, typography, shadows } from '../../../theme';
import VideoCallButton from '../../../components/VideoCallButton';

export default function AppointmentDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [refreshing, setRefreshing] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showRescheduleModal, setShowRescheduleModal] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [showNotesModal, setShowNotesModal] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  
  // Edit form state
  const [editForm, setEditForm] = useState({
    title: '',
    description: '',
    duration: '',
    type: '',
    meetingLink: '',
  });

  // Reschedule form state
  const [rescheduleForm, setRescheduleForm] = useState({
    date: '',
    time: '',
    reason: '',
  });

  // Notes form state
  const [notesForm, setNotesForm] = useState({
    preAppointmentNotes: '',
    postAppointmentNotes: '',
  });

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['hospital-appointment', id],
    queryFn: () => appointmentsService.getById(id!),
  });

  // Initialize forms when data loads
  useEffect(() => {
    if (data?.appointment) {
      const apt = data.appointment;
      setEditForm({
        title: apt.title,
        description: apt.description || '',
        duration: apt.duration.toString(),
        type: apt.type || '',
        meetingLink: apt.meetingLink || '',
      });
      const date = new Date(apt.date);
      setRescheduleForm({
        date: date.toISOString().split('T')[0],
        time: date.toTimeString().slice(0, 5),
        reason: '',
      });
      setNotesForm({
        preAppointmentNotes: apt.preAppointmentNotes || '',
        postAppointmentNotes: apt.postAppointmentNotes || '',
      });
    }
  }, [data?.appointment]);

  const updateStatusMutation = useMutation({
    mutationFn: (status: 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED') =>
      appointmentsService.updateStatus(id!, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hospital-appointment', id] });
      queryClient.invalidateQueries({ queryKey: ['hospital-appointments'] });
      Alert.alert('Success', 'Appointment status updated successfully');
    },
    onError: (error: any) => {
      Alert.alert('Error', error.message || 'Failed to update appointment status');
    },
  });

  const updateMutation = useMutation({
    mutationFn: (data: any) => appointmentsService.update(id!, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hospital-appointment', id] });
      queryClient.invalidateQueries({ queryKey: ['hospital-appointments'] });
      setShowEditModal(false);
      Alert.alert('Success', 'Appointment updated successfully');
    },
    onError: (error: any) => {
      Alert.alert('Error', error.message || 'Failed to update appointment');
    },
  });

  const rescheduleMutation = useMutation({
    mutationFn: (data: any) => {
      const dateTime = new Date(`${data.date}T${data.time}`);
      return appointmentsService.reschedule(id!, {
        date: dateTime.toISOString(),
        reason: data.reason,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hospital-appointment', id] });
      queryClient.invalidateQueries({ queryKey: ['hospital-appointments'] });
      setShowRescheduleModal(false);
      Alert.alert('Success', 'Appointment rescheduled successfully');
    },
    onError: (error: any) => {
      Alert.alert('Error', error.message || 'Failed to reschedule appointment');
    },
  });

  const cancelMutation = useMutation({
    mutationFn: (reason?: string) => appointmentsService.cancel(id!, { reason }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hospital-appointment', id] });
      queryClient.invalidateQueries({ queryKey: ['hospital-appointments'] });
      setShowCancelModal(false);
      setCancelReason('');
      Alert.alert('Success', 'Appointment cancelled successfully');
    },
    onError: (error: any) => {
      Alert.alert('Error', error.message || 'Failed to cancel appointment');
    },
  });

  const updateNotesMutation = useMutation({
    mutationFn: (data: any) => appointmentsService.updateNotes(id!, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hospital-appointment', id] });
      setShowNotesModal(false);
      Alert.alert('Success', 'Notes updated successfully');
    },
    onError: (error: any) => {
      Alert.alert('Error', error.message || 'Failed to update notes');
    },
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const handleStatusUpdate = (newStatus: 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED') => {
    const statusLabels: Record<string, string> = {
      PENDING: 'Pending',
      CONFIRMED: 'Confirmed',
      COMPLETED: 'Completed',
      CANCELLED: 'Cancelled',
    };

    Alert.alert(
      'Update Status',
      `Are you sure you want to change the appointment status to ${statusLabels[newStatus]}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Update',
          onPress: () => updateStatusMutation.mutate(newStatus),
        },
      ]
    );
  };

  const handleEdit = () => {
    if (data?.appointment) {
      const apt = data.appointment;
      setEditForm({
        title: apt.title,
        description: apt.description || '',
        duration: apt.duration.toString(),
        type: apt.type || '',
        meetingLink: apt.meetingLink || '',
      });
      setShowEditModal(true);
    }
  };

  const handleSaveEdit = () => {
    updateMutation.mutate({
      title: editForm.title,
      description: editForm.description,
      duration: parseInt(editForm.duration) || 30,
      type: editForm.type,
      meetingLink: editForm.meetingLink,
    });
  };

  const handleReschedule = () => {
    if (data?.appointment) {
      const date = new Date(data.appointment.date);
      setRescheduleForm({
        date: date.toISOString().split('T')[0],
        time: date.toTimeString().slice(0, 5),
        reason: '',
      });
      setShowRescheduleModal(true);
    }
  };

  const handleSaveReschedule = () => {
    if (!rescheduleForm.date || !rescheduleForm.time) {
      Alert.alert('Error', 'Please select both date and time');
      return;
    }
    rescheduleMutation.mutate(rescheduleForm);
  };

  const handleCancel = () => {
    setShowCancelModal(true);
  };

  const handleConfirmCancel = () => {
    cancelMutation.mutate(cancelReason || undefined);
  };

  const handleJoinVideoCall = async () => {
    // Video call handling is now done by VideoCallButton component
    // This function is kept for backward compatibility
  };

  const handleNotes = () => {
    if (data?.appointment) {
      setNotesForm({
        preAppointmentNotes: data.appointment.preAppointmentNotes || '',
        postAppointmentNotes: data.appointment.postAppointmentNotes || '',
      });
      setShowNotesModal(true);
    }
  };

  const handleSaveNotes = () => {
    updateNotesMutation.mutate(notesForm);
  };

  if (isLoading && !data) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary.DEFAULT} />
      </View>
    );
  }

  if (error || !data) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>Error loading appointment</Text>
        <TouchableOpacity style={styles.retryButton} onPress={() => refetch()}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const appointment = data.appointment;
  const canUpdateStatus = appointment.status !== 'CANCELLED' && appointment.status !== 'COMPLETED';
  const canEdit = appointment.status !== 'CANCELLED' && appointment.status !== 'COMPLETED';

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <View style={styles.header}>
        <View style={styles.headerTop}>
        <Text style={styles.title}>{appointment.title}</Text>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(appointment.status) }]}>
          <Text style={styles.statusText}>{appointment.status}</Text>
        </View>
        </View>
        {canEdit && (
          <View style={styles.headerActions}>
            <TouchableOpacity style={styles.headerActionButton} onPress={handleEdit}>
              <Ionicons name="create-outline" size={20} color={colors.primary.DEFAULT} />
              <Text style={styles.headerActionText}>Edit</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.headerActionButton} onPress={handleReschedule}>
              <Ionicons name="calendar-outline" size={20} color={colors.primary.DEFAULT} />
              <Text style={styles.headerActionText}>Reschedule</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Appointment Information</Text>
        <View style={styles.infoRow}>
          <Ionicons name="calendar" size={20} color={colors.text.secondary} />
          <Text style={styles.infoLabel}>Date & Time:</Text>
          <Text style={styles.infoValue}>
            {new Date(appointment.date).toLocaleDateString()} at{' '}
            {new Date(appointment.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </Text>
        </View>
        <View style={styles.infoRow}>
          <Ionicons name="time" size={20} color={colors.text.secondary} />
          <Text style={styles.infoLabel}>Duration:</Text>
          <Text style={styles.infoValue}>{appointment.duration} minutes</Text>
        </View>
        {appointment.type && (
          <View style={styles.infoRow}>
            <Ionicons name="medical" size={20} color={colors.text.secondary} />
            <Text style={styles.infoLabel}>Type:</Text>
            <Text style={styles.infoValue}>{appointment.type}</Text>
          </View>
        )}
        {appointment.meetingLink && (
          <View style={styles.videoCallSection}>
            <VideoCallButton
              meetingLink={appointment.meetingLink}
              provider={(appointment as any).videoCallProvider}
              appointmentTitle={appointment.title}
              variant="default"
            />
          </View>
        )}
        {appointment.timeSlot && (
          <View style={styles.infoRow}>
            <Ionicons name="time-outline" size={20} color={colors.text.secondary} />
            <Text style={styles.infoLabel}>Time Slot:</Text>
            <Text style={styles.infoValue}>
              {new Date(appointment.timeSlot.startTime).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              })}{' '}
              -{' '}
              {new Date(appointment.timeSlot.endTime).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </Text>
          </View>
        )}
        {appointment.completedAt && (
          <View style={styles.infoRow}>
            <Ionicons name="checkmark-circle" size={20} color={colors.status.success} />
            <Text style={styles.infoLabel}>Completed:</Text>
            <Text style={styles.infoValue}>
              {new Date(appointment.completedAt).toLocaleString()}
            </Text>
          </View>
        )}
        {appointment.cancelledAt && (
          <View style={styles.infoRow}>
            <Ionicons name="close-circle" size={20} color={colors.status.error} />
            <Text style={styles.infoLabel}>Cancelled:</Text>
            <Text style={styles.infoValue}>
              {new Date(appointment.cancelledAt).toLocaleString()}
            </Text>
          </View>
        )}
        {appointment.cancellationReason && (
          <View style={styles.infoRow}>
            <Ionicons name="information-circle" size={20} color={colors.text.secondary} />
            <Text style={styles.infoLabel}>Reason:</Text>
            <Text style={styles.infoValue}>{appointment.cancellationReason}</Text>
          </View>
        )}
      </View>

      {/* Patient Information Section */}
      {appointment.case && appointment.case.patient && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Patient Information</Text>
          <View style={styles.infoRow}>
            <Ionicons name="person" size={20} color={colors.text.secondary} />
            <Text style={styles.infoLabel}>Name:</Text>
            <Text style={styles.infoValue}>{appointment.case.patient.name}</Text>
          </View>
          <View style={styles.infoRow}>
            <Ionicons name="mail" size={20} color={colors.text.secondary} />
            <Text style={styles.infoLabel}>Email:</Text>
            <Text style={styles.infoValue}>{appointment.case.patient.email}</Text>
          </View>
          {appointment.case.patient.phone && (
            <View style={styles.infoRow}>
              <Ionicons name="call" size={20} color={colors.text.secondary} />
              <Text style={styles.infoLabel}>Phone:</Text>
              <TouchableOpacity onPress={() => Linking.openURL(`tel:${appointment.case.patient.phone}`)}>
                <Text style={[styles.infoValue, styles.link]}>{appointment.case.patient.phone}</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      )}

      {/* Case Information Section */}
      {appointment.case && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Case Information</Text>
          <View style={styles.infoRow}>
            <Ionicons name="folder" size={20} color={colors.text.secondary} />
            <Text style={styles.infoLabel}>Treatment:</Text>
            <Text style={styles.infoValue}>{appointment.case.treatmentType}</Text>
          </View>
              <View style={styles.infoRow}>
            <Ionicons name="document-text" size={20} color={colors.text.secondary} />
            <Text style={styles.infoLabel}>Case ID:</Text>
            <Text style={styles.infoValue}>{appointment.case.id}</Text>
          </View>
        </View>
      )}

      {/* Appointment Notes Section */}
      {(appointment.preAppointmentNotes || appointment.postAppointmentNotes) && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Appointment Notes</Text>
            {canEdit && (
              <TouchableOpacity onPress={handleNotes}>
                <Ionicons name="create-outline" size={20} color={colors.primary.DEFAULT} />
              </TouchableOpacity>
            )}
              </View>
          {appointment.preAppointmentNotes && (
            <View style={styles.notesContainer}>
              <Text style={styles.notesLabel}>Pre-Appointment Notes:</Text>
              <Text style={styles.notesText}>{appointment.preAppointmentNotes}</Text>
              </View>
          )}
          {appointment.postAppointmentNotes && (
            <View style={styles.notesContainer}>
              <Text style={styles.notesLabel}>Post-Appointment Notes:</Text>
              <Text style={styles.notesText}>{appointment.postAppointmentNotes}</Text>
                </View>
              )}
          {!appointment.preAppointmentNotes && !appointment.postAppointmentNotes && canEdit && (
            <TouchableOpacity style={styles.addNotesButton} onPress={handleNotes}>
              <Ionicons name="add-circle-outline" size={20} color={colors.primary.DEFAULT} />
              <Text style={styles.addNotesText}>Add Notes</Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      {appointment.description && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Description</Text>
          <Text style={styles.description}>{appointment.description}</Text>
        </View>
      )}

      {/* Action Buttons */}
      <View style={styles.actions}>
        {canEdit && (
          <>
            <TouchableOpacity style={styles.actionButton} onPress={handleNotes}>
              <Ionicons name="document-text" size={20} color={colors.primary.DEFAULT} />
              <Text style={styles.actionButtonText}>Notes</Text>
            </TouchableOpacity>
            {appointment.meetingLink && (
              <View style={styles.videoCallActionWrapper}>
                <VideoCallButton
                  meetingLink={appointment.meetingLink}
                  provider={(appointment as any).videoCallProvider}
                  variant="compact"
                />
              </View>
            )}
          </>
        )}
        <Button
          title="View Case"
          onPress={() => router.push(`/(tabs)/cases/${appointment.case?.id}`)}
          variant="primary"
        />
      </View>

      {/* Status Update Actions */}
      {canUpdateStatus && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Update Status</Text>
          <View style={styles.statusButtons}>
            {appointment.status !== 'CONFIRMED' && (
              <TouchableOpacity
                style={[styles.statusButton, styles.confirmButton]}
                onPress={() => handleStatusUpdate('CONFIRMED')}
                disabled={updateStatusMutation.isPending}
              >
                <Ionicons name="checkmark-circle" size={20} color="#fff" />
                <Text style={styles.statusButtonText}>Confirm</Text>
              </TouchableOpacity>
            )}
            {appointment.status !== 'COMPLETED' && (
              <TouchableOpacity
                style={[styles.statusButton, styles.completeButton]}
                onPress={() => handleStatusUpdate('COMPLETED')}
                disabled={updateStatusMutation.isPending}
              >
                <Ionicons name="checkmark-done" size={20} color="#fff" />
                <Text style={styles.statusButtonText}>Mark Complete</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={[styles.statusButton, styles.cancelButton]}
              onPress={handleCancel}
              disabled={updateStatusMutation.isPending || cancelMutation.isPending}
            >
              <Ionicons name="close-circle" size={20} color="#fff" />
              <Text style={styles.statusButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
          {(updateStatusMutation.isPending || cancelMutation.isPending) && (
            <Text style={styles.updatingText}>Processing...</Text>
          )}
        </View>
      )}

      {/* Edit Modal */}
      <Modal visible={showEditModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Edit Appointment</Text>
              <TouchableOpacity onPress={() => setShowEditModal(false)}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalBody}>
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Title</Text>
                <TextInput
                  style={styles.formInput}
                  value={editForm.title}
                  onChangeText={(text) => setEditForm({ ...editForm, title: text })}
                  placeholder="Appointment title"
                />
              </View>
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Description</Text>
                <TextInput
                  style={[styles.formInput, styles.textArea]}
                  value={editForm.description}
                  onChangeText={(text) => setEditForm({ ...editForm, description: text })}
                  placeholder="Description"
                  multiline
                  numberOfLines={4}
                />
              </View>
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Duration (minutes)</Text>
                <TextInput
                  style={styles.formInput}
                  value={editForm.duration}
                  onChangeText={(text) => setEditForm({ ...editForm, duration: text })}
                  placeholder="30"
                  keyboardType="numeric"
                />
              </View>
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Type</Text>
                <TextInput
                  style={styles.formInput}
                  value={editForm.type}
                  onChangeText={(text) => setEditForm({ ...editForm, type: text })}
                  placeholder="CONSULTATION"
                />
              </View>
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Meeting Link</Text>
                <TextInput
                  style={styles.formInput}
                  value={editForm.meetingLink}
                  onChangeText={(text) => setEditForm({ ...editForm, meetingLink: text })}
                  placeholder="https://..."
                  autoCapitalize="none"
                />
              </View>
            </ScrollView>
            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonSecondary]}
                onPress={() => setShowEditModal(false)}
              >
                <Text style={styles.modalButtonTextSecondary}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonPrimary]}
                onPress={handleSaveEdit}
                disabled={updateMutation.isPending}
              >
                <Text style={styles.modalButtonTextPrimary}>
                  {updateMutation.isPending ? 'Saving...' : 'Save'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Reschedule Modal */}
      <Modal visible={showRescheduleModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Reschedule Appointment</Text>
              <TouchableOpacity onPress={() => setShowRescheduleModal(false)}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalBody}>
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>New Date</Text>
                <TextInput
                  style={styles.formInput}
                  value={rescheduleForm.date}
                  onChangeText={(text) => setRescheduleForm({ ...rescheduleForm, date: text })}
                  placeholder="YYYY-MM-DD"
                />
              </View>
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>New Time</Text>
                <TextInput
                  style={styles.formInput}
                  value={rescheduleForm.time}
                  onChangeText={(text) => setRescheduleForm({ ...rescheduleForm, time: text })}
                  placeholder="HH:MM"
                />
              </View>
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Reason (Optional)</Text>
                <TextInput
                  style={[styles.formInput, styles.textArea]}
                  value={rescheduleForm.reason}
                  onChangeText={(text) => setRescheduleForm({ ...rescheduleForm, reason: text })}
                  placeholder="Reason for rescheduling"
                  multiline
                  numberOfLines={3}
                />
              </View>
            </ScrollView>
            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonSecondary]}
                onPress={() => setShowRescheduleModal(false)}
              >
                <Text style={styles.modalButtonTextSecondary}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonPrimary]}
                onPress={handleSaveReschedule}
                disabled={rescheduleMutation.isPending}
              >
                <Text style={styles.modalButtonTextPrimary}>
                  {rescheduleMutation.isPending ? 'Rescheduling...' : 'Reschedule'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Cancel Modal */}
      <Modal visible={showCancelModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Cancel Appointment</Text>
              <TouchableOpacity onPress={() => setShowCancelModal(false)}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalBody}>
              <Text style={styles.modalMessage}>
                Are you sure you want to cancel this appointment? This action cannot be undone.
              </Text>
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Cancellation Reason (Optional)</Text>
                <TextInput
                  style={[styles.formInput, styles.textArea]}
                  value={cancelReason}
                  onChangeText={setCancelReason}
                  placeholder="Reason for cancellation"
                  multiline
                  numberOfLines={4}
                />
              </View>
            </ScrollView>
            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonSecondary]}
                onPress={() => {
                  setShowCancelModal(false);
                  setCancelReason('');
                }}
              >
                <Text style={styles.modalButtonTextSecondary}>Keep Appointment</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonDanger]}
                onPress={handleConfirmCancel}
                disabled={cancelMutation.isPending}
              >
                <Text style={styles.modalButtonTextPrimary}>
                  {cancelMutation.isPending ? 'Cancelling...' : 'Cancel Appointment'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Notes Modal */}
      <Modal visible={showNotesModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Appointment Notes</Text>
              <TouchableOpacity onPress={() => setShowNotesModal(false)}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalBody}>
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Pre-Appointment Notes</Text>
                <TextInput
                  style={[styles.formInput, styles.textArea]}
                  value={notesForm.preAppointmentNotes}
                  onChangeText={(text) => setNotesForm({ ...notesForm, preAppointmentNotes: text })}
                  placeholder="Notes before the appointment"
                  multiline
                  numberOfLines={6}
                />
              </View>
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Post-Appointment Notes</Text>
                <TextInput
                  style={[styles.formInput, styles.textArea]}
                  value={notesForm.postAppointmentNotes}
                  onChangeText={(text) => setNotesForm({ ...notesForm, postAppointmentNotes: text })}
                  placeholder="Notes after the appointment"
                  multiline
                  numberOfLines={6}
        />
      </View>
            </ScrollView>
            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonSecondary]}
                onPress={() => setShowNotesModal(false)}
              >
                <Text style={styles.modalButtonTextSecondary}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonPrimary]}
                onPress={handleSaveNotes}
                disabled={updateNotesMutation.isPending}
              >
                <Text style={styles.modalButtonTextPrimary}>
                  {updateNotesMutation.isPending ? 'Saving...' : 'Save Notes'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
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
  header: {
    backgroundColor: colors.background.primary,
    padding: spacing.xl,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.base,
  },
  title: {
    fontSize: typography.fontSize['2xl'],
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    borderRadius: 12,
  },
  statusText: {
    color: '#fff',
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.semibold,
  },
  headerActions: {
    flexDirection: 'row',
    gap: spacing.base,
  },
  headerActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    borderRadius: 8,
    backgroundColor: colors.primary.subtle,
  },
  headerActionText: {
    fontSize: typography.fontSize.sm,
    color: colors.primary.DEFAULT,
    fontWeight: typography.fontWeight.medium,
  },
  section: {
    backgroundColor: colors.background.primary,
    marginTop: spacing.base,
    padding: spacing.xl,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.base,
  },
  sectionTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    marginBottom: spacing.base,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.base,
    gap: spacing.sm,
  },
  infoLabel: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
    fontWeight: typography.fontWeight.medium,
    minWidth: 100,
  },
  infoValue: {
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
    flex: 1,
  },
  link: {
    color: colors.primary.DEFAULT,
    textDecorationLine: 'underline',
  },
  description: {
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
    lineHeight: typography.lineHeight.normal * typography.fontSize.base,
  },
  joinButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.primary.DEFAULT,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    borderRadius: 8,
  },
  joinButtonText: {
    color: '#fff',
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
  },
  notesContainer: {
    marginBottom: spacing.base,
    padding: spacing.base,
    backgroundColor: colors.background.secondary,
    borderRadius: 8,
  },
  notesLabel: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  notesText: {
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
    lineHeight: typography.lineHeight.normal * typography.fontSize.base,
  },
  addNotesButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    padding: spacing.base,
    backgroundColor: colors.primary.subtle,
    borderRadius: 8,
    justifyContent: 'center',
  },
  addNotesText: {
    fontSize: typography.fontSize.base,
    color: colors.primary.DEFAULT,
    fontWeight: typography.fontWeight.medium,
  },
  statusButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.base,
    marginTop: spacing.sm,
  },
  statusButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.base,
    borderRadius: 8,
    gap: spacing.xs,
    minWidth: 120,
    justifyContent: 'center',
  },
  confirmButton: {
    backgroundColor: colors.primary.DEFAULT,
  },
  completeButton: {
    backgroundColor: colors.status.success,
  },
  cancelButton: {
    backgroundColor: colors.status.error,
  },
  statusButtonText: {
    color: colors.text.inverse,
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
  },
  updatingText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginTop: spacing.sm,
    fontStyle: 'italic',
  },
  actions: {
    padding: spacing.xl,
    gap: spacing.base,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    padding: spacing.base,
    borderRadius: 8,
    backgroundColor: colors.background.secondary,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  actionButtonText: {
    fontSize: typography.fontSize.base,
    color: colors.primary.DEFAULT,
    fontWeight: typography.fontWeight.medium,
  },
  primaryAction: {
    backgroundColor: colors.primary.DEFAULT,
    borderColor: colors.primary.DEFAULT,
  },
  primaryActionText: {
    color: '#fff',
  },
  error: {
    color: colors.status.error,
    marginBottom: spacing.base,
  },
  retryButton: {
    backgroundColor: colors.primary.DEFAULT,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.base,
    borderRadius: 8,
  },
  retryText: {
    color: '#fff',
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
  },
  // Modal Styles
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
    padding: spacing.xl,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  modalTitle: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  modalBody: {
    padding: spacing.xl,
    maxHeight: 400,
  },
  modalMessage: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
    marginBottom: spacing.base,
    lineHeight: typography.lineHeight.normal * typography.fontSize.base,
  },
  modalFooter: {
    flexDirection: 'row',
    gap: spacing.base,
    padding: spacing.xl,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  modalButton: {
    flex: 1,
    paddingVertical: spacing.base,
    borderRadius: 12,
    alignItems: 'center',
  },
  modalButtonPrimary: {
    backgroundColor: colors.primary.DEFAULT,
  },
  modalButtonSecondary: {
    backgroundColor: colors.background.secondary,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  modalButtonDanger: {
    backgroundColor: colors.status.error,
  },
  modalButtonTextPrimary: {
    color: '#fff',
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
  },
  modalButtonTextSecondary: {
    color: colors.text.secondary,
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
  },
  // Form Styles
  formGroup: {
    marginBottom: spacing.base,
  },
  formLabel: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.primary,
    marginBottom: spacing.sm,
  },
  formInput: {
    backgroundColor: colors.background.secondary,
    borderRadius: 8,
    padding: spacing.base,
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  videoCallSection: {
    marginVertical: spacing.md,
  },
  videoCallActionWrapper: {
    flex: 1,
  },
});
