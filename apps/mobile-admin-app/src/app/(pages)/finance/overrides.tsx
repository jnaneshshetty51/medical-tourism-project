/**
 * Admin App - Financial Overrides Screen
 */

import { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl, TextInput, Modal, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { financialOverridesService, FinancialOverride, OverrideType, OverrideStatus } from '../../../services/api/financial-overrides';
import { colors, spacing, typography, shadows } from '../../../theme';

const TYPE_COLORS: Record<OverrideType, string> = {
  DISCOUNT: colors.status.success,
  PENALTY: colors.status.error,
  ADJUSTMENT: colors.status.warning,
  WAIVER: colors.status.info,
  BONUS: colors.primary.DEFAULT,
};

const STATUS_COLORS: Record<OverrideStatus, string> = {
  PENDING: colors.status.warning,
  APPROVED: colors.status.success,
  REJECTED: colors.status.error,
  APPLIED: colors.primary.DEFAULT,
};

export default function FinancialOverridesScreen() {
  const [statusFilter, setStatusFilter] = useState<OverrideStatus | 'ALL'>('ALL');
  const [typeFilter, setTypeFilter] = useState<OverrideType | 'ALL'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [selectedOverride, setSelectedOverride] = useState<FinancialOverride | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newOverride, setNewOverride] = useState({
    type: 'DISCOUNT' as OverrideType,
    entityType: 'PAYMENT' as 'PAYMENT' | 'COMMISSION' | 'SETTLEMENT' | 'INVOICE',
    entityId: '',
    originalAmount: '',
    overrideAmount: '',
    reason: '',
  });
  const queryClient = useQueryClient();

  const filters = {
    status: statusFilter !== 'ALL' ? statusFilter : undefined,
    type: typeFilter !== 'ALL' ? typeFilter : undefined,
    search: searchQuery || undefined,
  };

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['admin-financial-overrides', filters],
    queryFn: () => financialOverridesService.getAll(filters),
  });

  const { data: stats } = useQuery({
    queryKey: ['admin-financial-overrides-stats'],
    queryFn: () => financialOverridesService.getStats(),
  });

  const approveMutation = useMutation({
    mutationFn: (id: string) => financialOverridesService.approve(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-financial-overrides'] });
      queryClient.invalidateQueries({ queryKey: ['admin-financial-overrides-stats'] });
      setSelectedOverride(null);
      Alert.alert('Success', 'Override approved');
    },
  });

  const rejectMutation = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) => financialOverridesService.reject(id, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-financial-overrides'] });
      queryClient.invalidateQueries({ queryKey: ['admin-financial-overrides-stats'] });
      setSelectedOverride(null);
      Alert.alert('Success', 'Override rejected');
    },
  });

  const createMutation = useMutation({
    mutationFn: () => financialOverridesService.create({
      type: newOverride.type,
      entityType: newOverride.entityType,
      entityId: newOverride.entityId,
      originalAmount: parseFloat(newOverride.originalAmount),
      overrideAmount: parseFloat(newOverride.overrideAmount),
      reason: newOverride.reason,
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-financial-overrides'] });
      queryClient.invalidateQueries({ queryKey: ['admin-financial-overrides-stats'] });
      setShowCreateModal(false);
      setNewOverride({
        type: 'DISCOUNT',
        entityType: 'PAYMENT',
        entityId: '',
        originalAmount: '',
        overrideAmount: '',
        reason: '',
      });
      Alert.alert('Success', 'Override created');
    },
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const renderOverride = ({ item }: { item: FinancialOverride }) => {
    const typeColor = TYPE_COLORS[item.type];
    const statusColor = STATUS_COLORS[item.status];
    const difference = item.overrideAmount - item.originalAmount;

    return (
      <TouchableOpacity
        style={styles.overrideCard}
        onPress={() => setSelectedOverride(item)}
        activeOpacity={0.7}
      >
        <View style={styles.overrideHeader}>
          <View style={styles.overrideInfo}>
            <Text style={styles.overrideType}>{item.type}</Text>
            <Text style={styles.overrideEntity}>{item.entityType} {item.entityReference || `#${item.entityId.slice(0, 8)}`}</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: statusColor + '20' }]}>
            <Text style={[styles.statusText, { color: statusColor }]}>{item.status}</Text>
          </View>
        </View>

        <View style={styles.amountRow}>
          <View style={styles.amountItem}>
            <Text style={styles.amountLabel}>Original</Text>
            <Text style={styles.amountValue}>${item.originalAmount.toLocaleString()}</Text>
          </View>
          <Ionicons name="arrow-forward" size={16} color={colors.text.tertiary} />
          <View style={styles.amountItem}>
            <Text style={styles.amountLabel}>Override</Text>
            <Text style={[styles.amountValue, { color: typeColor }]}>
              ${item.overrideAmount.toLocaleString()}
            </Text>
          </View>
          <View style={styles.amountItem}>
            <Text style={styles.amountLabel}>Difference</Text>
            <Text style={[styles.amountValue, { color: difference < 0 ? colors.status.error : colors.status.success }]}>
              {difference < 0 ? '-' : '+'}${Math.abs(difference).toLocaleString()}
            </Text>
          </View>
        </View>

        <Text style={styles.reasonText} numberOfLines={2}>{item.reason}</Text>
        <Text style={styles.createdByText}>
          Created by {item.createdByName} • {new Date(item.createdAt).toLocaleDateString()}
        </Text>
      </TouchableOpacity>
    );
  };

  if (isLoading && !data) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary.DEFAULT} />
        <Text style={styles.loadingText}>Loading overrides...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Ionicons name="alert-circle" size={48} color={colors.status.error} />
        <Text style={styles.errorText}>Error loading overrides</Text>
        <TouchableOpacity style={styles.retryButton} onPress={() => refetch()}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Stats Cards */}
      {stats && (
        <View style={styles.statsContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.statsList}>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{stats.totalPending}</Text>
              <Text style={styles.statLabel}>Pending</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={[styles.statValue, { color: colors.status.success }]}>{stats.totalApproved}</Text>
              <Text style={styles.statLabel}>Approved</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={[styles.statValue, { color: colors.status.error }]}>{stats.totalRejected}</Text>
              <Text style={styles.statLabel}>Rejected</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={[styles.statValue, { color: colors.primary.DEFAULT }]}>
                ${(stats.totalAmount / 1000).toFixed(0)}K
              </Text>
              <Text style={styles.statLabel}>Total Amount</Text>
            </View>
          </ScrollView>
        </View>
      )}

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color={colors.text.secondary} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search overrides..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholderTextColor={colors.text.tertiary}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={20} color={colors.text.secondary} />
          </TouchableOpacity>
        )}
      </View>

      {/* Filters */}
      <View style={styles.filterContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterList}>
          {(['ALL', 'PENDING', 'APPROVED', 'REJECTED'] as const).map((status) => (
            <TouchableOpacity
              key={status}
              style={[
                styles.filterChip,
                statusFilter === status && styles.filterChipActive,
              ]}
              onPress={() => setStatusFilter(status)}
            >
              <Text
                style={[
                  styles.filterChipText,
                  statusFilter === status && styles.filterChipTextActive,
                ]}
              >
                {status === 'ALL' ? 'All' : status}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Type Filters */}
      <View style={styles.filterContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterList}>
          {(['ALL', 'DISCOUNT', 'PENALTY', 'ADJUSTMENT', 'WAIVER', 'BONUS'] as const).map((type) => (
            <TouchableOpacity
              key={type}
              style={[
                styles.filterChip,
                typeFilter === type && styles.filterChipActive,
              ]}
              onPress={() => setTypeFilter(type)}
            >
              <Text
                style={[
                  styles.filterChipText,
                  typeFilter === type && styles.filterChipTextActive,
                ]}
              >
                {type === 'ALL' ? 'All Types' : type}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Create Button */}
      <View style={styles.createButtonContainer}>
        <TouchableOpacity
          style={styles.createButton}
          onPress={() => setShowCreateModal(true)}
        >
          <Ionicons name="add" size={20} color={colors.text.inverse} />
          <Text style={styles.createButtonText}>Create Override</Text>
        </TouchableOpacity>
      </View>

      {/* Overrides List */}
      <FlatList
        data={data?.overrides || []}
        renderItem={renderOverride}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="cash-outline" size={64} color={colors.text.tertiary} />
            <Text style={styles.emptyText}>No financial overrides found</Text>
          </View>
        }
      />

      {/* Override Detail Modal */}
      <Modal visible={selectedOverride !== null} transparent animationType="slide">
        {selectedOverride && (
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Override Details</Text>
                <TouchableOpacity onPress={() => setSelectedOverride(null)}>
                  <Ionicons name="close" size={24} color={colors.text.secondary} />
                </TouchableOpacity>
              </View>
              <ScrollView style={styles.modalBody}>
                <View style={styles.detailSection}>
                  <Text style={styles.detailLabel}>Type</Text>
                  <Text style={styles.detailValue}>{selectedOverride.type}</Text>
                </View>
                <View style={styles.detailSection}>
                  <Text style={styles.detailLabel}>Entity</Text>
                  <Text style={styles.detailValue}>
                    {selectedOverride.entityType} {selectedOverride.entityReference || `#${selectedOverride.entityId.slice(0, 8)}`}
                  </Text>
                </View>
                <View style={styles.detailSection}>
                  <Text style={styles.detailLabel}>Original Amount</Text>
                  <Text style={styles.detailValue}>${selectedOverride.originalAmount.toLocaleString()}</Text>
                </View>
                <View style={styles.detailSection}>
                  <Text style={styles.detailLabel}>Override Amount</Text>
                  <Text style={[styles.detailValue, { color: TYPE_COLORS[selectedOverride.type] }]}>
                    ${selectedOverride.overrideAmount.toLocaleString()}
                  </Text>
                </View>
                <View style={styles.detailSection}>
                  <Text style={styles.detailLabel}>Reason</Text>
                  <Text style={styles.detailValue}>{selectedOverride.reason}</Text>
                </View>
                <View style={styles.detailSection}>
                  <Text style={styles.detailLabel}>Status</Text>
                  <View style={[styles.statusBadge, { backgroundColor: STATUS_COLORS[selectedOverride.status] + '20' }]}>
                    <Text style={[styles.statusText, { color: STATUS_COLORS[selectedOverride.status] }]}>
                      {selectedOverride.status}
                    </Text>
                  </View>
                </View>
                {selectedOverride.status === 'PENDING' && (
                  <View style={styles.actionButtons}>
                    <TouchableOpacity
                      style={[styles.actionButton, styles.approveButton]}
                      onPress={() => {
                        Alert.alert('Approve Override', 'Approve this financial override?', [
                          { text: 'Cancel', style: 'cancel' },
                          {
                            text: 'Approve',
                            onPress: () => approveMutation.mutate(selectedOverride.id),
                          },
                        ]);
                      }}
                    >
                      <Ionicons name="checkmark" size={16} color={colors.text.inverse} />
                      <Text style={styles.actionButtonText}>Approve</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.actionButton, styles.rejectButton]}
                      onPress={() => {
                        Alert.prompt(
                          'Reject Override',
                          'Enter rejection reason:',
                          [
                            { text: 'Cancel', style: 'cancel' },
                            {
                              text: 'Reject',
                              onPress: (reason: any) => {
                                if (reason) {
                                  rejectMutation.mutate({ id: selectedOverride.id, reason });
                                }
                              },
                            },
                          ],
                          'plain-text'
                        );
                      }}
                    >
                      <Ionicons name="close" size={16} color={colors.text.inverse} />
                      <Text style={styles.actionButtonText}>Reject</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </ScrollView>
            </View>
          </View>
        )}
      </Modal>

      {/* Create Override Modal */}
      <Modal visible={showCreateModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Create Financial Override</Text>
              <TouchableOpacity onPress={() => setShowCreateModal(false)}>
                <Ionicons name="close" size={24} color={colors.text.secondary} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalBody}>
              <View style={styles.formSection}>
                <Text style={styles.formLabel}>Type</Text>
                <View style={styles.typeSelector}>
                  {(['DISCOUNT', 'PENALTY', 'ADJUSTMENT', 'WAIVER', 'BONUS'] as OverrideType[]).map((type) => (
                    <TouchableOpacity
                      key={type}
                      style={[
                        styles.typeOption,
                        newOverride.type === type && styles.typeOptionActive,
                        { borderColor: TYPE_COLORS[type] },
                      ]}
                      onPress={() => setNewOverride({ ...newOverride, type })}
                    >
                      <Text
                        style={[
                          styles.typeOptionText,
                          newOverride.type === type && { color: TYPE_COLORS[type] },
                        ]}
                      >
                        {type}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
              <View style={styles.formSection}>
                <Text style={styles.formLabel}>Entity Type</Text>
                <View style={styles.typeSelector}>
                  {(['PAYMENT', 'COMMISSION', 'SETTLEMENT', 'INVOICE'] as const).map((entityType) => (
                    <TouchableOpacity
                      key={entityType}
                      style={[
                        styles.typeOption,
                        newOverride.entityType === entityType && styles.typeOptionActive,
                      ]}
                      onPress={() => setNewOverride({ ...newOverride, entityType })}
                    >
                      <Text
                        style={[
                          styles.typeOptionText,
                          newOverride.entityType === entityType && { color: colors.primary.DEFAULT },
                        ]}
                      >
                        {entityType}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
              <View style={styles.formSection}>
                <Text style={styles.formLabel}>Entity ID</Text>
                <TextInput
                  style={styles.formInput}
                  placeholder="Enter entity ID..."
                  placeholderTextColor={colors.text.tertiary}
                  value={newOverride.entityId}
                  onChangeText={(text) => setNewOverride({ ...newOverride, entityId: text })}
                />
              </View>
              <View style={styles.formSection}>
                <Text style={styles.formLabel}>Original Amount</Text>
                <TextInput
                  style={styles.formInput}
                  placeholder="0.00"
                  placeholderTextColor={colors.text.tertiary}
                  value={newOverride.originalAmount}
                  onChangeText={(text) => setNewOverride({ ...newOverride, originalAmount: text })}
                  keyboardType="numeric"
                />
              </View>
              <View style={styles.formSection}>
                <Text style={styles.formLabel}>Override Amount</Text>
                <TextInput
                  style={styles.formInput}
                  placeholder="0.00"
                  placeholderTextColor={colors.text.tertiary}
                  value={newOverride.overrideAmount}
                  onChangeText={(text) => setNewOverride({ ...newOverride, overrideAmount: text })}
                  keyboardType="numeric"
                />
              </View>
              <View style={styles.formSection}>
                <Text style={styles.formLabel}>Reason (required)</Text>
                <TextInput
                  style={[styles.formInput, styles.formTextArea]}
                  placeholder="Enter reason for override..."
                  placeholderTextColor={colors.text.tertiary}
                  value={newOverride.reason}
                  onChangeText={(text) => setNewOverride({ ...newOverride, reason: text })}
                  multiline
                  numberOfLines={3}
                />
              </View>
              <TouchableOpacity
                style={[styles.actionButton, styles.approveButton, { marginTop: spacing.md }]}
                onPress={() => {
                  if (!newOverride.entityId || !newOverride.originalAmount || !newOverride.overrideAmount || !newOverride.reason) {
                    Alert.alert('Error', 'Please fill all required fields');
                    return;
                  }
                  createMutation.mutate();
                }}
                disabled={createMutation.isPending}
              >
                <Ionicons name="checkmark" size={16} color={colors.text.inverse} />
                <Text style={styles.actionButtonText}>Create Override</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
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
    gap: spacing.md,
  },
  loadingText: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
    marginTop: spacing.md,
  },
  errorText: {
    fontSize: typography.fontSize.base,
    color: colors.status.error,
    marginTop: spacing.md,
  },
  retryButton: {
    marginTop: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    backgroundColor: colors.primary.DEFAULT,
    borderRadius: 8,
  },
  retryText: {
    color: colors.text.inverse,
    fontWeight: typography.fontWeight.semibold,
  },
  statsContainer: {
    backgroundColor: colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
    paddingVertical: spacing.sm,
  },
  statsList: {
    paddingHorizontal: spacing.base,
    gap: spacing.sm,
  },
  statCard: {
    backgroundColor: colors.background.secondary,
    borderRadius: 8,
    padding: spacing.md,
    minWidth: 100,
    alignItems: 'center',
    marginRight: spacing.sm,
  },
  statValue: {
    fontSize: typography.fontSize['2xl'],
    fontWeight: typography.fontWeight.bold,
    color: colors.primary.DEFAULT,
  },
  statLabel: {
    fontSize: typography.fontSize.xs,
    color: colors.text.secondary,
    marginTop: spacing.xs,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.primary,
    margin: spacing.base,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border.light,
    gap: spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
  },
  filterContainer: {
    backgroundColor: colors.background.primary,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  filterList: {
    paddingHorizontal: spacing.base,
    gap: spacing.sm,
  },
  filterChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 20,
    backgroundColor: colors.background.secondary,
    borderWidth: 1,
    borderColor: colors.border.light,
    marginRight: spacing.sm,
  },
  filterChipActive: {
    backgroundColor: colors.primary.DEFAULT + '20',
    borderColor: colors.primary.DEFAULT,
  },
  filterChipText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  filterChipTextActive: {
    color: colors.primary.DEFAULT,
    fontWeight: typography.fontWeight.semibold,
  },
  createButtonContainer: {
    padding: spacing.base,
    backgroundColor: colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary.DEFAULT,
    padding: spacing.md,
    borderRadius: 8,
    gap: spacing.sm,
  },
  createButtonText: {
    color: colors.text.inverse,
    fontWeight: typography.fontWeight.semibold,
    fontSize: typography.fontSize.base,
  },
  listContent: {
    padding: spacing.base,
  },
  overrideCard: {
    backgroundColor: colors.background.primary,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.sm,
    ...shadows.sm,
  },
  overrideHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  overrideInfo: {
    flex: 1,
  },
  overrideType: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  overrideEntity: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  statusBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 12,
  },
  statusText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.semibold,
    textTransform: 'uppercase',
  },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
    paddingVertical: spacing.sm,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.border.light,
  },
  amountItem: {
    flex: 1,
    alignItems: 'center',
  },
  amountLabel: {
    fontSize: typography.fontSize.xs,
    color: colors.text.tertiary,
    marginBottom: spacing.xs,
  },
  amountValue: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  reasonText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  createdByText: {
    fontSize: typography.fontSize.xs,
    color: colors.text.tertiary,
  },
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: spacing['3xl'],
  },
  emptyText: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
    marginTop: spacing.md,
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
    padding: spacing.base,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  modalTitle: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  modalBody: {
    padding: spacing.base,
  },
  detailSection: {
    marginBottom: spacing.md,
  },
  detailLabel: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  detailValue: {
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.md,
    borderRadius: 8,
    gap: spacing.xs,
  },
  approveButton: {
    backgroundColor: colors.status.success,
  },
  rejectButton: {
    backgroundColor: colors.status.error,
  },
  actionButtonText: {
    color: colors.text.inverse,
    fontWeight: typography.fontWeight.semibold,
  },
  formSection: {
    marginBottom: spacing.md,
  },
  formLabel: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.secondary,
    marginBottom: spacing.sm,
  },
  formInput: {
    backgroundColor: colors.background.secondary,
    borderRadius: 8,
    padding: spacing.md,
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  formTextArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  typeSelector: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  typeOption: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border.light,
    backgroundColor: colors.background.secondary,
  },
  typeOptionActive: {
    backgroundColor: colors.primary.DEFAULT + '20',
  },
  typeOptionText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
});
