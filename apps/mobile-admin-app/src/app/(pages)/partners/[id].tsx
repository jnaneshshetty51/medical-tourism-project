/**
 * Admin App - Partner Detail Screen with Onboarding
 */

import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal, TextInput, Alert, RefreshControl } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { partnersService, PartnerDocument } from '../../../services/api/partners';
import { colors, spacing, typography, shadows } from '../../../theme';

export default function PartnerDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [refreshing, setRefreshing] = useState(false);
  const [showDocumentModal, setShowDocumentModal] = useState<PartnerDocument | null>(null);
  const [showSuspendModal, setShowSuspendModal] = useState(false);
  const [suspendReason, setSuspendReason] = useState('');

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['admin-partner', id],
    queryFn: () => partnersService.getById(id!),
  });

  const approveKYCMutation = useMutation({
    mutationFn: () => partnersService.approveKYC(id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-partner', id] });
      Alert.alert('Success', 'KYC approved');
    },
  });

  const rejectKYCMutation = useMutation({
    mutationFn: (reason: string) => partnersService.rejectKYC(id!, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-partner', id] });
      Alert.alert('Success', 'KYC rejected');
    },
  });

  const approveMoumutation = useMutation({
    mutationFn: () => partnersService.approveMOU(id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-partner', id] });
      Alert.alert('Success', 'MoU approved');
    },
  });

  const approveRateCardMutation = useMutation({
    mutationFn: () => partnersService.approveRateCard(id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-partner', id] });
      Alert.alert('Success', 'Rate card approved');
    },
  });

  const approveGoLiveMutation = useMutation({
    mutationFn: () => partnersService.approveGoLive(id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-partner', id] });
      Alert.alert('Success', 'Go-live approved');
    },
  });

  const suspendMutation = useMutation({
    mutationFn: (reason: string) => partnersService.suspendPartner(id!, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-partner', id] });
      setShowSuspendModal(false);
      setSuspendReason('');
      Alert.alert('Success', 'Partner suspended');
    },
  });

  const activateMutation = useMutation({
    mutationFn: () => partnersService.activatePartner(id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-partner', id] });
      Alert.alert('Success', 'Partner activated');
    },
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const partner = data?.partner;
  const documents = data?.documents || [];

  if (isLoading && !partner) {
    return (
      <View style={styles.center}>
        <Text style={styles.loadingText}>Loading partner...</Text>
      </View>
    );
  }

  if (!partner) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>Partner not found</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      {/* Partner Info */}
      <View style={styles.section}>
        <View style={styles.partnerHeader}>
          <View>
            <Text style={styles.partnerName}>{partner.name}</Text>
            <Text style={styles.partnerLocation}>{partner.city}, {partner.country}</Text>
            <Text style={styles.partnerType}>Type: {partner.type}</Text>
            <Text style={styles.partnerContact}>Email: {partner.contactEmail}</Text>
            <Text style={styles.partnerContact}>Phone: {partner.contactPhone}</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: (partner.status === 'ACTIVE' ? colors.status.success : colors.status.error) + '20' }]}>
            <Text style={[styles.statusText, { color: partner.status === 'ACTIVE' ? colors.status.success : colors.status.error }]}>
              {partner.status}
            </Text>
          </View>
        </View>
      </View>

      {/* Partner Onboarding */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Partner Onboarding</Text>
        
        {/* KYC */}
        <View style={styles.onboardingCard}>
          <View style={styles.onboardingHeader}>
            <View style={styles.onboardingInfo}>
              <Ionicons name="document-text" size={20} color={colors.primary.DEFAULT} />
              <Text style={styles.onboardingTitle}>KYC Verification</Text>
            </View>
            <View style={[styles.statusBadge, {
              backgroundColor: partner.kycStatus === 'APPROVED' ? colors.status.success + '20' :
                partner.kycStatus === 'PENDING' ? colors.status.warning + '20' :
                colors.status.error + '20'
            }]}>
              <Text style={[styles.statusText, {
                color: partner.kycStatus === 'APPROVED' ? colors.status.success :
                  partner.kycStatus === 'PENDING' ? colors.status.warning :
                  colors.status.error
              }]}>
                {partner.kycStatus}
              </Text>
            </View>
          </View>
          {documents.filter(d => d.type === 'KYC').map((doc) => (
            <TouchableOpacity
              key={doc.id}
              style={styles.documentItem}
              onPress={() => setShowDocumentModal(doc)}
            >
              <Ionicons name="document" size={16} color={colors.text.secondary} />
              <Text style={styles.documentName}>{doc.name}</Text>
              <Ionicons name="chevron-forward" size={16} color={colors.text.tertiary} />
            </TouchableOpacity>
          ))}
          {partner.kycStatus === 'PENDING' && (
            <View style={styles.actionButtons}>
              <TouchableOpacity
                style={[styles.actionButton, styles.approveButton]}
                onPress={() => approveKYCMutation.mutate()}
              >
                <Ionicons name="checkmark" size={16} color={colors.text.inverse} />
                <Text style={styles.actionButtonText}>Approve</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionButton, styles.rejectButton]}
                onPress={() => {
                  Alert.prompt(
                    'Reject KYC',
                    'Enter rejection reason:',
                    [
                      { text: 'Cancel', style: 'cancel' },
                      {
                        text: 'Reject',
                        onPress: (reason: any) => {
                          if (reason) {
                            rejectKYCMutation.mutate(reason);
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
        </View>

        {/* License & Accreditation */}
        <View style={styles.onboardingCard}>
          <View style={styles.onboardingHeader}>
            <View style={styles.onboardingInfo}>
              <Ionicons name="shield-checkmark" size={20} color={colors.status.info} />
              <Text style={styles.onboardingTitle}>License & Accreditation</Text>
            </View>
          </View>
          <View style={styles.verificationRow}>
            <View style={styles.verificationItem}>
              <Text style={styles.verificationLabel}>License:</Text>
              <View style={[styles.statusBadge, {
                backgroundColor: partner.licenseStatus === 'VERIFIED' ? colors.status.success + '20' :
                  partner.licenseStatus === 'PENDING' ? colors.status.warning + '20' :
                  colors.status.error + '20'
              }]}>
                <Text style={[styles.statusText, {
                  color: partner.licenseStatus === 'VERIFIED' ? colors.status.success :
                    partner.licenseStatus === 'PENDING' ? colors.status.warning :
                    colors.status.error
                }]}>
                  {partner.licenseStatus}
                </Text>
              </View>
            </View>
            <View style={styles.verificationItem}>
              <Text style={styles.verificationLabel}>Accreditation:</Text>
              <View style={[styles.statusBadge, {
                backgroundColor: partner.accreditationStatus === 'VERIFIED' ? colors.status.success + '20' :
                  partner.accreditationStatus === 'PENDING' ? colors.status.warning + '20' :
                  colors.status.error + '20'
              }]}>
                <Text style={[styles.statusText, {
                  color: partner.accreditationStatus === 'VERIFIED' ? colors.status.success :
                    partner.accreditationStatus === 'PENDING' ? colors.status.warning :
                    colors.status.error
                }]}>
                  {partner.accreditationStatus}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* MoU */}
        <View style={styles.onboardingCard}>
          <View style={styles.onboardingHeader}>
            <View style={styles.onboardingInfo}>
              <Ionicons name="document-attach" size={20} color={colors.secondary.DEFAULT} />
              <Text style={styles.onboardingTitle}>MoU Upload & Approval</Text>
            </View>
            <View style={[styles.statusBadge, {
              backgroundColor: partner.mouStatus === 'APPROVED' ? colors.status.success + '20' :
                partner.mouStatus === 'PENDING' ? colors.status.warning + '20' :
                colors.status.error + '20'
            }]}>
              <Text style={[styles.statusText, {
                color: partner.mouStatus === 'APPROVED' ? colors.status.success :
                  partner.mouStatus === 'PENDING' ? colors.status.warning :
                  colors.status.error
              }]}>
                {partner.mouStatus}
              </Text>
            </View>
          </View>
          {documents.filter(d => d.type === 'MOU').map((doc) => (
            <TouchableOpacity
              key={doc.id}
              style={styles.documentItem}
              onPress={() => setShowDocumentModal(doc)}
            >
              <Ionicons name="document" size={16} color={colors.text.secondary} />
              <Text style={styles.documentName}>{doc.name}</Text>
              <Ionicons name="chevron-forward" size={16} color={colors.text.tertiary} />
            </TouchableOpacity>
          ))}
          {partner.mouStatus === 'PENDING' && (
            <View style={styles.actionButtons}>
              <TouchableOpacity
                style={[styles.actionButton, styles.approveButton]}
                onPress={() => approveMoumutation.mutate()}
              >
                <Ionicons name="checkmark" size={16} color={colors.text.inverse} />
                <Text style={styles.actionButtonText}>Approve</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Rate Card */}
        <View style={styles.onboardingCard}>
          <View style={styles.onboardingHeader}>
            <View style={styles.onboardingInfo}>
              <Ionicons name="cash" size={20} color={colors.status.success} />
              <Text style={styles.onboardingTitle}>Rate Card Approval</Text>
            </View>
            <View style={[styles.statusBadge, {
              backgroundColor: partner.rateCardStatus === 'APPROVED' ? colors.status.success + '20' :
                partner.rateCardStatus === 'PENDING' ? colors.status.warning + '20' :
                colors.status.error + '20'
            }]}>
              <Text style={[styles.statusText, {
                color: partner.rateCardStatus === 'APPROVED' ? colors.status.success :
                  partner.rateCardStatus === 'PENDING' ? colors.status.warning :
                  colors.status.error
              }]}>
                {partner.rateCardStatus}
              </Text>
            </View>
          </View>
          {documents.filter(d => d.type === 'RATE_CARD').map((doc) => (
            <TouchableOpacity
              key={doc.id}
              style={styles.documentItem}
              onPress={() => setShowDocumentModal(doc)}
            >
              <Ionicons name="document" size={16} color={colors.text.secondary} />
              <Text style={styles.documentName}>{doc.name}</Text>
              <Ionicons name="chevron-forward" size={16} color={colors.text.tertiary} />
            </TouchableOpacity>
          ))}
          {partner.rateCardStatus === 'PENDING' && (
            <View style={styles.actionButtons}>
              <TouchableOpacity
                style={[styles.actionButton, styles.approveButton]}
                onPress={() => approveRateCardMutation.mutate()}
              >
                <Ionicons name="checkmark" size={16} color={colors.text.inverse} />
                <Text style={styles.actionButtonText}>Approve</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Go-Live Control */}
        <View style={styles.onboardingCard}>
          <View style={styles.onboardingHeader}>
            <View style={styles.onboardingInfo}>
              <Ionicons name="rocket" size={20} color={colors.primary.DEFAULT} />
              <Text style={styles.onboardingTitle}>Go-Live Status</Text>
            </View>
            <View style={[styles.statusBadge, {
              backgroundColor: partner.goLiveStatus === 'LIVE' ? colors.status.success + '20' :
                partner.goLiveStatus === 'APPROVED' ? colors.status.info + '20' :
                colors.status.warning + '20'
            }]}>
              <Text style={[styles.statusText, {
                color: partner.goLiveStatus === 'LIVE' ? colors.status.success :
                  partner.goLiveStatus === 'APPROVED' ? colors.status.info :
                  colors.status.warning
              }]}>
                {partner.goLiveStatus}
              </Text>
            </View>
          </View>
          {partner.goLiveStatus === 'PENDING' && (
            <TouchableOpacity
              style={[styles.actionButton, styles.approveButton]}
              onPress={() => {
                Alert.alert('Approve Go-Live', 'Approve this partner to go live?', [
                  { text: 'Cancel', style: 'cancel' },
                  {
                    text: 'Approve',
                    onPress: () => approveGoLiveMutation.mutate(),
                  },
                ]);
              }}
            >
              <Ionicons name="checkmark" size={16} color={colors.text.inverse} />
              <Text style={styles.actionButtonText}>Approve Go-Live</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Controls */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Controls</Text>

        {/* Suspend/Activate */}
        <View style={styles.controlCard}>
          <View style={styles.controlHeader}>
            <Ionicons name="power" size={20} color={colors.status.error} />
            <Text style={styles.controlTitle}>Partner Status</Text>
          </View>
          {partner.status === 'ACTIVE' ? (
            <TouchableOpacity
              style={[styles.controlButton, styles.suspendButton]}
              onPress={() => setShowSuspendModal(true)}
            >
              <Ionicons name="ban" size={16} color={colors.text.inverse} />
              <Text style={styles.controlButtonText}>Suspend Partner</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={[styles.controlButton, styles.activateButton]}
              onPress={() => {
                Alert.alert('Activate Partner', 'Activate this partner?', [
                  { text: 'Cancel', style: 'cancel' },
                  {
                    text: 'Activate',
                    onPress: () => activateMutation.mutate(),
                  },
                ]);
              }}
            >
              <Ionicons name="checkmark-circle" size={16} color={colors.text.inverse} />
              <Text style={styles.controlButtonText}>Activate Partner</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Document Modal */}
      <Modal visible={showDocumentModal !== null} transparent animationType="slide">
        {showDocumentModal && (
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Document Details</Text>
                <TouchableOpacity onPress={() => setShowDocumentModal(null)}>
                  <Ionicons name="close" size={24} color={colors.text.primary} />
                </TouchableOpacity>
              </View>
              <ScrollView style={styles.modalBody}>
                <Text style={styles.modalLabel}>Name:</Text>
                <Text style={styles.modalValue}>{showDocumentModal.name}</Text>
                <Text style={styles.modalLabel}>Type:</Text>
                <Text style={styles.modalValue}>{showDocumentModal.type}</Text>
                <Text style={styles.modalLabel}>Status:</Text>
                <Text style={styles.modalValue}>{showDocumentModal.status}</Text>
                {showDocumentModal.uploadedAt && (
                  <>
                    <Text style={styles.modalLabel}>Uploaded:</Text>
                    <Text style={styles.modalValue}>
                      {new Date(showDocumentModal.uploadedAt).toLocaleString()}
                    </Text>
                  </>
                )}
                {showDocumentModal.reviewedAt && (
                  <>
                    <Text style={styles.modalLabel}>Reviewed:</Text>
                    <Text style={styles.modalValue}>
                      {new Date(showDocumentModal.reviewedAt).toLocaleString()}
                    </Text>
                  </>
                )}
                {showDocumentModal.rejectionReason && (
                  <>
                    <Text style={styles.modalLabel}>Rejection Reason:</Text>
                    <Text style={[styles.modalValue, { color: colors.status.error }]}>
                      {showDocumentModal.rejectionReason}
                    </Text>
                  </>
                )}
                <TouchableOpacity
                  style={[styles.controlButton, styles.approveButton, { marginTop: spacing.md }]}
                  onPress={() => {
                    // In a real app, this would open the document URL
                    Alert.alert('Document', `Would open: ${showDocumentModal.url}`);
                  }}
                >
                  <Ionicons name="open-outline" size={16} color={colors.text.inverse} />
                  <Text style={styles.controlButtonText}>View Document</Text>
                </TouchableOpacity>
              </ScrollView>
            </View>
          </View>
        )}
      </Modal>

      {/* Suspend Modal */}
      <Modal visible={showSuspendModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Suspend Partner</Text>
              <TouchableOpacity onPress={() => setShowSuspendModal(false)}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            <Text style={styles.modalLabel}>Reason (required):</Text>
            <TextInput
              style={styles.modalTextArea}
              placeholder="Enter suspension reason..."
              placeholderTextColor={colors.text.tertiary}
              value={suspendReason}
              onChangeText={setSuspendReason}
              multiline
              numberOfLines={3}
            />
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonSecondary]}
                onPress={() => {
                  setShowSuspendModal(false);
                  setSuspendReason('');
                }}
              >
                <Text style={styles.modalButtonTextSecondary}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonPrimary]}
                onPress={() => {
                  if (suspendReason) {
                    suspendMutation.mutate(suspendReason);
                  }
                }}
                disabled={!suspendReason || suspendMutation.isPending}
              >
                <Text style={styles.modalButtonTextPrimary}>Suspend</Text>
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
    backgroundColor: colors.background.secondary,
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
    backgroundColor: colors.background.primary,
    marginBottom: spacing.base,
    padding: spacing.base,
  },
  partnerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  partnerName: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  partnerLocation: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  partnerType: {
    fontSize: typography.fontSize.sm,
    color: colors.primary.DEFAULT,
    marginBottom: spacing.xs,
  },
  partnerContact: {
    fontSize: typography.fontSize.sm,
    color: colors.text.tertiary,
    marginBottom: spacing.xs,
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
  sectionTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.md,
  },
  onboardingCard: {
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.md,
    ...shadows.sm,
  },
  onboardingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  onboardingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  onboardingTitle: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
  },
  documentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.sm,
    backgroundColor: colors.background.primary,
    borderRadius: 8,
    marginBottom: spacing.xs,
    gap: spacing.sm,
  },
  documentName: {
    flex: 1,
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.sm,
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
  verificationRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  verificationItem: {
    flex: 1,
  },
  verificationLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  controlCard: {
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.md,
    ...shadows.sm,
  },
  controlHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  controlTitle: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
  },
  controlButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.md,
    borderRadius: 8,
    gap: spacing.sm,
  },
  suspendButton: {
    backgroundColor: colors.status.error,
  },
  activateButton: {
    backgroundColor: colors.status.success,
  },
  controlButtonText: {
    color: colors.text.inverse,
    fontWeight: typography.fontWeight.semibold,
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
  modalLabel: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.secondary,
    marginTop: spacing.md,
    marginBottom: spacing.xs,
  },
  modalValue: {
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
  },
  modalTextArea: {
    backgroundColor: colors.background.secondary,
    borderRadius: 8,
    padding: spacing.md,
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
    minHeight: 100,
    textAlignVertical: 'top',
  },
  modalActions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  modalButton: {
    flex: 1,
    padding: spacing.md,
    borderRadius: 8,
    alignItems: 'center',
  },
  modalButtonPrimary: {
    backgroundColor: colors.primary.DEFAULT,
  },
  modalButtonSecondary: {
    backgroundColor: colors.background.secondary,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  modalButtonTextPrimary: {
    color: colors.text.inverse,
    fontWeight: typography.fontWeight.semibold,
  },
  modalButtonTextSecondary: {
    color: colors.text.primary,
    fontWeight: typography.fontWeight.semibold,
  },
});
