/**
 * Admin App - Content Detail & Approval Screen
 */

import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal, TextInput, Alert, RefreshControl } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { contentService, Content, ContentType, ContentStatus, ContentHistoryEntry } from '../../../../services/api/content';
import { colors, spacing, typography, shadows } from '../../../../theme';

const APPROVAL_FLOW: ContentStatus[] = ['DRAFT', 'REVIEW', 'APPROVED', 'PUBLISHED'];

export default function ContentDetailScreen() {
  const { type, id } = useLocalSearchParams<{ type: ContentType; id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [refreshing, setRefreshing] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [showApproveModal, setShowApproveModal] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [approvalNotes, setApprovalNotes] = useState('');

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['admin-content-detail', type, id],
    queryFn: () => contentService.getById(id!, type!),
  });

  const approveMutation = useMutation({
    mutationFn: (notes?: string) => contentService.approve(id!, type!, notes),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-content-detail', type, id] });
      queryClient.invalidateQueries({ queryKey: ['admin-content'] });
      setShowApproveModal(false);
      setApprovalNotes('');
      Alert.alert('Success', 'Content approved');
    },
  });

  const rejectMutation = useMutation({
    mutationFn: (reason: string) => contentService.reject(id!, type!, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-content-detail', type, id] });
      queryClient.invalidateQueries({ queryKey: ['admin-content'] });
      setShowRejectModal(false);
      setRejectionReason('');
      Alert.alert('Success', 'Content rejected');
    },
  });

  const publishMutation = useMutation({
    mutationFn: () => contentService.publish(id!, type!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-content-detail', type, id] });
      queryClient.invalidateQueries({ queryKey: ['admin-content'] });
      Alert.alert('Success', 'Content published');
    },
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const content = data?.content;
  const history = data?.history || [];

  if (isLoading && !content) {
    return (
      <View style={styles.center}>
        <Text style={styles.loadingText}>Loading content...</Text>
      </View>
    );
  }

  if (!content) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>Content not found</Text>
      </View>
    );
  }

  const currentStatusIndex = APPROVAL_FLOW.indexOf(content.status);
  const canApprove = content.status === 'REVIEW';
  const canPublish = content.status === 'APPROVED';
  const isPublished = content.status === 'PUBLISHED';

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>{content.title}</Text>
          <Text style={styles.subtitle}>{content.type.replace(/_/g, ' ')}</Text>
        </View>
        <View style={[styles.statusBadge, {
          backgroundColor: (content.status === 'PUBLISHED' ? colors.status.success :
            content.status === 'APPROVED' ? colors.status.info :
            content.status === 'REVIEW' ? colors.status.warning :
            content.status === 'REJECTED' ? colors.status.error :
            colors.text.tertiary) + '20'
        }]}>
          <Text style={[styles.statusText, {
            color: content.status === 'PUBLISHED' ? colors.status.success :
              content.status === 'APPROVED' ? colors.status.info :
              content.status === 'REVIEW' ? colors.status.warning :
              content.status === 'REJECTED' ? colors.status.error :
              colors.text.tertiary
          }]}>
            {content.status}
          </Text>
        </View>
      </View>

      {/* Approval Flow Progress */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Approval Flow</Text>
        <View style={styles.flowContainer}>
          {APPROVAL_FLOW.map((status, index) => {
            const isCompleted = index <= currentStatusIndex;
            const isCurrent = index === currentStatusIndex;
            return (
              <View key={status} style={styles.flowStep}>
                <View style={[styles.flowDot, {
                  backgroundColor: isCompleted ? colors.status.success : colors.background.primary,
                  borderColor: isCompleted ? colors.status.success : colors.border.light,
                  borderWidth: isCurrent ? 3 : 2,
                }]}>
                  {isCompleted && <Ionicons name="checkmark" size={16} color={colors.text.inverse} />}
                </View>
                <Text style={[styles.flowLabel, {
                  color: isCompleted ? colors.text.primary : colors.text.tertiary,
                  fontWeight: isCurrent ? typography.fontWeight.bold : typography.fontWeight.normal,
                }]}>
                  {status}
                </Text>
                {index < APPROVAL_FLOW.length - 1 && (
                  <View style={[styles.flowLine, {
                    backgroundColor: isCompleted ? colors.status.success : colors.border.light,
                  }]} />
                )}
              </View>
            );
          })}
        </View>
      </View>

      {/* Content Details */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Content Details</Text>
        <View style={styles.contentCard}>
          {content.type === 'TREATMENT' && 'treatmentName' in content && (
            <>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Treatment Name:</Text>
                <Text style={styles.detailValue}>{content.treatmentName}</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Description:</Text>
                <Text style={styles.detailValue}>{content.description}</Text>
              </View>
              {content.successRate && (
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Success Rate:</Text>
                  <Text style={styles.detailValue}>{content.successRate}%</Text>
                </View>
              )}
            </>
          )}
          {content.type === 'HOSPITAL_PROFILE' && 'hospitalName' in content && (
            <>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Hospital Name:</Text>
                <Text style={styles.detailValue}>{content.hospitalName}</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Overview:</Text>
                <Text style={styles.detailValue}>{content.overview}</Text>
              </View>
              {content.specialties && content.specialties.length > 0 && (
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Specialties:</Text>
                  <Text style={styles.detailValue}>{content.specialties.join(', ')}</Text>
                </View>
              )}
            </>
          )}
          {content.type === 'DOCTOR_PROFILE' && 'doctorName' in content && (
            <>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Doctor Name:</Text>
                <Text style={styles.detailValue}>{content.doctorName}</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Specialization:</Text>
                <Text style={styles.detailValue}>{content.specialization}</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Experience:</Text>
                <Text style={styles.detailValue}>{content.experience} years</Text>
              </View>
            </>
          )}
          {content.type === 'FAQ' && 'question' in content && (
            <>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Question:</Text>
                <Text style={styles.detailValue}>{content.question}</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Answer:</Text>
                <Text style={styles.detailValue}>{content.answer}</Text>
              </View>
            </>
          )}
          {content.type === 'DISCLAIMER' && 'content' in content && (
            <>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Category:</Text>
                <Text style={styles.detailValue}>{content.category}</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Content:</Text>
                <Text style={styles.detailValue}>{content.content}</Text>
              </View>
            </>
          )}
        </View>
      </View>

      {/* Approval Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Approval Actions</Text>
        <View style={styles.actionsContainer}>
          {canApprove && (
            <>
              <TouchableOpacity
                style={[styles.actionButton, styles.approveButton]}
                onPress={() => setShowApproveModal(true)}
              >
                <Ionicons name="checkmark-circle" size={20} color={colors.text.inverse} />
                <Text style={styles.actionButtonText}>Approve</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionButton, styles.rejectButton]}
                onPress={() => setShowRejectModal(true)}
              >
                <Ionicons name="close-circle" size={20} color={colors.text.inverse} />
                <Text style={styles.actionButtonText}>Reject</Text>
              </TouchableOpacity>
            </>
          )}
          {canPublish && (
            <TouchableOpacity
              style={[styles.actionButton, styles.publishButton]}
              onPress={() => {
                Alert.alert('Publish Content', 'Publish this content to make it live?', [
                  { text: 'Cancel', style: 'cancel' },
                  {
                    text: 'Publish',
                    onPress: () => publishMutation.mutate(),
                  },
                ]);
              }}
            >
              <Ionicons name="rocket" size={20} color={colors.text.inverse} />
              <Text style={styles.actionButtonText}>Publish</Text>
            </TouchableOpacity>
          )}
          {isPublished && (
            <View style={styles.publishedInfo}>
              <Ionicons name="checkmark-circle" size={20} color={colors.status.success} />
              <Text style={styles.publishedText}>Content is LIVE</Text>
            </View>
          )}
        </View>
      </View>

      {/* Content History */}
      {history.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Content History</Text>
          <View style={styles.historyContainer}>
            {history.map((entry) => (
              <View key={entry.id} style={styles.historyItem}>
                <View style={styles.historyHeader}>
                  <Text style={styles.historyAction}>{entry.action}</Text>
                  <Text style={styles.historyTime}>
                    {new Date(entry.timestamp).toLocaleString()}
                  </Text>
                </View>
                <Text style={styles.historyPerformer}>By: {entry.performedBy}</Text>
                {entry.notes && (
                  <Text style={styles.historyNotes}>{entry.notes}</Text>
                )}
              </View>
            ))}
          </View>
        </View>
      )}

      {/* Reject Modal */}
      <Modal visible={showRejectModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Reject Content</Text>
              <TouchableOpacity onPress={() => {
                setShowRejectModal(false);
                setRejectionReason('');
              }}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            <Text style={styles.modalLabel}>Rejection Reason (required):</Text>
            <TextInput
              style={styles.modalTextArea}
              placeholder="Enter rejection reason..."
              placeholderTextColor={colors.text.tertiary}
              value={rejectionReason}
              onChangeText={setRejectionReason}
              multiline
              numberOfLines={4}
            />
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonSecondary]}
                onPress={() => {
                  setShowRejectModal(false);
                  setRejectionReason('');
                }}
              >
                <Text style={styles.modalButtonTextSecondary}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonPrimary]}
                onPress={() => {
                  if (rejectionReason) {
                    rejectMutation.mutate(rejectionReason);
                  }
                }}
                disabled={!rejectionReason || rejectMutation.isPending}
              >
                <Text style={styles.modalButtonTextPrimary}>Reject</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Approve Modal */}
      <Modal visible={showApproveModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Approve Content</Text>
              <TouchableOpacity onPress={() => {
                setShowApproveModal(false);
                setApprovalNotes('');
              }}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            <Text style={styles.modalLabel}>Approval Notes (optional):</Text>
            <TextInput
              style={styles.modalTextArea}
              placeholder="Add notes about this approval..."
              placeholderTextColor={colors.text.tertiary}
              value={approvalNotes}
              onChangeText={setApprovalNotes}
              multiline
              numberOfLines={4}
            />
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonSecondary]}
                onPress={() => {
                  setShowApproveModal(false);
                  setApprovalNotes('');
                }}
              >
                <Text style={styles.modalButtonTextSecondary}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonPrimary]}
                onPress={() => {
                  approveMutation.mutate(approvalNotes || undefined);
                }}
                disabled={approveMutation.isPending}
              >
                <Text style={styles.modalButtonTextPrimary}>Approve</Text>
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
  title: {
    fontSize: typography.fontSize['2xl'],
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
    flex: 1,
  },
  subtitle: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
    textTransform: 'capitalize',
  },
  statusBadge: {
    paddingHorizontal: spacing.m,
    paddingVertical: spacing.s,
    borderRadius: 8,
  },
  statusText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.bold,
    textTransform: 'uppercase',
  },
  section: {
    padding: spacing.m,
  },
  sectionTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.m,
  },
  flowContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.m,
  },
  flowStep: {
    flex: 1,
    alignItems: 'center',
    position: 'relative',
  },
  flowDot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  flowLabel: {
    fontSize: typography.fontSize.xs,
    textAlign: 'center',
    textTransform: 'uppercase',
  },
  flowLine: {
    position: 'absolute',
    top: 16,
    left: '50%',
    width: '100%',
    height: 2,
    zIndex: -1,
  },
  contentCard: {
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
  approveButton: {
    backgroundColor: colors.status.success,
  },
  rejectButton: {
    backgroundColor: colors.status.error,
  },
  publishButton: {
    backgroundColor: colors.primary.DEFAULT,
  },
  actionButtonText: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.inverse,
  },
  publishedInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.m,
    borderRadius: 12,
    backgroundColor: colors.status.success + '20',
    gap: spacing.s,
  },
  publishedText: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.bold,
    color: colors.status.success,
  },
  historyContainer: {
    gap: spacing.m,
  },
  historyItem: {
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    padding: spacing.m,
    ...shadows.sm,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  historyAction: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  historyTime: {
    fontSize: typography.fontSize.xs,
    color: colors.text.tertiary,
  },
  historyPerformer: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  historyNotes: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    fontStyle: 'italic',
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
  modalTextArea: {
    backgroundColor: colors.background.primary,
    borderRadius: 8,
    padding: spacing.m,
    color: colors.text.primary,
    fontSize: typography.fontSize.base,
    marginBottom: spacing.m,
    borderWidth: 1,
    borderColor: colors.border.light,
    minHeight: 100,
    textAlignVertical: 'top',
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
});
