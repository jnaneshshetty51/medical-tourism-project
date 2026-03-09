/**
 * Hospital App - Approval Thresholds Screen
 */

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  Switch,
} from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { financeService } from '../../../../services/api/finance';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { colors, spacing, typography, shadows } from '../../../../theme';

export default function ApprovalThresholdsScreen() {
  const queryClient = useQueryClient();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editAmount, setEditAmount] = useState('');
  const [editRequiresApproval, setEditRequiresApproval] = useState(false);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['approval-thresholds'],
    queryFn: () => financeService.getApprovalThresholds(),
  });

  const updateThresholdMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) =>
      financeService.updateApprovalThreshold(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['approval-thresholds'] });
      Alert.alert('Success', 'Threshold updated successfully');
      setEditingId(null);
      setEditAmount('');
      setEditRequiresApproval(false);
    },
    onError: (error: any) => {
      Alert.alert('Error', error.response?.data?.error || 'Failed to update threshold');
    },
  });

  const handleEdit = (threshold: any) => {
    setEditingId(threshold.id);
    setEditAmount(threshold.thresholdAmount.toString());
    setEditRequiresApproval(threshold.requiresApproval);
  };

  const handleSave = (id: string) => {
    if (!editAmount || parseFloat(editAmount) < 0) {
      Alert.alert('Error', 'Please enter a valid threshold amount');
      return;
    }

    updateThresholdMutation.mutate({
      id,
      data: {
        thresholdAmount: parseFloat(editAmount),
        requiresApproval: editRequiresApproval,
      },
    });
  };

  const handleCancel = () => {
    setEditingId(null);
    setEditAmount('');
    setEditRequiresApproval(false);
  };

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary.DEFAULT} />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>Error loading thresholds</Text>
        <TouchableOpacity style={styles.retryButton} onPress={() => refetch()}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const thresholds = data?.thresholds || [];

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Approval Thresholds</Text>
          <Text style={styles.sectionDescription}>
            Configure thresholds that require manual approval for financial transactions
          </Text>
        </View>

        {thresholds.map((threshold) => (
          <View key={threshold.id} style={styles.thresholdCard}>
            <View style={styles.thresholdHeader}>
              <View>
                <Text style={styles.thresholdType}>{threshold.actionType}</Text>
                <Text style={styles.thresholdRole}>Requires: {threshold.approverRole}</Text>
              </View>
              {editingId === threshold.id ? (
                <View style={styles.editActions}>
                  <TouchableOpacity
                    style={styles.saveButton}
                    onPress={() => handleSave(threshold.id)}
                    disabled={updateThresholdMutation.isPending}
                  >
                    <Ionicons name="checkmark" size={20} color="#fff" />
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.cancelButton} onPress={handleCancel}>
                    <Ionicons name="close" size={20} color={colors.text.secondary} />
                  </TouchableOpacity>
                </View>
              ) : (
                <TouchableOpacity
                  style={styles.editButton}
                  onPress={() => handleEdit(threshold)}
                >
                  <Ionicons name="pencil" size={20} color={colors.primary.DEFAULT} />
                </TouchableOpacity>
              )}
            </View>

            {editingId === threshold.id ? (
              <View style={styles.editForm}>
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Threshold Amount ($)</Text>
                  <TextInput
                    style={styles.input}
                    value={editAmount}
                    onChangeText={setEditAmount}
                    keyboardType="decimal-pad"
                    placeholderTextColor={colors.text.tertiary}
                  />
                </View>
                <View style={styles.switchGroup}>
                  <Text style={styles.label}>Requires Approval</Text>
                  <Switch
                    value={editRequiresApproval}
                    onValueChange={setEditRequiresApproval}
                    trackColor={{ false: colors.gray[300], true: colors.primary.DEFAULT }}
                  />
                </View>
              </View>
            ) : (
              <View style={styles.thresholdDetails}>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Threshold Amount</Text>
                  <Text style={styles.detailValue}>
                    ${threshold.thresholdAmount.toLocaleString()}
                  </Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Requires Approval</Text>
                  <View style={styles.statusBadge}>
                    <Ionicons
                      name={threshold.requiresApproval ? 'checkmark-circle' : 'close-circle'}
                      size={16}
                      color={threshold.requiresApproval ? colors.status.success : colors.status.error}
                    />
                    <Text
                      style={[
                        styles.statusText,
                        {
                          color: threshold.requiresApproval
                            ? colors.status.success
                            : colors.status.error,
                        },
                      ]}
                    >
                      {threshold.requiresApproval ? 'Yes' : 'No'}
                    </Text>
                  </View>
                </View>
              </View>
            )}
          </View>
        ))}

        {thresholds.length === 0 && (
          <View style={styles.empty}>
            <Ionicons name="shield-outline" size={64} color={colors.gray[300]} />
            <Text style={styles.emptyText}>No approval thresholds configured</Text>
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
    marginBottom: spacing.base,
  },
  sectionTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  sectionDescription: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    lineHeight: 20,
  },
  thresholdCard: {
    backgroundColor: colors.background.primary,
    padding: spacing.base,
    borderRadius: 16,
    marginBottom: spacing.base,
    borderWidth: 1,
    borderColor: colors.border.light,
    ...shadows.md,
  },
  thresholdHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.base,
  },
  thresholdType: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  thresholdRole: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  editButton: {
    padding: spacing.xs,
  },
  editActions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  saveButton: {
    padding: spacing.xs,
    backgroundColor: colors.status.success,
    borderRadius: 8,
  },
  cancelButton: {
    padding: spacing.xs,
    backgroundColor: colors.background.secondary,
    borderRadius: 8,
  },
  editForm: {
    gap: spacing.base,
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
  switchGroup: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  thresholdDetails: {
    gap: spacing.sm,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  detailLabel: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
  },
  detailValue: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  statusText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
  },
  empty: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing['3xl'],
  },
  emptyText: {
    fontSize: typography.fontSize.md,
    color: colors.text.tertiary,
    marginTop: spacing.base,
  },
  error: {
    fontSize: typography.fontSize.md,
    color: colors.status.error,
  },
  retryButton: {
    marginTop: 12,
    backgroundColor: '#0D4F6E',
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
});
