/**
 * Hospital App - Document Request Detail Screen
 * Enhanced with status tracking and reminder functionality
 */

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Modal,
  TextInput,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { documentsRequestsService } from '../../../services/api/documents-requests';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { colors, spacing, typography, shadows } from '../../../theme';

const STATUS_OPTIONS = ['PENDING', 'COMPLETED', 'CANCELLED', 'OVERDUE'];

export default function DocumentRequestDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [showReminderModal, setShowReminderModal] = useState(false);
  const [reminderDate, setReminderDate] = useState('');
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState<string>('');

  const { data, isLoading, error } = useQuery({
    queryKey: ['document-request-detail', id],
    queryFn: () => documentsRequestsService.getById(id!),
    enabled: !!id,
  });

  const { data: remindersData } = useQuery({
    queryKey: ['document-request-reminders', id],
    queryFn: () => documentsRequestsService.getReminders(id!),
    enabled: !!id,
  });

  const updateStatusMutation = useMutation({
    mutationFn: (status: string) => documentsRequestsService.updateStatus(id!, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['document-request-detail', id] });
      queryClient.invalidateQueries({ queryKey: ['hospital-documents-requests'] });
      Alert.alert('Success', 'Status updated successfully');
      setShowStatusModal(false);
    },
    onError: (error: any) => {
      Alert.alert('Error', error.response?.data?.error || 'Failed to update status');
    },
  });

  const createReminderMutation = useMutation({
    mutationFn: (date: string) => documentsRequestsService.createReminder(id!, date),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['document-request-reminders', id] });
      Alert.alert('Success', 'Reminder created successfully');
      setShowReminderModal(false);
      setReminderDate('');
    },
    onError: (error: any) => {
      Alert.alert('Error', error.response?.data?.error || 'Failed to create reminder');
    },
  });

  const cancelReminderMutation = useMutation({
    mutationFn: (reminderId: string) => documentsRequestsService.cancelReminder(id!, reminderId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['document-request-reminders', id] });
      Alert.alert('Success', 'Reminder cancelled successfully');
    },
    onError: (error: any) => {
      Alert.alert('Error', error.response?.data?.error || 'Failed to cancel reminder');
    },
  });

  const handleUpdateStatus = () => {
    if (!selectedStatus) {
      Alert.alert('Error', 'Please select a status');
      return;
    }
    updateStatusMutation.mutate(selectedStatus);
  };

  const handleCreateReminder = () => {
    if (!reminderDate) {
      Alert.alert('Error', 'Please select a reminder date');
      return;
    }
    createReminderMutation.mutate(reminderDate);
  };

  const getStatusColor = (status: string): string => {
    const statusColors: Record<string, string> = {
      PENDING: colors.status.warning,
      COMPLETED: colors.status.success,
      CANCELLED: colors.text.tertiary,
      OVERDUE: colors.status.error,
    };
    return statusColors[status] || colors.text.secondary;
  };

  const getPriorityColor = (priority: string): string => {
    const priorityColors: Record<string, string> = {
      HIGH: colors.status.error,
      MEDIUM: colors.status.warning,
      NORMAL: colors.primary.DEFAULT,
      LOW: colors.gray[400],
      URGENT: colors.status.error,
    };
    return priorityColors[priority] || colors.gray[400];
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary.DEFAULT} />
        <Text style={styles.loadingText}>Loading request details...</Text>
      </View>
    );
  }

  if (error || !data?.request) {
    return (
      <View style={styles.center}>
        <Ionicons name="alert-circle-outline" size={64} color={colors.status.error} />
        <Text style={styles.errorText}>Failed to load request details</Text>
        <TouchableOpacity style={styles.retryButton} onPress={() => router.back()}>
          <Text style={styles.retryButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const request = data.request;

  return (
    <ScrollView style={styles.container}>
      {/* Status Header */}
      <View style={[styles.statusHeader, { backgroundColor: getStatusColor(request.status) }]}>
        <View style={styles.statusContent}>
          <Ionicons name="document-text-outline" size={32} color="#fff" />
          <Text style={styles.statusTitle}>{request.documentType.replace(/_/g, ' ')}</Text>
          <Text style={styles.statusText}>{request.status}</Text>
        </View>
      </View>

      <View style={styles.content}>
        {/* Request Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Request Information</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Request ID</Text>
            <Text style={styles.infoValue}>{request.id}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Document Type</Text>
            <Text style={styles.infoValue}>{request.documentType.replace(/_/g, ' ')}</Text>
          </View>
          {request.description && (
            <View style={styles.descriptionContainer}>
              <Text style={styles.infoLabel}>Description</Text>
              <Text style={styles.descriptionText}>{request.description}</Text>
            </View>
          )}
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Priority</Text>
            <View style={[styles.priorityBadge, { backgroundColor: getPriorityColor(request.priority) }]}>
              <Text style={styles.priorityText}>{request.priority}</Text>
            </View>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Created Date</Text>
            <Text style={styles.infoValue}>{formatDate(request.createdAt)}</Text>
          </View>
          {request.expiryDate && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Expiry Date</Text>
              <Text style={[styles.infoValue, request.isExpiring && styles.warningText]}>
                {formatDate(request.expiryDate)}
                {request.isExpiring && ' (Expiring Soon)'}
              </Text>
            </View>
          )}
        </View>

        {/* Status Tracking */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Status Tracking</Text>
            <TouchableOpacity
              style={styles.editButton}
              onPress={() => {
                setSelectedStatus(request.status);
                setShowStatusModal(true);
              }}
            >
              <Ionicons name="create-outline" size={20} color={colors.primary.DEFAULT} />
              <Text style={styles.editButtonText}>Update</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.statusTimeline}>
            {STATUS_OPTIONS.map((status, index) => {
              const isActive = status === request.status;
              const isPast = STATUS_OPTIONS.indexOf(request.status) > STATUS_OPTIONS.indexOf(status);
              return (
                <View key={status} style={styles.timelineItem}>
                  <View
                    style={[
                      styles.timelineDot,
                      isActive && styles.timelineDotActive,
                      isPast && styles.timelineDotPast,
                    ]}
                  >
                    {isPast && <Ionicons name="checkmark" size={16} color="#fff" />}
                  </View>
                  {index < STATUS_OPTIONS.length - 1 && (
                    <View
                      style={[
                        styles.timelineLine,
                        isPast && styles.timelineLinePast,
                      ]}
                    />
                  )}
                  <View style={styles.timelineContent}>
                    <Text
                      style={[
                        styles.timelineLabel,
                        isActive && styles.timelineLabelActive,
                      ]}
                    >
                      {status}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
          {(request.isOverdue || request.isExpiring) && (
            <View style={styles.alertBanner}>
              <Ionicons
                name={request.isOverdue ? 'alert-circle' : 'time-outline'}
                size={24}
                color={colors.status.error}
              />
              <Text style={styles.alertBannerText}>
                {request.isOverdue
                  ? 'This request is overdue'
                  : 'This request is expiring soon'}
              </Text>
            </View>
          )}
        </View>

        {/* Case Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Case Information</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Case ID</Text>
            <Text style={styles.infoValue}>{request.case.id}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Treatment Type</Text>
            <Text style={styles.infoValue}>{request.case.treatmentType}</Text>
          </View>
          <TouchableOpacity
            style={styles.linkButton}
            onPress={() => router.push(`/(tabs)/cases/${request.case.id}`)}
          >
            <Text style={styles.linkButtonText}>View Case Details</Text>
            <Ionicons name="chevron-forward" size={20} color={colors.primary.DEFAULT} />
          </TouchableOpacity>
        </View>

        {/* Patient Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Patient Information</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Name</Text>
            <Text style={styles.infoValue}>{request.case.patient.name}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Email</Text>
            <Text style={styles.infoValue}>{request.case.patient.email}</Text>
          </View>
          {request.case.patient.phone && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Phone</Text>
              <Text style={styles.infoValue}>{request.case.patient.phone}</Text>
            </View>
          )}
        </View>

        {/* Fulfilled Document */}
        {request.fulfilledDocument && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Fulfilled Document</Text>
            <View style={styles.documentCard}>
              <Ionicons name="document" size={32} color={colors.primary.DEFAULT} />
              <View style={styles.documentInfo}>
                <Text style={styles.documentName}>{request.fulfilledDocument.name}</Text>
                <Text style={styles.documentSubtext}>Document uploaded by patient</Text>
              </View>
            </View>
          </View>
        )}

        {/* Reminders */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Reminders</Text>
            <TouchableOpacity
              style={styles.addButton}
              onPress={() => setShowReminderModal(true)}
            >
              <Ionicons name="add-circle" size={24} color={colors.primary.DEFAULT} />
            </TouchableOpacity>
          </View>
          {request.autoReminderEnabled && (
            <View style={styles.autoReminderInfo}>
              <Ionicons name="notifications-outline" size={20} color={colors.primary.DEFAULT} />
              <Text style={styles.autoReminderText}>
                Auto reminders enabled (every {request.reminderFrequency} days)
              </Text>
            </View>
          )}
          {remindersData?.reminders && remindersData.reminders.length > 0 ? (
            remindersData.reminders.map((reminder) => (
              <View key={reminder.id} style={styles.reminderItem}>
                <View style={styles.reminderInfo}>
                  <Text style={styles.reminderDate}>
                    {formatDate(reminder.reminderDate)}
                  </Text>
                  <Text style={styles.reminderStatus}>{reminder.status}</Text>
                  {reminder.sentAt && (
                    <Text style={styles.reminderSent}>
                      Sent: {formatDate(reminder.sentAt)}
                    </Text>
                  )}
                </View>
                {reminder.status === 'PENDING' && (
                  <TouchableOpacity
                    onPress={() => cancelReminderMutation.mutate(reminder.id)}
                    disabled={cancelReminderMutation.isPending}
                  >
                    <Ionicons name="close-circle" size={24} color={colors.status.error} />
                  </TouchableOpacity>
                )}
              </View>
            ))
          ) : (
            <Text style={styles.emptyText}>No custom reminders set</Text>
          )}
        </View>
      </View>

      {/* Status Update Modal */}
      <Modal
        visible={showStatusModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowStatusModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Update Status</Text>
              <TouchableOpacity onPress={() => setShowStatusModal(false)}>
                <Ionicons name="close" size={24} color={colors.text.secondary} />
              </TouchableOpacity>
            </View>
            <View style={styles.modalBody}>
              {STATUS_OPTIONS.map((status) => (
                <TouchableOpacity
                  key={status}
                  style={[
                    styles.statusOption,
                    selectedStatus === status && styles.statusOptionActive,
                  ]}
                  onPress={() => setSelectedStatus(status)}
                >
                  <View
                    style={[
                      styles.statusOptionDot,
                      { backgroundColor: getStatusColor(status) },
                    ]}
                  />
                  <Text
                    style={[
                      styles.statusOptionText,
                      selectedStatus === status && styles.statusOptionTextActive,
                    ]}
                  >
                    {status}
                  </Text>
                  {selectedStatus === status && (
                    <Ionicons name="checkmark-circle" size={24} color={colors.primary.DEFAULT} />
                  )}
                </TouchableOpacity>
              ))}
              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={styles.modalCancelButton}
                  onPress={() => setShowStatusModal(false)}
                >
                  <Text style={styles.modalCancelText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.modalConfirmButton}
                  onPress={handleUpdateStatus}
                  disabled={updateStatusMutation.isPending}
                >
                  {updateStatusMutation.isPending ? (
                    <ActivityIndicator size="small" color="#fff" />
                  ) : (
                    <Text style={styles.modalConfirmText}>Update</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      </Modal>

      {/* Reminder Modal */}
      <Modal
        visible={showReminderModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowReminderModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Create Reminder</Text>
              <TouchableOpacity onPress={() => setShowReminderModal(false)}>
                <Ionicons name="close" size={24} color={colors.text.secondary} />
              </TouchableOpacity>
            </View>
            <View style={styles.modalBody}>
              <Text style={styles.modalLabel}>Reminder Date</Text>
              <TextInput
                style={styles.modalInput}
                placeholder="YYYY-MM-DD"
                value={reminderDate}
                onChangeText={setReminderDate}
                placeholderTextColor={colors.text.tertiary}
              />
              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={styles.modalCancelButton}
                  onPress={() => setShowReminderModal(false)}
                >
                  <Text style={styles.modalCancelText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.modalConfirmButton}
                  onPress={handleCreateReminder}
                  disabled={createReminderMutation.isPending}
                >
                  {createReminderMutation.isPending ? (
                    <ActivityIndicator size="small" color="#fff" />
                  ) : (
                    <Text style={styles.modalConfirmText}>Create</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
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
    gap: spacing.base,
  },
  statusHeader: {
    padding: spacing.xl,
    alignItems: 'center',
  },
  statusContent: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  statusTitle: {
    fontSize: typography.fontSize['2xl'],
    fontWeight: typography.fontWeight.bold,
    color: '#fff',
    textAlign: 'center',
  },
  statusText: {
    fontSize: typography.fontSize.lg,
    color: '#fff',
    fontWeight: typography.fontWeight.semibold,
    textTransform: 'uppercase',
  },
  content: {
    padding: spacing.xl,
  },
  section: {
    backgroundColor: colors.background.primary,
    padding: spacing.xl,
    borderRadius: 16,
    marginBottom: spacing.base,
    ...shadows.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.base,
  },
  sectionTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.base,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  infoLabel: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
    fontWeight: typography.fontWeight.medium,
  },
  infoValue: {
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
    fontWeight: typography.fontWeight.medium,
    flex: 1,
    textAlign: 'right',
  },
  descriptionContainer: {
    marginTop: spacing.base,
  },
  descriptionText: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
    marginTop: spacing.xs,
    lineHeight: 22,
  },
  priorityBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 12,
  },
  priorityText: {
    fontSize: typography.fontSize.xs,
    color: '#fff',
    fontWeight: typography.fontWeight.semibold,
  },
  warningText: {
    color: colors.status.warning,
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    padding: spacing.xs,
  },
  editButtonText: {
    fontSize: typography.fontSize.sm,
    color: colors.primary.DEFAULT,
    fontWeight: typography.fontWeight.medium,
  },
  statusTimeline: {
    marginTop: spacing.base,
  },
  timelineItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: spacing.base,
  },
  timelineDot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.background.secondary,
    borderWidth: 2,
    borderColor: colors.border.light,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
  },
  timelineDotActive: {
    backgroundColor: colors.primary.DEFAULT,
    borderColor: colors.primary.DEFAULT,
  },
  timelineDotPast: {
    backgroundColor: colors.status.success,
    borderColor: colors.status.success,
  },
  timelineLine: {
    width: 2,
    height: 40,
    backgroundColor: colors.border.light,
    marginLeft: 15,
    marginTop: -spacing.base,
  },
  timelineLinePast: {
    backgroundColor: colors.status.success,
  },
  timelineContent: {
    marginLeft: spacing.base,
    flex: 1,
  },
  timelineLabel: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
  },
  timelineLabelActive: {
    color: colors.text.primary,
    fontWeight: typography.fontWeight.semibold,
  },
  alertBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.base,
    padding: spacing.base,
    backgroundColor: colors.status.error + '20',
    borderRadius: 8,
  },
  alertBannerText: {
    flex: 1,
    fontSize: typography.fontSize.base,
    color: colors.status.error,
    fontWeight: typography.fontWeight.medium,
  },
  linkButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.base,
    padding: spacing.base,
    backgroundColor: colors.primary.subtle,
    borderRadius: 8,
  },
  linkButtonText: {
    fontSize: typography.fontSize.base,
    color: colors.primary.DEFAULT,
    fontWeight: typography.fontWeight.medium,
  },
  documentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.base,
    padding: spacing.base,
    backgroundColor: colors.background.secondary,
    borderRadius: 8,
  },
  documentInfo: {
    flex: 1,
  },
  documentName: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
  },
  documentSubtext: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginTop: spacing.xs,
  },
  addButton: {
    padding: spacing.xs,
  },
  autoReminderInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.base,
    backgroundColor: colors.primary.subtle,
    borderRadius: 8,
    marginBottom: spacing.base,
  },
  autoReminderText: {
    flex: 1,
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  reminderItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.base,
    backgroundColor: colors.background.secondary,
    borderRadius: 8,
    marginBottom: spacing.sm,
  },
  reminderInfo: {
    flex: 1,
  },
  reminderDate: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
  },
  reminderStatus: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginTop: spacing.xs,
  },
  reminderSent: {
    fontSize: typography.fontSize.xs,
    color: colors.text.tertiary,
    marginTop: spacing.xs,
  },
  emptyText: {
    fontSize: typography.fontSize.base,
    color: colors.text.tertiary,
    textAlign: 'center',
    padding: spacing.base,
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
    padding: spacing.xl,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  modalTitle: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  modalBody: {
    gap: spacing.base,
  },
  statusOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.base,
    padding: spacing.base,
    backgroundColor: colors.background.secondary,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  statusOptionActive: {
    borderColor: colors.primary.DEFAULT,
    backgroundColor: colors.primary.subtle,
  },
  statusOptionDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
  },
  statusOptionText: {
    flex: 1,
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
  },
  statusOptionTextActive: {
    color: colors.text.primary,
    fontWeight: typography.fontWeight.semibold,
  },
  modalLabel: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  modalInput: {
    backgroundColor: colors.background.secondary,
    borderWidth: 1,
    borderColor: colors.border.light,
    borderRadius: 8,
    padding: spacing.base,
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
  },
  modalActions: {
    flexDirection: 'row',
    gap: spacing.base,
    marginTop: spacing.base,
  },
  modalCancelButton: {
    flex: 1,
    padding: spacing.base,
    backgroundColor: colors.background.secondary,
    borderRadius: 8,
    alignItems: 'center',
  },
  modalCancelText: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.secondary,
  },
  modalConfirmButton: {
    flex: 1,
    padding: spacing.base,
    backgroundColor: colors.primary.DEFAULT,
    borderRadius: 8,
    alignItems: 'center',
  },
  modalConfirmText: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: '#fff',
  },
  loadingText: {
    fontSize: typography.fontSize.md,
    color: colors.text.secondary,
    marginTop: spacing.base,
  },
  errorText: {
    fontSize: typography.fontSize.md,
    color: colors.status.error,
    marginTop: spacing.base,
  },
  retryButton: {
    marginTop: spacing.xl,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.base,
    backgroundColor: colors.primary.DEFAULT,
    borderRadius: 8,
  },
  retryButtonText: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: '#fff',
  },
});
