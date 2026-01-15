/**
 * Hospital App - Settlement Detail Screen
 * Shows estimate vs final comparison, variance approval, commission calculation, and settlement release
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
import { financeService } from '../../../../services/api/finance';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { colors, spacing, typography, shadows } from '../../../../theme';

export default function SettlementDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [showVarianceModal, setShowVarianceModal] = useState(false);
  const [varianceNotes, setVarianceNotes] = useState('');
  const [showReleaseModal, setShowReleaseModal] = useState(false);
  const [releaseNotes, setReleaseNotes] = useState('');

  const { data, isLoading, error } = useQuery({
    queryKey: ['settlement-detail', id],
    queryFn: () => financeService.getSettlement(id!),
  });

  const approveVarianceMutation = useMutation({
    mutationFn: (notes?: string) => financeService.approveVariance(id!, notes),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['settlement-detail', id] });
      queryClient.invalidateQueries({ queryKey: ['settlements'] });
      Alert.alert('Success', 'Variance approved successfully');
      setShowVarianceModal(false);
      setVarianceNotes('');
    },
    onError: (error: any) => {
      Alert.alert('Error', error.response?.data?.error || 'Failed to approve variance');
    },
  });

  const rejectVarianceMutation = useMutation({
    mutationFn: (reason: string) => financeService.rejectVariance(id!, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['settlement-detail', id] });
      queryClient.invalidateQueries({ queryKey: ['settlements'] });
      Alert.alert('Success', 'Variance rejected');
      setShowVarianceModal(false);
      setVarianceNotes('');
    },
    onError: (error: any) => {
      Alert.alert('Error', error.response?.data?.error || 'Failed to reject variance');
    },
  });

  const releaseSettlementMutation = useMutation({
    mutationFn: (notes?: string) => financeService.releaseSettlement(id!, notes),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['settlement-detail', id] });
      queryClient.invalidateQueries({ queryKey: ['settlements'] });
      Alert.alert('Success', 'Settlement released successfully');
      setShowReleaseModal(false);
      setReleaseNotes('');
    },
    onError: (error: any) => {
      Alert.alert('Error', error.response?.data?.error || 'Failed to release settlement');
    },
  });

  const handleApproveVariance = () => {
    approveVarianceMutation.mutate(varianceNotes || undefined);
  };

  const handleRejectVariance = () => {
    if (!varianceNotes) {
      Alert.alert('Error', 'Please provide a reason for rejection');
      return;
    }
    rejectVarianceMutation.mutate(varianceNotes);
  };

  const handleReleaseSettlement = () => {
    releaseSettlementMutation.mutate(releaseNotes || undefined);
  };

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary.DEFAULT} />
        <Text style={styles.loadingText}>Loading settlement details...</Text>
      </View>
    );
  }

  if (error || !data?.settlement) {
    return (
      <View style={styles.center}>
        <Ionicons name="alert-circle-outline" size={64} color={colors.status.error} />
        <Text style={styles.errorText}>Failed to load settlement details</Text>
        <TouchableOpacity style={styles.retryButton} onPress={() => router.back()}>
          <Text style={styles.retryButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const settlement = data.settlement;

  return (
    <ScrollView style={styles.container}>
      {/* Status Header */}
      <View
        style={[
          styles.statusHeader,
          { backgroundColor: getStatusColor(settlement.status) },
        ]}
      >
        <View style={styles.statusContent}>
          <Ionicons name="document-text-outline" size={32} color="#fff" />
          <Text style={styles.statusText}>{settlement.status}</Text>
        </View>
      </View>

      <View style={styles.content}>
        {/* Case Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Case Information</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Case ID</Text>
            <Text style={styles.infoValue}>{settlement.case.id}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Treatment</Text>
            <Text style={styles.infoValue}>{settlement.case.treatmentType}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Patient</Text>
            <Text style={styles.infoValue}>{settlement.case.patient.name}</Text>
          </View>
        </View>

        {/* Estimate vs Final Comparison */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Estimate vs Final Invoice</Text>
          <View style={styles.comparisonContainer}>
            <View style={styles.comparisonItem}>
              <Text style={styles.comparisonLabel}>Estimate Amount</Text>
              <Text style={styles.comparisonValue}>${settlement.estimateAmount.toLocaleString()}</Text>
            </View>
            <View style={styles.comparisonItem}>
              <Text style={styles.comparisonLabel}>Final Amount</Text>
              <Text style={styles.comparisonValue}>${settlement.finalAmount.toLocaleString()}</Text>
            </View>
            <View style={styles.comparisonItem}>
              <Text style={styles.comparisonLabel}>Variance</Text>
              <Text
                style={[
                  styles.comparisonValue,
                  settlement.variance > 0 ? styles.variancePositive : styles.varianceNegative,
                ]}
              >
                {settlement.variance > 0 ? '+' : ''}${settlement.variance.toLocaleString()}
              </Text>
              <Text style={styles.variancePercentage}>
                ({settlement.variancePercentage > 0 ? '+' : ''}
                {settlement.variancePercentage.toFixed(2)}%)
              </Text>
            </View>
          </View>
          {settlement.varianceApprovalRequired && (
            <View style={styles.approvalRequired}>
              <Ionicons name="alert-circle" size={20} color={colors.status.warning} />
              <Text style={styles.approvalRequiredText}>
                Variance approval required ({Math.abs(settlement.variancePercentage).toFixed(2)}% variance)
              </Text>
            </View>
          )}
          {settlement.varianceApprovalStatus && (
            <View style={styles.approvalStatus}>
              <Text style={styles.approvalStatusLabel}>Approval Status:</Text>
              <Text
                style={[
                  styles.approvalStatusValue,
                  settlement.varianceApprovalStatus === 'APPROVED'
                    ? styles.approved
                    : styles.rejected,
                ]}
              >
                {settlement.varianceApprovalStatus}
              </Text>
            </View>
          )}
        </View>

        {/* Commission Calculation */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Commission Calculation</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Commission Rate</Text>
            <Text style={styles.infoValue}>{(settlement.commissionRate * 100).toFixed(2)}%</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Commission Amount</Text>
            <Text style={styles.infoValue}>${settlement.commissionAmount.toLocaleString()}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Net Settlement</Text>
            <Text style={[styles.infoValue, styles.netSettlement]}>
              ${settlement.netSettlement.toLocaleString()}
            </Text>
          </View>
        </View>

        {/* Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Actions</Text>
          {settlement.varianceApprovalRequired &&
            settlement.varianceApprovalStatus === 'PENDING' && (
              <TouchableOpacity
                style={styles.actionButton}
                onPress={() => setShowVarianceModal(true)}
              >
                <Ionicons name="checkmark-circle" size={20} color="#fff" />
                <Text style={styles.actionButtonText}>Approve/Reject Variance</Text>
              </TouchableOpacity>
            )}
          {settlement.status === 'APPROVED' && (
            <TouchableOpacity
              style={[styles.actionButton, styles.releaseButton]}
              onPress={() => setShowReleaseModal(true)}
              disabled={releaseSettlementMutation.isPending}
            >
              {releaseSettlementMutation.isPending ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <>
                  <Ionicons name="send" size={20} color="#fff" />
                  <Text style={styles.actionButtonText}>Release Settlement</Text>
                </>
              )}
            </TouchableOpacity>
          )}
        </View>

        {/* Settlement Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Settlement Information</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Created</Text>
            <Text style={styles.infoValue}>
              {new Date(settlement.createdAt).toLocaleDateString()}
            </Text>
          </View>
          {settlement.releasedAt && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Released</Text>
              <Text style={styles.infoValue}>
                {new Date(settlement.releasedAt).toLocaleDateString()}
              </Text>
            </View>
          )}
        </View>
      </View>

      {/* Variance Approval Modal */}
      <Modal
        visible={showVarianceModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowVarianceModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Variance Approval</Text>
              <TouchableOpacity onPress={() => setShowVarianceModal(false)}>
                <Ionicons name="close" size={24} color={colors.text.secondary} />
              </TouchableOpacity>
            </View>
            <View style={styles.modalBody}>
              <Text style={styles.modalLabel}>Notes</Text>
              <TextInput
                style={styles.modalInput}
                placeholder="Enter approval notes or rejection reason"
                value={varianceNotes}
                onChangeText={setVarianceNotes}
                multiline
                numberOfLines={4}
                placeholderTextColor={colors.text.tertiary}
              />
              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={[styles.modalButton, styles.rejectButton]}
                  onPress={handleRejectVariance}
                  disabled={rejectVarianceMutation.isPending}
                >
                  {rejectVarianceMutation.isPending ? (
                    <ActivityIndicator size="small" color="#fff" />
                  ) : (
                    <Text style={styles.modalButtonText}>Reject</Text>
                  )}
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalButton, styles.approveButton]}
                  onPress={handleApproveVariance}
                  disabled={approveVarianceMutation.isPending}
                >
                  {approveVarianceMutation.isPending ? (
                    <ActivityIndicator size="small" color="#fff" />
                  ) : (
                    <Text style={styles.modalButtonText}>Approve</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      </Modal>

      {/* Release Settlement Modal */}
      <Modal
        visible={showReleaseModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowReleaseModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Release Settlement</Text>
              <TouchableOpacity onPress={() => setShowReleaseModal(false)}>
                <Ionicons name="close" size={24} color={colors.text.secondary} />
              </TouchableOpacity>
            </View>
            <View style={styles.modalBody}>
              <Text style={styles.modalLabel}>Release Notes (Optional)</Text>
              <TextInput
                style={styles.modalInput}
                placeholder="Enter release notes"
                value={releaseNotes}
                onChangeText={setReleaseNotes}
                multiline
                numberOfLines={3}
                placeholderTextColor={colors.text.tertiary}
              />
              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={[styles.modalButton, styles.cancelButton]}
                  onPress={() => setShowReleaseModal(false)}
                >
                  <Text style={[styles.modalButtonText, styles.cancelButtonText]}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalButton, styles.releaseButton]}
                  onPress={handleReleaseSettlement}
                  disabled={releaseSettlementMutation.isPending}
                >
                  {releaseSettlementMutation.isPending ? (
                    <ActivityIndicator size="small" color="#fff" />
                  ) : (
                    <Text style={styles.modalButtonText}>Release</Text>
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

function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    PENDING: '#D97706',
    APPROVED: '#16A34A',
    RELEASED: '#2563EB',
    REJECTED: '#DC2626',
  };
  return colors[status] || '#64748b';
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
  },
  netSettlement: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary.DEFAULT,
  },
  comparisonContainer: {
    gap: spacing.base,
  },
  comparisonItem: {
    padding: spacing.base,
    backgroundColor: colors.background.secondary,
    borderRadius: 8,
    marginBottom: spacing.sm,
  },
  comparisonLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  comparisonValue: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  variancePositive: {
    color: colors.status.error,
  },
  varianceNegative: {
    color: colors.status.success,
  },
  variancePercentage: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginTop: spacing.xs,
  },
  approvalRequired: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.base,
    padding: spacing.base,
    backgroundColor: colors.status.warning + '20',
    borderRadius: 8,
  },
  approvalRequiredText: {
    fontSize: typography.fontSize.sm,
    color: colors.status.warning,
    fontWeight: typography.fontWeight.medium,
  },
  approvalStatus: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.base,
    padding: spacing.base,
    backgroundColor: colors.background.secondary,
    borderRadius: 8,
  },
  approvalStatusLabel: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
  },
  approvalStatusValue: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
  },
  approved: {
    color: colors.status.success,
  },
  rejected: {
    color: colors.status.error,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.primary.DEFAULT,
    padding: spacing.base,
    borderRadius: 8,
    marginBottom: spacing.sm,
  },
  releaseButton: {
    backgroundColor: colors.status.success,
  },
  actionButtonText: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: '#fff',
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
    minHeight: 100,
    textAlignVertical: 'top',
  },
  modalActions: {
    flexDirection: 'row',
    gap: spacing.base,
    marginTop: spacing.base,
  },
  modalButton: {
    flex: 1,
    padding: spacing.base,
    borderRadius: 8,
    alignItems: 'center',
  },
  approveButton: {
    backgroundColor: colors.status.success,
  },
  rejectButton: {
    backgroundColor: colors.status.error,
  },
  cancelButton: {
    backgroundColor: colors.background.secondary,
  },
  releaseButton: {
    backgroundColor: colors.status.success,
  },
  modalButtonText: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: '#fff',
  },
  cancelButtonText: {
    color: colors.text.secondary,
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
