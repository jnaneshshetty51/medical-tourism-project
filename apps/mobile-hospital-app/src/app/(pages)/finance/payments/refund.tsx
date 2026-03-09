/**
 * Hospital App - Process Refund Screen
 */

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  FlatList,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { financeService } from '../../../../services/api/finance';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { colors, spacing, typography, shadows } from '../../../../theme';

export default function ProcessRefundScreen() {
  const router = useRouter();
  const { paymentId, caseId } = useLocalSearchParams<{ paymentId?: string; caseId?: string }>();
  const queryClient = useQueryClient();

  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');
  const [refundType, setRefundType] = useState<'FULL' | 'PARTIAL'>('FULL');
  const [notes, setNotes] = useState('');

  const { data: paymentData, isLoading: paymentLoading } = useQuery({
    queryKey: ['payment-detail', paymentId],
    queryFn: () => financeService.getPayment(paymentId!),
    enabled: !!paymentId,
  });

  const { data: refundsData, refetch: refetchRefunds } = useQuery({
    queryKey: ['refunds', paymentId],
    queryFn: () => financeService.getRefunds(paymentId!),
    enabled: !!paymentId,
  });

  // If no paymentId is provided, show a message
  if (!paymentId) {
    return (
      <View style={styles.container}>
        <View style={styles.center}>
          <Ionicons name="alert-circle-outline" size={64} color={colors.status.warning} />
          <Text style={styles.errorText}>Payment ID is required</Text>
          <Text style={styles.hintText}>
            Please select a payment from the payments list to process a refund
          </Text>
          <TouchableOpacity style={styles.retryButton} onPress={() => router.back()}>
            <Text style={styles.retryButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const processRefundMutation = useMutation({
    mutationFn: (data: any) => financeService.processRefund(paymentId!, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['refunds', paymentId] });
      queryClient.invalidateQueries({ queryKey: ['payment-detail', paymentId] });
      Alert.alert('Success', 'Refund request created successfully', [
        {
          text: 'OK',
          onPress: () => {
            setAmount('');
            setReason('');
            setNotes('');
            setRefundType('FULL');
          },
        },
      ]);
      refetchRefunds();
    },
    onError: (error: any) => {
      Alert.alert('Error', error.response?.data?.error || 'Failed to process refund');
    },
  });

  const handleSubmit = () => {
    if (!amount || parseFloat(amount) <= 0) {
      Alert.alert('Error', 'Please enter a valid refund amount');
      return;
    }
    if (!reason) {
      Alert.alert('Error', 'Please provide a reason for the refund');
      return;
    }

    const payment = paymentData?.payment;
    if (payment && parseFloat(amount) > payment.amount) {
      Alert.alert('Error', 'Refund amount cannot exceed payment amount');
      return;
    }

    processRefundMutation.mutate({
      amount: parseFloat(amount),
      reason,
      refundType,
      notes: notes || undefined,
    });
  };

  const renderRefund = ({ item }: { item: any }) => (
    <View style={styles.refundCard}>
      <View style={styles.refundHeader}>
        <View>
          <Text style={styles.refundAmount}>
            {item.currency} {item.amount.toLocaleString()}
          </Text>
          <Text style={styles.refundType}>{item.refundType} Refund</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
          <Text style={styles.statusText}>{item.status}</Text>
        </View>
      </View>
      <View style={styles.refundDetails}>
        <Text style={styles.refundReason}>{item.reason}</Text>
        <Text style={styles.refundDate}>
          Requested: {new Date(item.requestedAt).toLocaleDateString()}
        </Text>
        {item.processedAt && (
          <Text style={styles.refundDate}>
            Processed: {new Date(item.processedAt).toLocaleDateString()}
          </Text>
        )}
        {item.notes && <Text style={styles.refundNotes}>Notes: {item.notes}</Text>}
      </View>
    </View>
  );

  const getStatusColor = (status: string): string => {
    const colors: Record<string, string> = {
      PENDING: '#D97706',
      APPROVED: '#16A34A',
      PROCESSED: '#16A34A',
      REJECTED: '#DC2626',
    };
    return colors[status] || '#64748b';
  };

  if (paymentLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary.DEFAULT} />
      </View>
    );
  }

  const payment = paymentData?.payment;

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        {/* Payment Info */}
        {payment && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Payment Information</Text>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Payment Amount</Text>
              <Text style={styles.infoValue}>
                {payment.currency} {payment.amount.toLocaleString()}
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Status</Text>
              <Text style={styles.infoValue}>{payment.status}</Text>
            </View>
          </View>
        )}

        {/* Refund Form */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Process Refund</Text>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Refund Type</Text>
            <View style={styles.typeContainer}>
              <TouchableOpacity
                style={[styles.typeButton, refundType === 'FULL' && styles.typeButtonActive]}
                onPress={() => {
                  setRefundType('FULL');
                  if (payment) {
                    setAmount(payment.amount.toString());
                  }
                }}
              >
                <Text
                  style={[styles.typeButtonText, refundType === 'FULL' && styles.typeButtonTextActive]}
                >
                  Full Refund
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.typeButton, refundType === 'PARTIAL' && styles.typeButtonActive]}
                onPress={() => setRefundType('PARTIAL')}
              >
                <Text
                  style={[
                    styles.typeButtonText,
                    refundType === 'PARTIAL' && styles.typeButtonTextActive,
                  ]}
                >
                  Partial Refund
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Refund Amount *</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter refund amount"
              value={amount}
              onChangeText={setAmount}
              keyboardType="decimal-pad"
              placeholderTextColor={colors.text.tertiary}
            />
            {payment && (
              <Text style={styles.hint}>
                Maximum: {payment.currency} {payment.amount.toLocaleString()}
              </Text>
            )}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Reason *</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Enter reason for refund"
              value={reason}
              onChangeText={setReason}
              multiline
              numberOfLines={3}
              placeholderTextColor={colors.text.tertiary}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Notes</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Additional notes (optional)"
              value={notes}
              onChangeText={setNotes}
              multiline
              numberOfLines={3}
              placeholderTextColor={colors.text.tertiary}
            />
          </View>

          <TouchableOpacity
            style={styles.submitButton}
            onPress={handleSubmit}
            disabled={processRefundMutation.isPending}
          >
            {processRefundMutation.isPending ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <>
                <Ionicons name="return-down-back" size={20} color="#fff" />
                <Text style={styles.submitButtonText}>Process Refund</Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        {/* Refund History */}
        {refundsData?.refunds && refundsData.refunds.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Refund History</Text>
            <FlatList
              data={refundsData.refunds}
              renderItem={renderRefund}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
            />
          </View>
        )}
      </View>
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
    fontWeight: typography.fontWeight.semibold,
  },
  inputGroup: {
    marginBottom: spacing.base,
  },
  label: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  input: {
    backgroundColor: colors.background.secondary,
    borderWidth: 1,
    borderColor: colors.border.light,
    borderRadius: 8,
    padding: spacing.base,
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  hint: {
    fontSize: typography.fontSize.sm,
    color: colors.text.tertiary,
    marginTop: spacing.xs,
  },
  typeContainer: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  typeButton: {
    flex: 1,
    padding: spacing.base,
    borderRadius: 8,
    backgroundColor: colors.background.secondary,
    borderWidth: 1,
    borderColor: colors.border.light,
    alignItems: 'center',
  },
  typeButtonActive: {
    backgroundColor: colors.primary.DEFAULT,
    borderColor: colors.primary.DEFAULT,
  },
  typeButtonText: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
    fontWeight: typography.fontWeight.medium,
  },
  typeButtonTextActive: {
    color: '#fff',
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.primary.DEFAULT,
    padding: spacing.base,
    borderRadius: 8,
    marginTop: spacing.base,
  },
  submitButtonText: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: '#fff',
  },
  refundCard: {
    backgroundColor: colors.background.secondary,
    padding: spacing.base,
    borderRadius: 12,
    marginBottom: spacing.base,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  refundHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  refundAmount: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  refundType: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginTop: spacing.xs,
  },
  statusBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 12,
  },
  statusText: {
    fontSize: typography.fontSize.xs,
    color: '#fff',
    fontWeight: typography.fontWeight.semibold,
    textTransform: 'uppercase',
  },
  refundDetails: {
    gap: spacing.xs,
  },
  refundReason: {
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
    fontWeight: typography.fontWeight.medium,
  },
  refundDate: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  refundNotes: {
    fontSize: typography.fontSize.sm,
    color: colors.text.tertiary,
    fontStyle: 'italic',
  },
  hintText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    textAlign: 'center',
    marginTop: spacing.base,
    paddingHorizontal: spacing.xl,
  },
  errorText: {
    fontSize: typography.fontSize.md,
    color: colors.status.error,
    textAlign: 'center',
    marginTop: spacing.md,
    fontWeight: '600',
  },
  retryButton: {
    marginTop: spacing.lg,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.sm,
    backgroundColor: colors.primary.DEFAULT,
    borderRadius: 8,
  },
  retryButtonText: {
    fontSize: typography.fontSize.base,
    color: colors.text.inverse,
    fontWeight: '600',
  },
});
