/**
 * Hospital App - Escalation Detail & Workflow Screen
 * Communication & Escalation Center - Escalation Workflow
 */

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import {
  escalationsService,
  Escalation,
  EscalationSeverity,
  EscalationStatus,
} from '../../../../services/api/escalations';
import { colors, spacing, typography, shadows } from '@/theme';

const SEVERITY_COLORS: Record<EscalationSeverity, string> = {
  LOW: colors.status.success,
  MEDIUM: colors.status.warning,
  HIGH: colors.status.error,
  CRITICAL: colors.status.error,
};

const STATUS_COLORS: Record<EscalationStatus, string> = {
  OPEN: colors.status.error,
  IN_PROGRESS: colors.status.warning,
  RESOLVED: colors.status.success,
  CLOSED: colors.gray[400],
};

export default function EscalationDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [showResolveModal, setShowResolveModal] = useState(false);
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [showSeverityModal, setShowSeverityModal] = useState(false);
  const [resolutionOutcome, setResolutionOutcome] = useState('');
  const [resolutionNotes, setResolutionNotes] = useState('');
  const [noteContent, setNoteContent] = useState('');

  const { data: escalation, isLoading, error } = useQuery({
    queryKey: ['escalation', id],
    queryFn: () => escalationsService.getById(id!),
  });

  const resolveMutation = useMutation({
    mutationFn: () => escalationsService.resolve(id!, resolutionOutcome, resolutionNotes),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['escalation', id] });
      queryClient.invalidateQueries({ queryKey: ['escalations'] });
      setShowResolveModal(false);
      setResolutionOutcome('');
      setResolutionNotes('');
      Alert.alert('Success', 'Escalation resolved successfully');
    },
    onError: (error: any) => {
      Alert.alert('Error', error.response?.data?.error || 'Failed to resolve escalation');
    },
  });

  const addNoteMutation = useMutation({
    mutationFn: () => escalationsService.addNote(id!, noteContent),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['escalation', id] });
      setShowNoteModal(false);
      setNoteContent('');
      Alert.alert('Success', 'Note added successfully');
    },
    onError: (error: any) => {
      Alert.alert('Error', error.response?.data?.error || 'Failed to add note');
    },
  });

  const updateSeverityMutation = useMutation({
    mutationFn: (severity: EscalationSeverity) => escalationsService.update(id!, { severity }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['escalation', id] });
      queryClient.invalidateQueries({ queryKey: ['escalations'] });
      setShowSeverityModal(false);
      Alert.alert('Success', 'Severity updated successfully');
    },
    onError: (error: any) => {
      Alert.alert('Error', error.response?.data?.error || 'Failed to update severity');
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: (status: EscalationStatus) => escalationsService.update(id!, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['escalation', id] });
      queryClient.invalidateQueries({ queryKey: ['escalations'] });
      Alert.alert('Success', 'Status updated successfully');
    },
    onError: (error: any) => {
      Alert.alert('Error', error.response?.data?.error || 'Failed to update status');
    },
  });

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString();
  };

  const getSlaStatus = (escalation: Escalation) => {
    if (!escalation.slaDeadline) return null;
    const deadline = new Date(escalation.slaDeadline);
    const now = new Date();
    const diffMs = deadline.getTime() - now.getTime();
    const diffHours = Math.floor(diffMs / 3600000);
    const diffMins = Math.floor((diffMs % 3600000) / 60000);

    if (diffMs < 0) {
      const overdueHours = Math.abs(diffHours);
      return {
        status: 'BREACHED',
        text: `SLA Breached (${overdueHours}h overdue)`,
        color: colors.status.error,
        icon: 'alert-circle',
      };
    }
    if (diffHours < 2) {
      return {
        status: 'AT_RISK',
        text: `${diffHours}h ${diffMins}m remaining`,
        color: colors.status.warning,
        icon: 'time',
      };
    }
    return {
      status: 'ON_TIME',
      text: `${Math.floor(diffHours / 24)}d ${diffHours % 24}h remaining`,
      color: colors.status.success,
      icon: 'checkmark-circle',
    };
  };

  const calculateSlaProgress = (escalation: Escalation) => {
    if (!escalation.slaDeadline || !escalation.createdAt) return 0;
    const created = new Date(escalation.createdAt).getTime();
    const deadline = new Date(escalation.slaDeadline).getTime();
    const now = new Date().getTime();
    const total = deadline - created;
    const elapsed = now - created;
    return Math.min(100, Math.max(0, (elapsed / total) * 100));
  };

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary.DEFAULT} />
        <Text style={styles.loadingText}>Loading escalation...</Text>
      </View>
    );
  }

  if (error || !escalation) {
    return (
      <View style={styles.center}>
        <Ionicons name="alert-circle" size={48} color={colors.status.error} />
        <Text style={styles.error}>Error loading escalation</Text>
        <TouchableOpacity style={styles.retryButton} onPress={() => router.back()}>
          <Text style={styles.retryText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const slaInfo = getSlaStatus(escalation);
  const slaProgress = calculateSlaProgress(escalation);

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Escalation Details</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Title & Type */}
        <View style={styles.titleSection}>
          <Text style={styles.title}>{escalation.title}</Text>
          <View style={styles.badgesRow}>
            <View
              style={[
                styles.severityBadge,
                { backgroundColor: SEVERITY_COLORS[escalation.severity] + '20' },
              ]}
            >
              <View
                style={[
                  styles.severityDot,
                  { backgroundColor: SEVERITY_COLORS[escalation.severity] },
                ]}
              />
              <Text
                style={[styles.severityText, { color: SEVERITY_COLORS[escalation.severity] }]}
              >
                {escalation.severity}
              </Text>
            </View>
            <View
              style={[
                styles.statusBadge,
                { backgroundColor: STATUS_COLORS[escalation.status] + '20' },
              ]}
            >
              <View
                style={[styles.statusDot, { backgroundColor: STATUS_COLORS[escalation.status] }]}
              />
              <Text
                style={[styles.statusText, { color: STATUS_COLORS[escalation.status] }]}
              >
                {escalation.status.replace('_', ' ')}
              </Text>
            </View>
          </View>
        </View>

        {/* Description */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Description</Text>
          <Text style={styles.description}>{escalation.description}</Text>
        </View>

        {/* SLA Timer */}
        {escalation.slaDeadline && slaInfo && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>SLA Status</Text>
              <View style={[styles.slaBadge, { backgroundColor: slaInfo.color + '20' }]}>
                <Ionicons name={slaInfo.icon as any} size={16} color={slaInfo.color} />
                <Text style={[styles.slaText, { color: slaInfo.color }]}>{slaInfo.text}</Text>
              </View>
            </View>
            <View style={styles.slaProgressContainer}>
              <View style={styles.slaProgressBar}>
                <View
                  style={[
                    styles.slaProgressFill,
                    {
                      width: `${slaProgress}%`,
                      backgroundColor:
                        slaInfo.status === 'BREACHED'
                          ? colors.status.error
                          : slaInfo.status === 'AT_RISK'
                          ? colors.status.warning
                          : colors.status.success,
                    },
                  ]}
                />
              </View>
              <View style={styles.slaDates}>
                <Text style={styles.slaDateText}>Created: {formatDate(escalation.createdAt)}</Text>
                <Text style={styles.slaDateText}>
                  Deadline: {formatDate(escalation.slaDeadline)}
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* Details */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Details</Text>
          <View style={styles.detailsGrid}>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>Created By</Text>
              <Text style={styles.detailValue}>{escalation.createdBy.name}</Text>
              <Text style={styles.detailSubValue}>{escalation.createdBy.email}</Text>
            </View>
            {escalation.assignedTo && (
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Assigned To</Text>
                <Text style={styles.detailValue}>{escalation.assignedTo.name}</Text>
                <Text style={styles.detailSubValue}>{escalation.assignedTo.email}</Text>
              </View>
            )}
            {escalation.relatedCaseId && (
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Related Case</Text>
                <TouchableOpacity
                  onPress={() => router.push(`/(pages)/cases/${escalation.relatedCaseId}`)}
                >
                  <Text style={[styles.detailValue, { color: colors.primary.DEFAULT }]}>
                    {escalation.relatedCaseId}
                  </Text>
                </TouchableOpacity>
              </View>
            )}
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>Created</Text>
              <Text style={styles.detailValue}>{formatDate(escalation.createdAt)}</Text>
            </View>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>Last Updated</Text>
              <Text style={styles.detailValue}>{formatDate(escalation.updatedAt)}</Text>
            </View>
          </View>
        </View>

        {/* Tags */}
        {escalation.tags && escalation.tags.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Tags</Text>
            <View style={styles.tagsContainer}>
              {escalation.tags.map((tag, index) => (
                <View key={index} style={styles.tag}>
                  <Text style={styles.tagText}>{tag}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Notes */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Internal Notes</Text>
            <TouchableOpacity
              style={styles.addButton}
              onPress={() => setShowNoteModal(true)}
            >
              <Ionicons name="add" size={20} color={colors.primary.DEFAULT} />
              <Text style={styles.addButtonText}>Add Note</Text>
            </TouchableOpacity>
          </View>
          {escalation.notes && escalation.notes.length > 0 ? (
            <View style={styles.notesList}>
              {escalation.notes.map((note) => (
                <View key={note.id} style={styles.noteItem}>
                  <Text style={styles.noteContent}>{note.content}</Text>
                  <View style={styles.noteFooter}>
                    <Text style={styles.noteAuthor}>{note.createdBy.name}</Text>
                    <Text style={styles.noteTime}>{formatDate(note.createdAt)}</Text>
                  </View>
                </View>
              ))}
            </View>
          ) : (
            <Text style={styles.emptyText}>No notes yet</Text>
          )}
        </View>

        {/* Resolution */}
        {escalation.resolution && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Resolution</Text>
            <View style={styles.resolutionCard}>
              <View style={styles.resolutionHeader}>
                <Text style={styles.resolutionOutcome}>{escalation.resolution.outcome}</Text>
                <Text style={styles.resolutionDate}>
                  Resolved: {formatDate(escalation.resolution.resolvedAt)}
                </Text>
              </View>
              <Text style={styles.resolutionNotes}>{escalation.resolution.notes}</Text>
              <Text style={styles.resolutionBy}>
                Resolved by: {escalation.resolution.resolvedBy.name}
              </Text>
            </View>
          </View>
        )}
      </ScrollView>

      {/* Action Buttons */}
      {escalation.status !== 'RESOLVED' && escalation.status !== 'CLOSED' && (
        <View style={styles.actionBar}>
          <TouchableOpacity
            style={[styles.actionButton, styles.secondaryButton]}
            onPress={() => setShowSeverityModal(true)}
          >
            <Ionicons name="flag-outline" size={20} color={colors.primary.DEFAULT} />
            <Text style={[styles.actionButtonText, { color: colors.primary.DEFAULT }]}>
              Change Severity
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton, styles.secondaryButton]}
            onPress={() => {
              const nextStatus: EscalationStatus =
                escalation.status === 'OPEN' ? 'IN_PROGRESS' : 'OPEN';
              updateStatusMutation.mutate(nextStatus);
            }}
          >
            <Ionicons
              name={escalation.status === 'OPEN' ? 'play-outline' : 'pause-outline'}
              size={20}
              color={colors.primary.DEFAULT}
            />
            <Text style={[styles.actionButtonText, { color: colors.primary.DEFAULT }]}>
              {escalation.status === 'OPEN' ? 'Start Progress' : 'Mark Open'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton, styles.primaryButton]}
            onPress={() => setShowResolveModal(true)}
          >
            <Ionicons name="checkmark-circle" size={20} color={colors.text.inverse} />
            <Text style={[styles.actionButtonText, { color: colors.text.inverse }]}>
              Resolve
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Resolve Modal */}
      <Modal
        visible={showResolveModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowResolveModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Resolve Escalation</Text>
              <TouchableOpacity onPress={() => setShowResolveModal(false)}>
                <Ionicons name="close" size={24} color={colors.text.secondary} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalBody}>
              <Text style={styles.inputLabel}>Outcome</Text>
              <TextInput
                style={styles.modalInput}
                placeholder="e.g., Resolved, Escalated to management, etc."
                value={resolutionOutcome}
                onChangeText={setResolutionOutcome}
                placeholderTextColor={colors.text.tertiary}
              />
              <Text style={styles.inputLabel}>Resolution Notes</Text>
              <TextInput
                style={[styles.modalInput, styles.textArea]}
                placeholder="Describe how the issue was resolved..."
                value={resolutionNotes}
                onChangeText={setResolutionNotes}
                multiline
                numberOfLines={6}
                placeholderTextColor={colors.text.tertiary}
              />
              <TouchableOpacity
                style={[
                  styles.modalButtonPrimary,
                  (!resolutionOutcome || !resolutionNotes) && styles.buttonDisabled,
                ]}
                onPress={() => resolveMutation.mutate()}
                disabled={!resolutionOutcome || !resolutionNotes || resolveMutation.isPending}
              >
                {resolveMutation.isPending ? (
                  <ActivityIndicator size="small" color={colors.text.inverse} />
                ) : (
                  <Text style={styles.modalButtonText}>Resolve Escalation</Text>
                )}
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Add Note Modal */}
      <Modal
        visible={showNoteModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowNoteModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Internal Note</Text>
              <TouchableOpacity onPress={() => setShowNoteModal(false)}>
                <Ionicons name="close" size={24} color={colors.text.secondary} />
              </TouchableOpacity>
            </View>
            <View style={styles.modalBody}>
              <Text style={styles.inputLabel}>Note</Text>
              <TextInput
                style={[styles.modalInput, styles.textArea]}
                placeholder="Add your note here..."
                value={noteContent}
                onChangeText={setNoteContent}
                multiline
                numberOfLines={6}
                placeholderTextColor={colors.text.tertiary}
              />
              <TouchableOpacity
                style={[
                  styles.modalButtonPrimary,
                  !noteContent && styles.buttonDisabled,
                ]}
                onPress={() => addNoteMutation.mutate()}
                disabled={!noteContent || addNoteMutation.isPending}
              >
                {addNoteMutation.isPending ? (
                  <ActivityIndicator size="small" color={colors.text.inverse} />
                ) : (
                  <Text style={styles.modalButtonText}>Add Note</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Change Severity Modal */}
      <Modal
        visible={showSeverityModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowSeverityModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Change Severity</Text>
              <TouchableOpacity onPress={() => setShowSeverityModal(false)}>
                <Ionicons name="close" size={24} color={colors.text.secondary} />
              </TouchableOpacity>
            </View>
            <View style={styles.modalBody}>
              {(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'] as EscalationSeverity[]).map((severity) => (
                <TouchableOpacity
                  key={severity}
                  style={[
                    styles.severityOption,
                    escalation.severity === severity && styles.severityOptionActive,
                  ]}
                  onPress={() => {
                    updateSeverityMutation.mutate(severity);
                  }}
                >
                  <View
                    style={[
                      styles.severityOptionDot,
                      { backgroundColor: SEVERITY_COLORS[severity] },
                    ]}
                  />
                  <Text style={styles.severityOptionText}>{severity}</Text>
                  {escalation.severity === severity && (
                    <Ionicons name="checkmark" size={20} color={SEVERITY_COLORS[severity]} />
                  )}
                </TouchableOpacity>
              ))}
            </View>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.base,
    backgroundColor: colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
    ...shadows.sm,
  },
  headerTitle: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.base,
  },
  titleSection: {
    marginBottom: spacing.lg,
  },
  title: {
    fontSize: typography.fontSize['2xl'],
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.md,
  },
  badgesRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  severityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 12,
    gap: spacing.xs,
  },
  severityDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  severityText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.bold,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 12,
    gap: spacing.xs,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
    textTransform: 'capitalize',
  },
  section: {
    marginBottom: spacing.xl,
    backgroundColor: colors.background.primary,
    borderRadius: 12,
    padding: spacing.md,
    ...shadows.sm,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.md,
  },
  description: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
    lineHeight: 24,
  },
  slaBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 12,
    gap: spacing.xs,
  },
  slaText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
  },
  slaProgressContainer: {
    marginTop: spacing.md,
  },
  slaProgressBar: {
    height: 8,
    backgroundColor: colors.background.secondary,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: spacing.sm,
  },
  slaProgressFill: {
    height: '100%',
    borderRadius: 4,
  },
  slaDates: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  slaDateText: {
    fontSize: typography.fontSize.xs,
    color: colors.text.tertiary,
  },
  detailsGrid: {
    gap: spacing.md,
  },
  detailItem: {
    marginBottom: spacing.sm,
  },
  detailLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  detailValue: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.primary,
  },
  detailSubValue: {
    fontSize: typography.fontSize.sm,
    color: colors.text.tertiary,
    marginTop: spacing.xs,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  tag: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 8,
    backgroundColor: colors.background.secondary,
  },
  tagText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 8,
    backgroundColor: colors.primary.DEFAULT + '10',
    gap: spacing.xs,
  },
  addButtonText: {
    fontSize: typography.fontSize.sm,
    color: colors.primary.DEFAULT,
    fontWeight: typography.fontWeight.medium,
  },
  notesList: {
    gap: spacing.md,
  },
  noteItem: {
    padding: spacing.md,
    backgroundColor: colors.background.secondary,
    borderRadius: 8,
    marginBottom: spacing.sm,
  },
  noteContent: {
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
    marginBottom: spacing.sm,
  },
  noteFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  noteAuthor: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.secondary,
  },
  noteTime: {
    fontSize: typography.fontSize.xs,
    color: colors.text.tertiary,
  },
  resolutionCard: {
    padding: spacing.md,
    backgroundColor: colors.background.secondary,
    borderRadius: 8,
  },
  resolutionHeader: {
    marginBottom: spacing.sm,
  },
  resolutionOutcome: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.status.success,
    marginBottom: spacing.xs,
  },
  resolutionDate: {
    fontSize: typography.fontSize.sm,
    color: colors.text.tertiary,
  },
  resolutionNotes: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
    marginBottom: spacing.sm,
    lineHeight: 22,
  },
  resolutionBy: {
    fontSize: typography.fontSize.sm,
    color: colors.text.tertiary,
  },
  actionBar: {
    flexDirection: 'row',
    padding: spacing.base,
    backgroundColor: colors.background.primary,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
    gap: spacing.sm,
    ...shadows.sm,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
    borderRadius: 8,
    gap: spacing.xs,
  },
  primaryButton: {
    backgroundColor: colors.primary.DEFAULT,
  },
  secondaryButton: {
    backgroundColor: colors.background.secondary,
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
  },
  actionButtonText: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
  },
  emptyText: {
    fontSize: typography.fontSize.base,
    color: colors.text.tertiary,
    fontStyle: 'italic',
  },
  error: {
    color: colors.status.error,
    fontSize: typography.fontSize.md,
    marginTop: spacing.md,
  },
  retryButton: {
    marginTop: spacing.md,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    backgroundColor: colors.primary.DEFAULT,
    borderRadius: 8,
  },
  retryText: {
    color: colors.text.inverse,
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
    ...shadows.lg,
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
    padding: spacing.base,
  },
  inputLabel: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
    marginTop: spacing.sm,
  },
  modalInput: {
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
    borderRadius: 8,
    padding: spacing.sm,
    fontSize: typography.fontSize.base,
    backgroundColor: colors.background.secondary,
    color: colors.text.primary,
  },
  textArea: {
    height: 120,
    textAlignVertical: 'top',
  },
  modalButtonPrimary: {
    backgroundColor: colors.primary.DEFAULT,
    padding: spacing.md,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: spacing.lg,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  modalButtonText: {
    color: colors.text.inverse,
    fontWeight: typography.fontWeight.bold,
    fontSize: typography.fontSize.base,
  },
  severityOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: 8,
    backgroundColor: colors.background.secondary,
    marginBottom: spacing.sm,
    gap: spacing.sm,
  },
  severityOptionActive: {
    backgroundColor: colors.primary.DEFAULT + '10',
    borderWidth: 2,
    borderColor: colors.primary.DEFAULT,
  },
  severityOptionDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
  },
  severityOptionText: {
    flex: 1,
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.primary,
  },
});
