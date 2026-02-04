/**
 * Admin App - Patient Detail View
 */

import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal, TextInput, Alert, RefreshControl } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { patientsService, Case, CaseStatus, MedicalDataAccess } from '@/services/api/patients';
import { colors, spacing, typography, shadows } from '@/theme';

const CASE_STATUSES: Array<{ value: CaseStatus; label: string; color: string }> = [
  { value: 'NEW', label: 'New', color: colors.status.info },
  { value: 'REVIEW', label: 'Review', color: colors.status.warning },
  { value: 'QUOTE_SHARED', label: 'Quote Shared', color: colors.primary.DEFAULT },
  { value: 'TREATMENT', label: 'Treatment', color: colors.status.success },
  { value: 'COMPLETED', label: 'Completed', color: colors.text.tertiary },
  { value: 'CLOSED', label: 'Closed', color: colors.text.tertiary },
  { value: 'CANCELLED', label: 'Cancelled', color: colors.status.error },
];

export default function PatientDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [refreshing, setRefreshing] = useState(false);
  const [showCreateCaseModal, setShowCreateCaseModal] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState<Case | null>(null);
  const [showActionModal, setShowActionModal] = useState<{ case: Case; action: 'lock' | 'pause' | 'cancel' } | null>(null);
  const [showMergeModal, setShowMergeModal] = useState(false);
  const [showBulkActionModal, setShowBulkActionModal] = useState(false);
  const [selectedCases, setSelectedCases] = useState<Set<string>>(new Set());
  const [mergeTargetCaseId, setMergeTargetCaseId] = useState<string>('');
  const [mergeReason, setMergeReason] = useState('');
  const [bulkAction, setBulkAction] = useState<'assign' | 'status' | 'lock' | 'unlock' | 'pause' | 'resume' | 'cancel'>('status');
  const [bulkActionData, setBulkActionData] = useState<any>({});
  const [bulkActionReason, setBulkActionReason] = useState('');
  const [actionReason, setActionReason] = useState('');
  const [newCaseTreatment, setNewCaseTreatment] = useState('');
  const [statusJustification, setStatusJustification] = useState('');

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['admin-patient', id],
    queryFn: () => patientsService.getById(id!),
  });

  const updateCaseMutation = useMutation({
    mutationFn: ({ caseId, updates }: { caseId: string; updates: any }) =>
      patientsService.updateCase(caseId, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-patient', id] });
      setShowStatusModal(null);
      setStatusJustification('');
      Alert.alert('Success', 'Case updated successfully');
    },
  });

  const caseActionMutation = useMutation({
    mutationFn: ({ caseId, action, reason }: { caseId: string; action: 'lock' | 'pause' | 'cancel'; reason: string }) => {
      switch (action) {
        case 'lock':
          return patientsService.lockCase(caseId, reason);
        case 'pause':
          return patientsService.pauseCase(caseId, reason);
        case 'cancel':
          return patientsService.cancelCase(caseId, reason);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-patient', id] });
      setShowActionModal(null);
      setActionReason('');
      Alert.alert('Success', 'Case action completed');
    },
  });

  const createCaseMutation = useMutation({
    mutationFn: (caseData: { treatmentType: string }) =>
      patientsService.createCase(id!, caseData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-patient', id] });
      setShowCreateCaseModal(false);
      setNewCaseTreatment('');
      Alert.alert('Success', 'Case created successfully');
    },
  });

  const mergeCasesMutation = useMutation({
    mutationFn: (data: { sourceCaseIds: string[]; targetCaseId: string; reason: string }) =>
      patientsService.mergeCases(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-patient', id] });
      setShowMergeModal(false);
      setSelectedCases(new Set());
      setMergeTargetCaseId('');
      setMergeReason('');
      Alert.alert('Success', 'Cases merged successfully');
    },
    onError: (error: any) => {
      Alert.alert('Error', error.message || 'Failed to merge cases');
    },
  });

  const bulkActionMutation = useMutation({
    mutationFn: (data: {
      caseIds: string[];
      action: 'assign' | 'status' | 'lock' | 'unlock' | 'pause' | 'resume' | 'cancel';
      reason?: string;
      data?: any;
    }) => patientsService.bulkAction(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-patient', id] });
      setShowBulkActionModal(false);
      setSelectedCases(new Set());
      setBulkActionReason('');
      Alert.alert('Success', 'Bulk action completed successfully');
    },
    onError: (error: any) => {
      Alert.alert('Error', error.message || 'Failed to perform bulk action');
    },
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const patient = data?.patient;
  const medicalAccess = data?.medicalDataAccess;

  if (isLoading && !patient) {
    return (
      <View style={styles.center}>
        <Text style={styles.loadingText}>Loading patient...</Text>
      </View>
    );
  }

  if (!patient) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>Patient not found</Text>
      </View>
    );
  }

  const activeCases = patient.cases?.filter(c => !c.isCancelled && c.status !== 'CLOSED') || [];
  const pastCases = patient.cases?.filter(c => c.isCancelled || c.status === 'CLOSED') || [];

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      {/* Patient Profile */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Patient Profile</Text>
        <View style={styles.profileCard}>
          <View style={styles.profileRow}>
            <Text style={styles.profileLabel}>Anonymized ID:</Text>
            <Text style={styles.profileValue}>{patient.anonymizedId}</Text>
          </View>
          <View style={styles.profileRow}>
            <Text style={styles.profileLabel}>Country:</Text>
            <Text style={styles.profileValue}>{patient.country}</Text>
          </View>
          <View style={styles.profileRow}>
            <Text style={styles.profileLabel}>Language:</Text>
            <Text style={styles.profileValue}>{patient.language.toUpperCase()}</Text>
          </View>
          <View style={styles.profileRow}>
            <Text style={styles.profileLabel}>Consent Status:</Text>
            <View style={[styles.statusBadge, { backgroundColor: patient.consentAccepted ? colors.status.success + '20' : colors.status.error + '20' }]}>
              <Text style={[styles.statusText, { color: patient.consentAccepted ? colors.status.success : colors.status.error }]}>
                {patient.consentAccepted ? 'Accepted' : 'Pending'}
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* Consent & Legal Acceptance */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Consent & Legal Acceptance</Text>
        <View style={styles.consentCard}>
          {Object.entries(patient.legalAcceptance).map(([key, value]) => {
            if (key === 'acceptedAt') return null;
            return (
              <View key={key} style={styles.consentItem}>
                <Ionicons
                  name={value ? 'checkmark-circle' : 'close-circle'}
                  size={20}
                  color={value ? colors.status.success : colors.status.error}
                />
                <Text style={styles.consentItemText}>
                  {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                </Text>
              </View>
            );
          })}
          <Text style={styles.consentDate}>
            Accepted: {new Date(patient.legalAcceptance.acceptedAt).toLocaleDateString()}
          </Text>
        </View>
      </View>

      {/* Medical Data Control */}
      {medicalAccess && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Medical Data Control</Text>
          <View style={styles.medicalCard}>
            <View style={styles.medicalRow}>
              <Text style={styles.medicalLabel}>Report Access:</Text>
              <View style={styles.permissionsList}>
                <Text style={styles.permissionItem}>
                  View: {medicalAccess.reportAccessPermissions.canViewReports ? '✓' : '✗'}
                </Text>
                <Text style={styles.permissionItem}>
                  Download: {medicalAccess.reportAccessPermissions.canDownloadReports ? '✓' : '✗'}
                </Text>
                <Text style={styles.permissionItem}>
                  Share: {medicalAccess.reportAccessPermissions.canShareReports ? '✓' : '✗'}
                </Text>
              </View>
            </View>
            <View style={styles.medicalRow}>
              <Text style={styles.medicalLabel}>Medical Disclaimer:</Text>
              <Text style={styles.medicalValue}>
                {medicalAccess.medicalDisclaimerEnforced ? 'Enforced' : 'Not Enforced'}
              </Text>
            </View>
            <View style={styles.medicalRow}>
              <Text style={styles.medicalLabel}>Data Sharing Consent:</Text>
              <Text style={styles.medicalValue}>
                {medicalAccess.dataSharingConsent.consented ? 'Consented' : 'Not Consented'}
              </Text>
              {medicalAccess.dataSharingConsent.consentedAt && (
                <Text style={styles.medicalDate}>
                  {new Date(medicalAccess.dataSharingConsent.consentedAt).toLocaleDateString()}
                </Text>
              )}
            </View>
          </View>
        </View>
      )}

      {/* Active Cases */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Active Cases ({activeCases.length})</Text>
          <View style={styles.sectionActions}>
            {selectedCases.size > 0 && (
              <>
                <TouchableOpacity
                  style={[styles.actionButton, styles.mergeButton]}
                  onPress={() => {
                    if (selectedCases.size >= 2) {
                      setShowMergeModal(true);
                    } else {
                      Alert.alert('Error', 'Please select at least 2 cases to merge');
                    }
                  }}
                >
                  <Ionicons name="git-merge" size={16} color="#fff" />
                  <Text style={styles.actionButtonText}>Merge</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.actionButton, styles.bulkButton]}
                  onPress={() => setShowBulkActionModal(true)}
                >
                  <Ionicons name="layers" size={16} color="#fff" />
                  <Text style={styles.actionButtonText}>Bulk Action</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.actionButton, styles.clearButton]}
                  onPress={() => setSelectedCases(new Set())}
                >
                  <Text style={styles.actionButtonText}>Clear</Text>
                </TouchableOpacity>
              </>
            )}
            <TouchableOpacity
              style={styles.addButton}
              onPress={() => setShowCreateCaseModal(true)}
            >
              <Ionicons name="add" size={20} color={colors.text.inverse} />
              <Text style={styles.addButtonText}>New Case</Text>
            </TouchableOpacity>
          </View>
        </View>
        {activeCases.map((caseItem) => (
          <CaseCard
            key={caseItem.id}
            caseItem={caseItem}
            isSelected={selectedCases.has(caseItem.id)}
            onSelect={(selected) => {
              const newSelected = new Set(selectedCases);
              if (selected) {
                newSelected.add(caseItem.id);
              } else {
                newSelected.delete(caseItem.id);
              }
              setSelectedCases(newSelected);
            }}
            onStatusChange={() => setShowStatusModal(caseItem)}
            onAction={(action) => setShowActionModal({ case: caseItem, action })}
            onViewTimeline={() => router.push(`/(pages)/cases/${caseItem.id}/timeline`)}
          />
        ))}
      </View>

      {/* Past Cases */}
      {pastCases.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Past Cases ({pastCases.length})</Text>
          {pastCases.map((caseItem) => (
            <CaseCard
              key={caseItem.id}
              caseItem={caseItem}
              isSelected={selectedCases.has(caseItem.id)}
              onSelect={(selected) => {
                const newSelected = new Set(selectedCases);
                if (selected) {
                  newSelected.add(caseItem.id);
                } else {
                  newSelected.delete(caseItem.id);
                }
                setSelectedCases(newSelected);
              }}
              onStatusChange={() => setShowStatusModal(caseItem)}
              onAction={(action) => setShowActionModal({ case: caseItem, action })}
              onViewTimeline={() => router.push(`/(pages)/cases/${caseItem.id}/timeline`)}
            />
          ))}
        </View>
      )}

      {/* Create Case Modal */}
      <Modal visible={showCreateCaseModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Create New Case</Text>
              <TouchableOpacity onPress={() => setShowCreateCaseModal(false)}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            <TextInput
              style={styles.modalInput}
              placeholder="Treatment Type"
              placeholderTextColor={colors.text.tertiary}
              value={newCaseTreatment}
              onChangeText={setNewCaseTreatment}
            />
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonSecondary]}
                onPress={() => setShowCreateCaseModal(false)}
              >
                <Text style={styles.modalButtonTextSecondary}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonPrimary]}
                onPress={() => {
                  if (newCaseTreatment) {
                    createCaseMutation.mutate({ treatmentType: newCaseTreatment });
                  }
                }}
                disabled={!newCaseTreatment || createCaseMutation.isPending}
              >
                <Text style={styles.modalButtonTextPrimary}>Create</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Status Change Modal */}
      {showStatusModal && (
        <Modal visible={true} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Change Case Status</Text>
                <TouchableOpacity onPress={() => setShowStatusModal(null)}>
                  <Ionicons name="close" size={24} color={colors.text.primary} />
                </TouchableOpacity>
              </View>
              <Text style={styles.modalLabel}>New Status:</Text>
              <View style={styles.statusOptions}>
                {CASE_STATUSES.map((status) => (
                  <TouchableOpacity
                    key={status.value}
                    style={[
                      styles.statusOption,
                      showStatusModal.status === status.value && styles.statusOptionSelected,
                    ]}
                    onPress={() => {
                      updateCaseMutation.mutate({
                        caseId: showStatusModal.id,
                        updates: {
                          status: status.value,
                          justification: statusJustification,
                        },
                      });
                    }}
                  >
                    <Text style={styles.statusOptionText}>{status.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>
              <TextInput
                style={styles.modalTextArea}
                placeholder="Justification (required)"
                placeholderTextColor={colors.text.tertiary}
                value={statusJustification}
                onChangeText={setStatusJustification}
                multiline
                numberOfLines={3}
              />
              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={[styles.modalButton, styles.modalButtonSecondary]}
                  onPress={() => {
                    setShowStatusModal(null);
                    setStatusJustification('');
                  }}
                >
                  <Text style={styles.modalButtonTextSecondary}>Cancel</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      )}

      {/* Action Modal (Lock/Pause/Cancel) */}
      {showActionModal && (
        <Modal visible={true} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>
                  {showActionModal.action.charAt(0).toUpperCase() + showActionModal.action.slice(1)} Case
                </Text>
                <TouchableOpacity onPress={() => setShowActionModal(null)}>
                  <Ionicons name="close" size={24} color={colors.text.primary} />
                </TouchableOpacity>
              </View>
              <Text style={styles.modalLabel}>Reason (required):</Text>
              <TextInput
                style={styles.modalTextArea}
                placeholder="Enter reason..."
                placeholderTextColor={colors.text.tertiary}
                value={actionReason}
                onChangeText={setActionReason}
                multiline
                numberOfLines={3}
              />
              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={[styles.modalButton, styles.modalButtonSecondary]}
                  onPress={() => {
                    setShowActionModal(null);
                    setActionReason('');
                  }}
                >
                  <Text style={styles.modalButtonTextSecondary}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalButton, styles.modalButtonPrimary]}
                  onPress={() => {
                    if (actionReason) {
                      caseActionMutation.mutate({
                        caseId: showActionModal.case.id,
                        action: showActionModal.action,
                        reason: actionReason,
                      });
                    }
                  }}
                  disabled={!actionReason || caseActionMutation.isPending}
                >
                  <Text style={styles.modalButtonTextPrimary}>Confirm</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      )}
    </ScrollView>
  );
}

