/**
 * Hospital App - Payment Detail Screen
 * Enhanced with payment details, status tracking, invoice generation, and reminders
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
import { paymentsService } from '../../../../services/api/payments';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { colors, spacing, typography, shadows } from '../../../../theme';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';

export default function PaymentDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [showReminderModal, setShowReminderModal] = useState(false);
  const [reminderDate, setReminderDate] = useState('');
  const [downloadingInvoice, setDownloadingInvoice] = useState(false);

  const { data, isLoading, error } = useQuery({
    queryKey: ['payment-detail', id],
    queryFn: () => paymentsService.getById(id!),
  });

  const { data: remindersData } = useQuery({
    queryKey: ['payment-reminders', id],
    queryFn: () => paymentsService.getReminders(id!),
    enabled: !!id,
  });

  const createReminderMutation = useMutation({
    mutationFn: (date: string) => paymentsService.createReminder(id!, date),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payment-reminders', id] });
      Alert.alert('Success', 'Reminder created successfully');
      setShowReminderModal(false);
      setReminderDate('');
    },
    onError: (error: any) => {
      Alert.alert('Error', error.response?.data?.error || 'Failed to create reminder');
    },
  });

  const cancelReminderMutation = useMutation({
    mutationFn: (reminderId: string) => paymentsService.cancelReminder(id!, reminderId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payment-reminders', id] });
      Alert.alert('Success', 'Reminder cancelled successfully');
    },
    onError: (error: any) => {
      Alert.alert('Error', error.response?.data?.error || 'Failed to cancel reminder');
    },
  });

  const generateInvoiceMutation = useMutation({
    mutationFn: () => paymentsService.generateInvoice(id!),
    onSuccess: (data) => {
      Alert.alert('Success', `Invoice generated: ${data.invoiceNumber}`, [
        { text: 'OK' },
        {
          text: 'Download',
          onPress: handleDownloadInvoice,
        },
      ]);
    },
    onError: (error: any) => {
      Alert.alert('Error', error.response?.data?.error || 'Failed to generate invoice');
    },
  });

  const handleDownloadInvoice = async () => {
    try {
      setDownloadingInvoice(true);
      const blob = await paymentsService.downloadInvoice(id!, 'pdf');
      
      // Convert blob to base64
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64data = reader.result as string;
        const filename = `invoice-${id}-${Date.now()}.pdf`;
        const FS = FileSystem as any;
        const fileUri = `${FS.documentDirectory ?? FS.cacheDirectory ?? ''}${filename}`;

        await FS.writeAsStringAsync(fileUri, base64data.split(',')[1], {
          encoding: FS.EncodingType?.Base64 ?? 'base64',
        });

        if (await Sharing.isAvailableAsync()) {
          await Sharing.shareAsync(fileUri);
        } else {
          Alert.alert('Success', 'Invoice downloaded successfully');
        }
        setDownloadingInvoice(false);
      };
      reader.readAsDataURL(blob);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to download invoice');
      setDownloadingInvoice(false);
    }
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
      PAID: colors.status.success,
      PENDING: colors.status.warning,
      OVERDUE: colors.status.error,
      FAILED: colors.status.error,
    };
    return statusColors[status] || colors.text.secondary;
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
        <Text style={styles.loadingText}>Loading payment details...</Text>
      </View>
    );
  }

  if (error || !data?.payment) {
    return (
      <View style={styles.center}>
        <Ionicons name="alert-circle-outline" size={64} color={colors.status.error} />
        <Text style={styles.errorText}>Failed to load payment details</Text>
        <TouchableOpacity style={styles.retryButton} onPress={() => router.back()}>
          <Text style={styles.retryButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const payment = data.payment;

  return (
    <ScrollView style={styles.container}>
      {/* Payment Status Header */}
      <View style={[styles.statusHeader, { backgroundColor: getStatusColor(payment.status) }]}>
        <View style={styles.statusContent}>
          <Ionicons name="cash-outline" size={32} color="#fff" />
          <Text style={styles.statusAmount}>
            {payment.currency} {payment.amount.toLocaleString()}
          </Text>
          <Text style={styles.statusText}>{payment.status}</Text>
        </View>
      </View>

      <View style={styles.content}>
        {/* Payment Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Payment Information</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Payment ID</Text>
            <Text style={styles.infoValue}>{payment.id}</Text>
          </View>
          {payment.receiptNumber && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Receipt Number</Text>
              <Text style={styles.infoValue}>{payment.receiptNumber}</Text>
            </View>
          )}
          {payment.transactionId && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Transaction ID</Text>
              <Text style={styles.infoValue}>{payment.transactionId}</Text>
            </View>
          )}
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Payment Method</Text>
            <Text style={styles.infoValue}>{payment.paymentMethod || 'N/A'}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Created Date</Text>
            <Text style={styles.infoValue}>{formatDate(payment.createdAt)}</Text>
          </View>
          {payment.paidDate && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Paid Date</Text>
              <Text style={styles.infoValue}>{formatDate(payment.paidDate)}</Text>
            </View>
          )}
          {payment.dueDate && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Due Date</Text>
              <Text style={[styles.infoValue, payment.isOverdue && styles.overdueText]}>
                {formatDate(payment.dueDate)}
                {payment.isOverdue && ` (${payment.agingDays} days overdue)`}
              </Text>
            </View>
          )}
          {payment.notes && (
            <View style={styles.notesContainer}>
              <Text style={styles.infoLabel}>Notes</Text>
              <Text style={styles.notesText}>{payment.notes}</Text>
            </View>
          )}
        </View>

        {/* Case Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Case Information</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Case ID</Text>
            <Text style={styles.infoValue}>{payment.case.id}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Treatment Type</Text>
            <Text style={styles.infoValue}>{payment.case.treatmentType}</Text>
          </View>
          <TouchableOpacity
            style={styles.linkButton}
            onPress={() => router.push(`/(tabs)/cases/${payment.case.id}`)}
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
            <Text style={styles.infoValue}>{payment.case.patient.name}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Email</Text>
            <Text style={styles.infoValue}>{payment.case.patient.email}</Text>
          </View>
        </View>

        {/* Invoice Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Invoice</Text>
          {payment.invoice ? (
            <View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Invoice Number</Text>
                <Text style={styles.infoValue}>{payment.invoice.invoiceNumber}</Text>
              </View>
              <TouchableOpacity
                style={styles.actionButton}
                onPress={handleDownloadInvoice}
                disabled={downloadingInvoice}
              >
                {downloadingInvoice ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <>
                    <Ionicons name="download-outline" size={20} color="#fff" />
                    <Text style={styles.actionButtonText}>Download Invoice</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => generateInvoiceMutation.mutate()}
              disabled={generateInvoiceMutation.isPending}
            >
              {generateInvoiceMutation.isPending ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <>
                  <Ionicons name="document-text-outline" size={20} color="#fff" />
                  <Text style={styles.actionButtonText}>Generate Invoice</Text>
                </>
              )}
            </TouchableOpacity>
          )}
        </View>

        {/* Payment Reminders */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Payment Reminders</Text>
            <TouchableOpacity
              style={styles.addButton}
              onPress={() => setShowReminderModal(true)}
            >
              <Ionicons name="add-circle" size={24} color={colors.primary.DEFAULT} />
            </TouchableOpacity>
          </View>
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
            <Text style={styles.emptyText}>No reminders set</Text>
          )}
        </View>

        {/* Payment History Link */}
        <TouchableOpacity
          style={styles.historyButton}
          onPress={() => router.push('/(tabs)/finance/payments/history')}
        >
          <Ionicons name="time-outline" size={24} color={colors.primary.DEFAULT} />
          <Text style={styles.historyButtonText}>View Payment History</Text>
          <Ionicons name="chevron-forward" size={20} color={colors.text.secondary} />
        </TouchableOpacity>
      </View>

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
              <Text style={styles.modalTitle}>Create Payment Reminder</Text>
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
  statusAmount: {
    fontSize: typography.fontSize['3xl'],
    fontWeight: typography.fontWeight.bold,
    color: '#fff',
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
  overdueText: {
    color: colors.status.error,
  },
  notesContainer: {
    marginTop: spacing.base,
  },
  notesText: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
    marginTop: spacing.xs,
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
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.primary.DEFAULT,
    padding: spacing.base,
    borderRadius: 8,
    marginTop: spacing.base,
  },
  actionButtonText: {
    fontSize: typography.fontSize.base,
    color: '#fff',
    fontWeight: typography.fontWeight.semibold,
  },
  addButton: {
    padding: spacing.xs,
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
  historyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.background.primary,
    padding: spacing.xl,
    borderRadius: 16,
    marginTop: spacing.base,
    ...shadows.md,
  },
  historyButtonText: {
    flex: 1,
    marginLeft: spacing.base,
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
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
