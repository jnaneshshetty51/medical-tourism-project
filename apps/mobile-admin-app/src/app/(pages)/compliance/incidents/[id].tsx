/**
 * Admin App - Incident Detail & Investigation Screen
 */

import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal, TextInput, Alert, RefreshControl } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { complianceService, Incident, IncidentStatus, InvestigationNote, IncidentResolution } from '../../../../services/api/compliance';
import { colors, spacing, typography, shadows } from '../../../../theme';

const SEVERITY_COLORS: Record<string, string> = {
  CRITICAL: colors.status.error,
  HIGH: colors.status.warning,
  MEDIUM: colors.status.info,
  LOW: colors.text.secondary,
};

export default function IncidentDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [refreshing, setRefreshing] = useState(false);
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [showResolveModal, setShowResolveModal] = useState(false);
  const [investigationNote, setInvestigationNote] = useState('');
  const [resolutionData, setResolutionData] = useState({
    resolutionType: 'RESOLVED' as IncidentResolution['resolutionType'],
    resolutionDetails: '',
    followUpRequired: false,
    followUpDate: '',
  });

  const { data: incident, isLoading, refetch } = useQuery({
    queryKey: ['admin-incident', id],
    queryFn: () => complianceService.getIncidentById(id!),
  });

  const addNoteMutation = useMutation({
    mutationFn: (note: string) => complianceService.addInvestigationNote(id!, note),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-incident', id] });
      setShowNoteModal(false);
      setInvestigationNote('');
      Alert.alert('Success', 'Investigation note added');
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ status, notes }: { status: IncidentStatus; notes?: string }) =>
      complianceService.updateIncidentStatus(id!, status, notes),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-incident', id] });
      Alert.alert('Success', 'Incident status updated');
    },
  });

  const resolveMutation = useMutation({
    mutationFn: (resolution: any) => complianceService.resolveIncident(id!, resolution),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-incident', id] });
      queryClient.invalidateQueries({ queryKey: ['admin-incidents'] });
      setShowResolveModal(false);
      setResolutionData({
        resolutionType: 'RESOLVED',
        resolutionDetails: '',
        followUpRequired: false,
        followUpDate: '',
      });
      Alert.alert('Success', 'Incident resolved');
    },
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  if (isLoading && !incident) {
    return (
      <View style={styles.center}>
        <Text style={styles.loadingText}>Loading incident...</Text>
      </View>
    );
  }

  if (!incident) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>Incident not found</Text>
      </View>
    );
  }

  const severityColor = SEVERITY_COLORS[incident.severity] || colors.text.tertiary;
  const canResolve = incident.status !== 'RESOLVED' && incident.status !== 'CLOSED';

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      {/* Incident Header */}
      <View style={styles.header}>
        <View style={styles.headerInfo}>
          <Text style={styles.title}>{incident.title}</Text>
          <Text style={styles.subtitle}>{incident.type.replace(/_/g, ' ')}</Text>
        </View>
        <View style={[styles.severityBadge, { backgroundColor: severityColor + '20' }]}>
          <Text style={[styles.severityText, { color: severityColor }]}>
            {incident.severity}
          </Text>
        </View>
      </View>

      {/* Incident Details */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Incident Details</Text>
        <View style={styles.detailsCard}>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Status:</Text>
            <View style={[styles.statusBadge, {
              backgroundColor: (incident.status === 'RESOLVED' ? colors.status.success :
                incident.status === 'INVESTIGATING' ? colors.status.warning :
                incident.status === 'CLOSED' ? colors.text.tertiary :
                colors.status.info) + '20'
            }]}>
              <Text style={[styles.statusText, {
                color: incident.status === 'RESOLVED' ? colors.status.success :
                  incident.status === 'INVESTIGATING' ? colors.status.warning :
                  incident.status === 'CLOSED' ? colors.text.tertiary :
                  colors.status.info
              }]}>
                {incident.status}
              </Text>
            </View>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Description:</Text>
            <Text style={styles.detailValue}>{incident.description}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Reported By:</Text>
            <Text style={styles.detailValue}>{incident.reportedBy}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Reported At:</Text>
            <Text style={styles.detailValue}>
              {new Date(incident.reportedAt).toLocaleString()}
            </Text>
          </View>
          {incident.caseId && (
            <TouchableOpacity
              style={styles.linkRow}
              onPress={() => router.push(`/(pages)/cases/${incident.caseId}` as any)}
            >
              <Ionicons name="folder-open" size={16} color={colors.primary.DEFAULT} />
              <Text style={styles.linkText}>Case: {incident.caseId.substring(0, 8)}</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Status Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Status Management</Text>
        <View style={styles.actionsContainer}>
          {incident.status === 'REPORTED' && (
            <TouchableOpacity
              style={[styles.actionButton, styles.investigateButton]}
              onPress={() => {
                updateStatusMutation.mutate({ status: 'INVESTIGATING' });
              }}
            >
              <Ionicons name="search" size={16} color={colors.text.inverse} />
              <Text style={styles.actionButtonText}>Start Investigation</Text>
            </TouchableOpacity>
          )}
          {incident.status === 'INVESTIGATING' && (
            <TouchableOpacity
              style={[styles.actionButton, styles.escalateButton]}
              onPress={() => {
                Alert.alert('Escalate Incident', 'Escalate this incident?', [
                  { text: 'Cancel', style: 'cancel' },
                  {
                    text: 'Escalate',
                    onPress: () => updateStatusMutation.mutate({ status: 'ESCALATED' }),
                  },
                ]);
              }}
            >
              <Ionicons name="arrow-up" size={16} color={colors.text.inverse} />
              <Text style={styles.actionButtonText}>Escalate</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Investigation Notes */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Investigation Notes</Text>
          {incident.status === 'INVESTIGATING' && (
            <TouchableOpacity
              style={styles.addButton}
              onPress={() => setShowNoteModal(true)}
            >
              <Ionicons name="add" size={16} color={colors.text.inverse} />
              <Text style={styles.addButtonText}>Add Note</Text>
            </TouchableOpacity>
          )}
        </View>
        {incident.investigationNotes && incident.investigationNotes.length > 0 ? (
          <View style={styles.notesContainer}>
            {incident.investigationNotes.map((note) => (
              <View key={note.id} style={styles.noteItem}>
                <View style={styles.noteHeader}>
                  <Text style={styles.noteAuthor}>{note.addedBy}</Text>
                  <Text style={styles.noteTime}>
                    {new Date(note.addedAt).toLocaleString()}
                  </Text>
                </View>
                <Text style={styles.noteText}>{note.note}</Text>
              </View>
            ))}
          </View>
        ) : (
          <View style={styles.emptyNotes}>
            <Ionicons name="document-text-outline" size={48} color={colors.text.tertiary} />
            <Text style={styles.emptyNotesText}>No investigation notes yet</Text>
          </View>
        )}
      </View>

      {/* Resolution */}
      {incident.resolution ? (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Resolution</Text>
          <View style={styles.resolutionCard}>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Resolution Type:</Text>
              <Text style={styles.detailValue}>{incident.resolution.resolutionType.replace(/_/g, ' ')}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Resolution Details:</Text>
              <Text style={styles.detailValue}>{incident.resolution.resolutionDetails}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Resolved By:</Text>
              <Text style={styles.detailValue}>{incident.resolution.resolvedBy}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Resolved At:</Text>
              <Text style={styles.detailValue}>
                {new Date(incident.resolution.resolvedAt).toLocaleString()}
              </Text>
            </View>
            {incident.resolution.followUpRequired && (
              <View style={styles.detailRow}>
                <Ionicons name="calendar" size={16} color={colors.status.warning} />
                <Text style={styles.followUpText}>
                  Follow-up required{incident.resolution.followUpDate ? `: ${new Date(incident.resolution.followUpDate).toLocaleDateString()}` : ''}
                </Text>
              </View>
            )}
          </View>
        </View>
      ) : canResolve && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Resolution</Text>
          <TouchableOpacity
            style={[styles.actionButton, styles.resolveButton]}
            onPress={() => setShowResolveModal(true)}
          >
            <Ionicons name="checkmark-circle" size={20} color={colors.text.inverse} />
            <Text style={styles.actionButtonText}>Resolve Incident</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Add Note Modal */}
      <Modal visible={showNoteModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Investigation Note</Text>
              <TouchableOpacity onPress={() => {
                setShowNoteModal(false);
                setInvestigationNote('');
              }}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            <Text style={styles.modalLabel}>Note (required):</Text>
            <TextInput
              style={styles.modalTextArea}
              placeholder="Enter investigation note..."
              placeholderTextColor={colors.text.tertiary}
              value={investigationNote}
              onChangeText={setInvestigationNote}
              multiline
              numberOfLines={6}
            />
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonSecondary]}
                onPress={() => {
                  setShowNoteModal(false);
                  setInvestigationNote('');
                }}
              >
                <Text style={styles.modalButtonTextSecondary}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonPrimary]}
                onPress={() => {
                  if (investigationNote) {
                    addNoteMutation.mutate(investigationNote);
                  }
                }}
                disabled={!investigationNote || addNoteMutation.isPending}
              >
                <Text style={styles.modalButtonTextPrimary}>Add Note</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Resolve Modal */}
      <Modal visible={showResolveModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Resolve Incident</Text>
              <TouchableOpacity onPress={() => {
                setShowResolveModal(false);
                setResolutionData({
                  resolutionType: 'RESOLVED',
                  resolutionDetails: '',
                  followUpRequired: false,
                  followUpDate: '',
                });
              }}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            <Text style={styles.modalLabel}>Resolution Type:</Text>
            <View style={styles.resolutionTypeOptions}>
              {(['RESOLVED', 'MITIGATED', 'ACCEPTED_RISK', 'ESCALATED'] as const).map((type) => (
                <TouchableOpacity
                  key={type}
                  style={[
                    styles.resolutionTypeOption,
                    resolutionData.resolutionType === type && styles.resolutionTypeOptionSelected,
                  ]}
                  onPress={() => setResolutionData({ ...resolutionData, resolutionType: type })}
                >
                  <Text style={[
                    styles.resolutionTypeText,
                    resolutionData.resolutionType === type && styles.resolutionTypeTextSelected,
                  ]}>
                    {type.replace(/_/g, ' ')}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={styles.modalLabel}>Resolution Details (required):</Text>
            <TextInput
              style={styles.modalTextArea}
              placeholder="Enter resolution details..."
              placeholderTextColor={colors.text.tertiary}
              value={resolutionData.resolutionDetails}
              onChangeText={(text) => setResolutionData({ ...resolutionData, resolutionDetails: text })}
              multiline
              numberOfLines={4}
            />
            <View style={styles.checkboxRow}>
              <TouchableOpacity
                style={styles.checkbox}
                onPress={() => setResolutionData({ ...resolutionData, followUpRequired: !resolutionData.followUpRequired })}
              >
                {resolutionData.followUpRequired && (
                  <Ionicons name="checkmark" size={16} color={colors.primary.DEFAULT} />
                )}
              </TouchableOpacity>
              <Text style={styles.checkboxLabel}>Follow-up required</Text>
            </View>
            {resolutionData.followUpRequired && (
              <>
                <Text style={styles.modalLabel}>Follow-up Date:</Text>
                <TextInput
                  style={styles.modalInput}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor={colors.text.tertiary}
                  value={resolutionData.followUpDate}
                  onChangeText={(text) => setResolutionData({ ...resolutionData, followUpDate: text })}
                />
              </>
            )}
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonSecondary]}
                onPress={() => {
                  setShowResolveModal(false);
                  setResolutionData({
                    resolutionType: 'RESOLVED',
                    resolutionDetails: '',
                    followUpRequired: false,
                    followUpDate: '',
                  });
                }}
              >
                <Text style={styles.modalButtonTextSecondary}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonPrimary]}
                onPress={() => {
                  if (resolutionData.resolutionDetails) {
                    resolveMutation.mutate(resolutionData);
                  }
                }}
                disabled={!resolutionData.resolutionDetails || resolveMutation.isPending}
              >
                <Text style={styles.modalButtonTextPrimary}>Resolve</Text>
              </TouchableOpacity>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: spacing.xl,
    backgroundColor: colors.background.secondary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  headerInfo: {
    flex: 1,
  },
  title: {
    fontSize: typography.fontSize['2xl'],
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
    textTransform: 'capitalize',
  },
  severityBadge: {
    paddingHorizontal: spacing.m,
    paddingVertical: spacing.s,
    borderRadius: 8,
  },
  severityText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.bold,
    textTransform: 'uppercase',
  },
  section: {
    padding: spacing.m,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.m,
  },
  sectionTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.m,
  },
  detailsCard: {
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    padding: spacing.m,
    ...shadows.md,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  detailRow: {
    marginBottom: spacing.m,
  },
  detailLabel: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  detailValue: {
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
    lineHeight: 24,
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.s,
  },
  linkText: {
    fontSize: typography.fontSize.base,
    color: colors.primary.DEFAULT,
    fontWeight: typography.fontWeight.medium,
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
  actionsContainer: {
    gap: spacing.m,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.m,
    borderRadius: 12,
    gap: spacing.s,
  },
  investigateButton: {
    backgroundColor: colors.status.info,
  },
  escalateButton: {
    backgroundColor: colors.status.warning,
  },
  resolveButton: {
    backgroundColor: colors.status.success,
  },
  actionButtonText: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.inverse,
  },
  notesContainer: {
    gap: spacing.m,
  },
  noteItem: {
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    padding: spacing.m,
    ...shadows.sm,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  noteHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.s,
  },
  noteAuthor: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  noteTime: {
    fontSize: typography.fontSize.xs,
    color: colors.text.tertiary,
  },
  noteText: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
    lineHeight: 22,
  },
  emptyNotes: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
  },
  emptyNotesText: {
    fontSize: typography.fontSize.base,
    color: colors.text.tertiary,
    marginTop: spacing.m,
  },
  resolutionCard: {
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    padding: spacing.m,
    ...shadows.md,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  followUpText: {
    fontSize: typography.fontSize.base,
    color: colors.status.warning,
    fontWeight: typography.fontWeight.medium,
    marginLeft: spacing.xs,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary.DEFAULT,
    paddingHorizontal: spacing.s,
    paddingVertical: spacing.xs,
    borderRadius: 8,
    gap: spacing.xs,
  },
  addButtonText: {
    fontSize: typography.fontSize.xs,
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
    maxHeight: '90%',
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
    marginTop: spacing.m,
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
    minHeight: 120,
    textAlignVertical: 'top',
  },
  resolutionTypeOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.s,
    marginBottom: spacing.m,
  },
  resolutionTypeOption: {
    paddingHorizontal: spacing.m,
    paddingVertical: spacing.s,
    borderRadius: 8,
    backgroundColor: colors.background.primary,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  resolutionTypeOptionSelected: {
    borderColor: colors.primary.DEFAULT,
    backgroundColor: colors.primary.DEFAULT + '20',
  },
  resolutionTypeText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    textTransform: 'capitalize',
  },
  resolutionTypeTextSelected: {
    color: colors.primary.DEFAULT,
    fontWeight: typography.fontWeight.bold,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.m,
    gap: spacing.s,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: colors.border.DEFAULT,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxLabel: {
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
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
  modalActions: {
    flexDirection: 'row',
    gap: spacing.m,
    marginTop: spacing.m,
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
});