function CaseCard({
  caseItem,
  isSelected,
  onSelect,
  onStatusChange,
  onAction,
  onViewTimeline,
}: {
  caseItem: Case;
  isSelected?: boolean;
  onSelect?: (selected: boolean) => void;
  onStatusChange: () => void;
  onAction: (action: 'lock' | 'pause' | 'cancel') => void;
  onViewTimeline: () => void;
}) {
  const status = CASE_STATUSES.find(s => s.value === caseItem.status);

  return (
    <TouchableOpacity
      style={[styles.caseCard, isSelected && styles.caseCardSelected]}
      onLongPress={() => onSelect?.(!isSelected)}
      activeOpacity={0.7}
    >
      {onSelect && (
        <TouchableOpacity
          style={styles.checkbox}
          onPress={() => onSelect(!isSelected)}
        >
          <Ionicons
            name={isSelected ? 'checkbox' : 'square-outline'}
            size={24}
            color={isSelected ? colors.primary.DEFAULT : colors.text.tertiary}
          />
        </TouchableOpacity>
      )}
      <View style={styles.caseHeader}>
        <View>
          <Text style={styles.caseId}>Case #{caseItem.id.substring(0, 8)}</Text>
          <Text style={styles.caseTreatment}>{caseItem.treatmentType}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: (status?.color || colors.text.tertiary) + '20' }]}>
          <Text style={[styles.statusText, { color: status?.color || colors.text.tertiary }]}>
            {status?.label || caseItem.status}
          </Text>
        </View>
      </View>

      {caseItem.caseManager && (
        <View style={styles.caseManager}>
          <Ionicons name="person" size={16} color={colors.text.secondary} />
          <Text style={styles.caseManagerText}>{caseItem.caseManager.name}</Text>
        </View>
      )}

      <View style={styles.caseFlags}>
        {caseItem.isLocked && (
          <View style={[styles.flag, { backgroundColor: colors.status.error + '20' }]}>
            <Ionicons name="lock-closed" size={14} color={colors.status.error} />
            <Text style={[styles.flagText, { color: colors.status.error }]}>Locked</Text>
          </View>
        )}
        {caseItem.isPaused && (
          <View style={[styles.flag, { backgroundColor: colors.status.warning + '20' }]}>
            <Ionicons name="pause" size={14} color={colors.status.warning} />
            <Text style={[styles.flagText, { color: colors.status.warning }]}>Paused</Text>
          </View>
        )}
        {caseItem.isCancelled && (
          <View style={[styles.flag, { backgroundColor: colors.status.error + '20' }]}>
            <Ionicons name="close-circle" size={14} color={colors.status.error} />
            <Text style={[styles.flagText, { color: colors.status.error }]}>Cancelled</Text>
          </View>
        )}
      </View>

      <View style={styles.caseActions}>
        <TouchableOpacity style={styles.caseActionButton} onPress={onStatusChange}>
          <Ionicons name="swap-horizontal" size={16} color={colors.primary.DEFAULT} />
          <Text style={styles.caseActionText}>Change Status</Text>
        </TouchableOpacity>
        {!caseItem.isLocked && (
          <TouchableOpacity style={styles.caseActionButton} onPress={() => onAction('lock')}>
            <Ionicons name="lock-closed" size={16} color={colors.status.warning} />
            <Text style={styles.caseActionText}>Lock</Text>
          </TouchableOpacity>
        )}
        {!caseItem.isPaused && !caseItem.isCancelled && (
          <TouchableOpacity style={styles.caseActionButton} onPress={() => onAction('pause')}>
            <Ionicons name="pause" size={16} color={colors.status.warning} />
            <Text style={styles.caseActionText}>Pause</Text>
          </TouchableOpacity>
        )}
        {!caseItem.isCancelled && (
          <TouchableOpacity style={styles.caseActionButton} onPress={() => onAction('cancel')}>
            <Ionicons name="close-circle" size={16} color={colors.status.error} />
            <Text style={styles.caseActionText}>Cancel</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity style={styles.caseActionButton} onPress={onViewTimeline}>
          <Ionicons name="time" size={16} color={colors.status.info} />
          <Text style={styles.caseActionText}>Timeline</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
  },
  errorText: {
    fontSize: typography.fontSize.base,
    color: colors.status.error,
  },
  section: {
    padding: spacing.m,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.m,
    flexWrap: 'wrap',
    gap: spacing.s,
  },
  sectionActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s,
    flexWrap: 'wrap',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.s,
    paddingVertical: spacing.xs,
    borderRadius: 8,
    gap: spacing.xs,
  },
  mergeButton: {
    backgroundColor: colors.status.info,
  },
  bulkButton: {
    backgroundColor: colors.primary.DEFAULT,
  },
  clearButton: {
    backgroundColor: colors.text.tertiary,
  },
  actionButtonText: {
    fontSize: typography.fontSize.xs,
    color: '#fff',
    fontWeight: typography.fontWeight.medium,
  },
  sectionTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.m,
  },
  profileCard: {
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    padding: spacing.m,
    ...shadows.md,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  profileRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.s,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  profileLabel: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
  },
  profileValue: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.primary,
  },
  consentCard: {
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    padding: spacing.m,
    ...shadows.md,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  consentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.s,
    gap: spacing.s,
  },
  consentItemText: {
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
  },
  consentDate: {
    fontSize: typography.fontSize.sm,
    color: colors.text.tertiary,
    marginTop: spacing.s,
  },
  medicalCard: {
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    padding: spacing.m,
    ...shadows.md,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  medicalRow: {
    marginBottom: spacing.m,
  },
  medicalLabel: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  medicalValue: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
  },
  medicalDate: {
    fontSize: typography.fontSize.sm,
    color: colors.text.tertiary,
    marginTop: spacing.xs,
  },
  permissionsList: {
    gap: spacing.xs,
  },
  permissionItem: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  caseCard: {
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    padding: spacing.m,
    marginBottom: spacing.m,
    ...shadows.md,
    borderWidth: 1,
    borderColor: colors.border.light,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  caseCardSelected: {
    borderColor: colors.primary.DEFAULT,
    borderWidth: 2,
    backgroundColor: colors.primary.DEFAULT + '10',
  },
  checkbox: {
    marginRight: spacing.s,
    marginTop: spacing.xs,
  },
  caseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.s,
    flex: 1,
  },
  caseId: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  caseTreatment: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  statusBadge: {
    paddingHorizontal: spacing.s,
    paddingVertical: spacing.xs,
    borderRadius: 8,
  },
  statusText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.semibold,
    textTransform: 'uppercase',
  },
  caseManager: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginBottom: spacing.s,
  },
  caseManagerText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  caseFlags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.s,
    marginBottom: spacing.m,
  },
  flag: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.s,
    paddingVertical: spacing.xs,
    borderRadius: 6,
    gap: spacing.xs,
  },
  flagText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.medium,
  },
  caseActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.s,
    paddingTop: spacing.m,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  caseActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.primary,
    paddingHorizontal: spacing.s,
    paddingVertical: spacing.xs,
    borderRadius: 8,
    gap: spacing.xs,
  },
  caseActionText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.primary,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary.DEFAULT,
    paddingHorizontal: spacing.m,
    paddingVertical: spacing.s,
    borderRadius: 8,
    gap: spacing.xs,
  },
  addButtonText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.inverse,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: colors.background.secondary,
    borderRadius: 16,
    padding: spacing.xl,
    width: '90%',
    maxWidth: 400,
    ...shadows.xl,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.m,
  },
  modalTitle: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  modalLabel: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.primary,
    marginBottom: spacing.s,
  },
  modalInput: {
    backgroundColor: colors.background.primary,
    borderRadius: 8,
    padding: spacing.m,
    color: colors.text.primary,
    fontSize: typography.fontSize.base,
    marginBottom: spacing.m,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  modalTextArea: {
    backgroundColor: colors.background.primary,
    borderRadius: 8,
    padding: spacing.m,
    color: colors.text.primary,
    fontSize: typography.fontSize.base,
    marginBottom: spacing.m,
    borderWidth: 1,
    borderColor: colors.border.light,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  statusOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.s,
    marginBottom: spacing.m,
  },
  statusOption: {
    paddingHorizontal: spacing.m,
    paddingVertical: spacing.s,
    borderRadius: 8,
    backgroundColor: colors.background.primary,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  statusOptionSelected: {
    borderColor: colors.primary.DEFAULT,
    backgroundColor: colors.primary.DEFAULT + '20',
  },
  statusOptionText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.primary,
  },
  modalActions: {
    flexDirection: 'row',
    gap: spacing.m,
  },
  modalButton: {
    flex: 1,
    padding: spacing.m,
    borderRadius: 8,
    alignItems: 'center',
  },
  modalButtonPrimary: {
    backgroundColor: colors.primary.DEFAULT,
  },
  modalButtonSecondary: {
    backgroundColor: colors.background.primary,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  modalButtonTextPrimary: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.inverse,
  },
  modalButtonTextSecondary: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.primary,
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  modalHint: {
    fontSize: typography.fontSize.xs,
    color: colors.text.tertiary,
    marginTop: spacing.s,
    fontStyle: 'italic',
  },
  caseSelectionList: {
    maxHeight: 200,
    marginBottom: spacing.m,
  },
  caseSelectionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.m,
    backgroundColor: colors.background.primary,
    borderRadius: 8,
    marginBottom: spacing.s,
    gap: spacing.s,
  },
  caseSelectionItemSelected: {
    backgroundColor: colors.primary.DEFAULT + '20',
    borderWidth: 1,
    borderColor: colors.primary.DEFAULT,
  },
  caseSelectionText: {
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
    flex: 1,
  },
  actionOptions: {
    gap: spacing.s,
    marginBottom: spacing.m,
  },
  actionOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.m,
    backgroundColor: colors.background.primary,
    borderRadius: 8,
    gap: spacing.s,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  actionOptionSelected: {
    backgroundColor: colors.primary.DEFAULT + '20',
    borderColor: colors.primary.DEFAULT,
  },
  actionOptionText: {
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
    flex: 1,
  },
  actionOptionTextSelected: {
    color: colors.primary.DEFAULT,
    fontWeight: typography.fontWeight.medium,
  },
});
