/**
 * Admin App - Doctor Detail Screen with Registry, Performance & Controls
 */

import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal, TextInput, Alert, RefreshControl } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { doctorsService, DoctorCredential, OpinionScopeRestriction } from '../../services/api/doctors';
import { colors, spacing, typography, shadows } from '../../theme';
import { BarChart } from '../../components/charts';

export default function DoctorDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [refreshing, setRefreshing] = useState(false);
  const [showCredentialModal, setShowCredentialModal] = useState<DoctorCredential | null>(null);
  const [showDeactivateModal, setShowDeactivateModal] = useState(false);
  const [showRestrictModal, setShowRestrictModal] = useState(false);
  const [deactivateReason, setDeactivateReason] = useState('');
  const [restrictionData, setRestrictionData] = useState({
    caseType: '',
    treatmentType: '',
    reason: '',
  });

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['admin-doctor', id],
    queryFn: () => doctorsService.getById(id!),
  });

  const activateMutation = useMutation({
    mutationFn: () => doctorsService.activateDoctor(id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-doctor', id] });
      Alert.alert('Success', 'Doctor activated');
    },
  });

  const deactivateMutation = useMutation({
    mutationFn: (reason?: string) => doctorsService.deactivateDoctor(id!, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-doctor', id] });
      setShowDeactivateModal(false);
      setDeactivateReason('');
      Alert.alert('Success', 'Doctor deactivated');
    },
  });

  const restrictOpinionScopeMutation = useMutation({
    mutationFn: (restriction: { caseType?: string; treatmentType?: string; reason: string }) =>
      doctorsService.restrictOpinionScope(id!, restriction),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-doctor', id] });
      setShowRestrictModal(false);
      setRestrictionData({ caseType: '', treatmentType: '', reason: '' });
      Alert.alert('Success', 'Opinion scope restricted');
    },
  });

  const removeRestrictionMutation = useMutation({
    mutationFn: (restrictionId: string) => doctorsService.removeOpinionScopeRestriction(id!, restrictionId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-doctor', id] });
      Alert.alert('Success', 'Restriction removed');
    },
  });

  const verifyLicenseMutation = useMutation({
    mutationFn: () => doctorsService.verifyLicense(id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-doctor', id] });
      Alert.alert('Success', 'License verified');
    },
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const doctor = data?.doctor;
  const performance = data?.performance;
  const credentials = data?.credentials || [];
  const restrictions = data?.opinionScopeRestrictions || [];

  if (isLoading && !doctor) {
    return (
      <View style={styles.center}>
        <Text style={styles.loadingText}>Loading doctor...</Text>
      </View>
    );
  }

  if (!doctor) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>Doctor not found</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      {/* Doctor Info */}
      <View style={styles.section}>
        <View style={styles.doctorHeader}>
          <View style={{ flex: 1 }}>
            <Text style={styles.doctorName}>
              {doctor.firstName} {doctor.lastName}
            </Text>
            <Text style={styles.doctorSpecialization}>{doctor.specialization}</Text>
            <View style={styles.hospitalInfo}>
              <Ionicons name="business" size={16} color={colors.text.secondary} />
              <Text style={styles.hospitalText}>{doctor.hospitalName}</Text>
            </View>
          </View>
          <View style={styles.headerActions}>
            <TouchableOpacity
              style={styles.editButton}
              onPress={() => router.push(`/(pages)/doctors/${id}/edit`)}
            >
              <Ionicons name="create-outline" size={20} color={colors.primary.DEFAULT} />
            </TouchableOpacity>
            <View style={[styles.statusBadge, { backgroundColor: (doctor.status === 'ACTIVE' ? colors.status.success : colors.status.error) + '20' }]}>
              <Text style={[styles.statusText, { color: doctor.status === 'ACTIVE' ? colors.status.success : colors.status.error }]}>
                {doctor.status}
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* Doctor Registry */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Doctor Registry</Text>
        
        {/* Basic Info */}
        <View style={styles.registryCard}>
          <View style={styles.registryHeader}>
            <Ionicons name="person" size={20} color={colors.primary.DEFAULT} />
            <Text style={styles.registryTitle}>Profile Information</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Email:</Text>
            <Text style={styles.infoValue}>{doctor.email}</Text>
          </View>
          {doctor.phone && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Phone:</Text>
              <Text style={styles.infoValue}>{doctor.phone}</Text>
            </View>
          )}
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Specialization:</Text>
            <Text style={styles.infoValue}>{doctor.specialization}</Text>
          </View>
        </View>

        {/* Credentials */}
        <View style={styles.registryCard}>
          <View style={styles.registryHeader}>
            <Ionicons name="school" size={20} color={colors.status.info} />
            <Text style={styles.registryTitle}>Credentials & Specialization</Text>
          </View>
          {credentials.length > 0 ? (
            credentials.map((credential) => (
              <TouchableOpacity
                key={credential.id}
                style={styles.credentialItem}
                onPress={() => setShowCredentialModal(credential)}
              >
                <View style={styles.credentialInfo}>
                  <Ionicons
                    name={credential.verified ? 'checkmark-circle' : 'time'}
                    size={16}
                    color={credential.verified ? colors.status.success : colors.status.warning}
                  />
                  <View style={styles.credentialDetails}>
                    <Text style={styles.credentialName}>{credential.name}</Text>
                    <Text style={styles.credentialOrg}>{credential.issuingOrganization}</Text>
                  </View>
                </View>
                <Ionicons name="chevron-forward" size={16} color={colors.text.tertiary} />
              </TouchableOpacity>
            ))
          ) : (
            <Text style={styles.emptyText}>No credentials available</Text>
          )}
        </View>

        {/* License Verification */}
        <View style={styles.registryCard}>
          <View style={styles.registryHeader}>
            <Ionicons name="shield-checkmark" size={20} color={colors.status.warning} />
            <Text style={styles.registryTitle}>License Verification</Text>
          </View>
          <View style={styles.licenseRow}>
            <View style={styles.licenseInfo}>
              <Text style={styles.licenseLabel}>License Number:</Text>
              <Text style={styles.licenseValue}>{doctor.licenseNumber}</Text>
            </View>
            <View style={[styles.statusBadge, {
              backgroundColor: doctor.licenseStatus === 'VERIFIED' ? colors.status.success + '20' :
                doctor.licenseStatus === 'PENDING' ? colors.status.warning + '20' :
                colors.status.error + '20'
            }]}>
              <Text style={[styles.statusText, {
                color: doctor.licenseStatus === 'VERIFIED' ? colors.status.success :
                  doctor.licenseStatus === 'PENDING' ? colors.status.warning :
                  colors.status.error
              }]}>
                {doctor.licenseStatus}
              </Text>
            </View>
          </View>
          {doctor.licenseStatus === 'PENDING' && (
            <TouchableOpacity
              style={[styles.actionButton, styles.verifyButton]}
              onPress={() => {
                Alert.alert('Verify License', 'Verify this doctor\'s license?', [
                  { text: 'Cancel', style: 'cancel' },
                  {
                    text: 'Verify',
                    onPress: () => verifyLicenseMutation.mutate(),
                  },
                ]);
              }}
            >
              <Ionicons name="checkmark" size={16} color={colors.text.inverse} />
              <Text style={styles.actionButtonText}>Verify License</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Hospital Mapping */}
        <View style={styles.registryCard}>
          <View style={styles.registryHeader}>
            <Ionicons name="business" size={20} color={colors.secondary.DEFAULT} />
            <Text style={styles.registryTitle}>Hospital Mapping</Text>
          </View>
          <View style={styles.hospitalMapping}>
            <Ionicons name="medical" size={24} color={colors.primary.DEFAULT} />
            <View style={styles.hospitalMappingInfo}>
              <Text style={styles.hospitalMappingName}>{doctor.hospitalName}</Text>
              <Text style={styles.hospitalMappingId}>Hospital ID: {doctor.hospitalId}</Text>
            </View>
            <TouchableOpacity
              onPress={() => router.push(`/(pages)/hospitals/${doctor.hospitalId}`)}
            >
              <Ionicons name="arrow-forward" size={20} color={colors.primary.DEFAULT} />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Doctor Performance (Read-only) */}
      {performance && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Doctor Performance</Text>
          
          <View style={styles.performanceGrid}>
            <View style={styles.performanceCard}>
              <Ionicons name="document-text" size={24} color={colors.primary.DEFAULT} />
              <Text style={styles.performanceValue}>{performance.opinionsSubmitted}</Text>
              <Text style={styles.performanceLabel}>Opinions Submitted</Text>
            </View>
            <View style={styles.performanceCard}>
              <Ionicons name="time" size={24} color={colors.status.warning} />
              <Text style={styles.performanceValue}>{performance.avgResponseTime.toFixed(1)}h</Text>
              <Text style={styles.performanceLabel}>Avg Response Time</Text>
            </View>
            <View style={styles.performanceCard}>
              <Ionicons name="refresh" size={24} color={colors.status.info} />
              <Text style={styles.performanceValue}>{performance.revisionRate.toFixed(1)}%</Text>
              <Text style={styles.performanceLabel}>Revision Rate</Text>
            </View>
            <View style={styles.performanceCard}>
              <Ionicons name="star" size={24} color={colors.secondary.DEFAULT} />
              <Text style={styles.performanceValue}>{performance.averageRating.toFixed(1)}/5</Text>
              <Text style={styles.performanceLabel}>Average Rating</Text>
            </View>
          </View>

          <View style={styles.performanceCardLarge}>
            <View style={styles.performanceRow}>
              <Text style={styles.performanceLabel}>Total Cases:</Text>
              <Text style={[styles.performanceValue, { fontSize: typography.fontSize.lg }]}>
                {performance.totalCases}
              </Text>
            </View>
            <View style={styles.performanceRow}>
              <Text style={styles.performanceLabel}>Completed:</Text>
              <Text style={[styles.performanceValue, { color: colors.status.success }]}>
                {performance.completedCases}
              </Text>
            </View>
            <View style={styles.performanceRow}>
              <Text style={styles.performanceLabel}>Pending:</Text>
              <Text style={[styles.performanceValue, { color: colors.status.warning }]}>
                {performance.pendingCases}
              </Text>
            </View>
          </View>

          {/* Performance Chart */}
          <View style={styles.chartCard}>
            <Text style={styles.chartTitle}>Opinions Submitted</Text>
            <BarChart
              data={[
                { label: 'Total', value: performance.opinionsSubmitted },
                { label: 'Completed', value: performance.completedCases },
              ]}
              height={150}
              color={colors.primary.DEFAULT}
            />
          </View>
        </View>
      )}

      {/* Controls */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Controls</Text>

        {/* Activate/Deactivate */}
        <View style={styles.controlCard}>
          <View style={styles.controlHeader}>
            <Ionicons name="power" size={20} color={colors.status.error} />
            <Text style={styles.controlTitle}>Doctor Access</Text>
          </View>
          {doctor.status === 'ACTIVE' ? (
            <TouchableOpacity
              style={[styles.controlButton, styles.deactivateButton]}
              onPress={() => setShowDeactivateModal(true)}
            >
              <Ionicons name="ban" size={16} color={colors.text.inverse} />
              <Text style={styles.controlButtonText}>Deactivate Doctor</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={[styles.controlButton, styles.activateButton]}
              onPress={() => {
                Alert.alert('Activate Doctor', 'Activate this doctor?', [
                  { text: 'Cancel', style: 'cancel' },
                  {
                    text: 'Activate',
                    onPress: () => activateMutation.mutate(),
                  },
                ]);
              }}
            >
              <Ionicons name="checkmark-circle" size={16} color={colors.text.inverse} />
              <Text style={styles.controlButtonText}>Activate Doctor</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Opinion Scope Restrictions */}
        <View style={styles.controlCard}>
          <View style={styles.controlHeader}>
            <Ionicons name="lock-closed" size={20} color={colors.status.warning} />
            <Text style={styles.controlTitle}>Restrict Opinion Scope</Text>
            <TouchableOpacity
              style={styles.addButton}
              onPress={() => setShowRestrictModal(true)}
            >
              <Ionicons name="add" size={16} color={colors.text.inverse} />
              <Text style={styles.addButtonText}>Add Restriction</Text>
            </TouchableOpacity>
          </View>
          {restrictions.length > 0 ? (
            <View style={styles.restrictionsList}>
              {restrictions.map((restriction) => (
                <View key={restriction.id} style={styles.restrictionItem}>
                  <View style={styles.restrictionInfo}>
                    {restriction.caseType && (
                      <Text style={styles.restrictionName}>Case Type: {restriction.caseType}</Text>
                    )}
                    {restriction.treatmentType && (
                      <Text style={styles.restrictionName}>Treatment: {restriction.treatmentType}</Text>
                    )}
                  </View>
                  <Text style={styles.restrictionReason}>Reason: {restriction.reason}</Text>
                  <Text style={styles.restrictionDate}>
                    Restricted: {new Date(restriction.restrictedAt).toLocaleDateString()}
                  </Text>
                  <TouchableOpacity
                    style={[styles.controlButton, styles.removeButton, { marginTop: spacing.s }]}
                    onPress={() => {
                      Alert.alert('Remove Restriction', 'Remove this restriction?', [
                        { text: 'Cancel', style: 'cancel' },
                        {
                          text: 'Remove',
                          onPress: () => removeRestrictionMutation.mutate(restriction.id),
                        },
                      ]);
                    }}
                  >
                    <Text style={styles.controlButtonText}>Remove Restriction</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          ) : (
            <Text style={styles.emptyText}>No opinion scope restrictions</Text>
          )}
        </View>
      </View>

      {/* Deactivate Modal */}
      <Modal visible={showDeactivateModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Deactivate Doctor</Text>
              <TouchableOpacity onPress={() => {
                setShowDeactivateModal(false);
                setDeactivateReason('');
              }}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            <Text style={styles.modalLabel}>Reason (optional):</Text>
            <TextInput
              style={styles.modalTextArea}
              placeholder="Enter deactivation reason..."
              placeholderTextColor={colors.text.tertiary}
              value={deactivateReason}
              onChangeText={setDeactivateReason}
              multiline
              numberOfLines={3}
            />
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonSecondary]}
                onPress={() => {
                  setShowDeactivateModal(false);
                  setDeactivateReason('');
                }}
              >
                <Text style={styles.modalButtonTextSecondary}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonPrimary]}
                onPress={() => {
                  deactivateMutation.mutate(deactivateReason || undefined);
                }}
                disabled={deactivateMutation.isPending}
              >
                <Text style={styles.modalButtonTextPrimary}>Deactivate</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Restrict Opinion Scope Modal */}
      <Modal visible={showRestrictModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Restrict Opinion Scope</Text>
              <TouchableOpacity onPress={() => {
                setShowRestrictModal(false);
                setRestrictionData({ caseType: '', treatmentType: '', reason: '' });
              }}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            <Text style={styles.modalLabel}>Case Type (optional):</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Enter case type..."
              placeholderTextColor={colors.text.tertiary}
              value={restrictionData.caseType}
              onChangeText={(text) => setRestrictionData({ ...restrictionData, caseType: text })}
            />
            <Text style={styles.modalLabel}>Treatment Type (optional):</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Enter treatment type..."
              placeholderTextColor={colors.text.tertiary}
              value={restrictionData.treatmentType}
              onChangeText={(text) => setRestrictionData({ ...restrictionData, treatmentType: text })}
            />
            <Text style={styles.modalLabel}>Reason (required):</Text>
            <TextInput
              style={styles.modalTextArea}
              placeholder="Enter restriction reason..."
              placeholderTextColor={colors.text.tertiary}
              value={restrictionData.reason}
              onChangeText={(text) => setRestrictionData({ ...restrictionData, reason: text })}
              multiline
              numberOfLines={3}
            />
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonSecondary]}
                onPress={() => {
                  setShowRestrictModal(false);
                  setRestrictionData({ caseType: '', treatmentType: '', reason: '' });
                }}
              >
                <Text style={styles.modalButtonTextSecondary}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonPrimary]}
                onPress={() => {
                  if (restrictionData.reason) {
                    restrictOpinionScopeMutation.mutate({
                      caseType: restrictionData.caseType || undefined,
                      treatmentType: restrictionData.treatmentType || undefined,
                      reason: restrictionData.reason,
                    });
                  }
                }}
                disabled={!restrictionData.reason || restrictOpinionScopeMutation.isPending}
              >
                <Text style={styles.modalButtonTextPrimary}>Restrict</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Credential Modal */}
      {showCredentialModal && (
        <Modal visible={true} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>{showCredentialModal.name}</Text>
                <TouchableOpacity onPress={() => setShowCredentialModal(null)}>
                  <Ionicons name="close" size={24} color={colors.text.primary} />
                </TouchableOpacity>
              </View>
              <View style={styles.modalBody}>
                <Text style={styles.modalLabel}>Type: {showCredentialModal.type}</Text>
                <Text style={styles.modalLabel}>Issuing Organization: {showCredentialModal.issuingOrganization}</Text>
                <Text style={styles.modalLabel}>
                  Issue Date: {new Date(showCredentialModal.issueDate).toLocaleDateString()}
                </Text>
                {showCredentialModal.expiryDate && (
                  <Text style={styles.modalLabel}>
                    Expiry Date: {new Date(showCredentialModal.expiryDate).toLocaleDateString()}
                  </Text>
                )}
                <View style={[styles.statusBadge, {
                  backgroundColor: showCredentialModal.verified ? colors.status.success + '20' : colors.status.warning + '20'
                }]}>
                  <Text style={[styles.statusText, {
                    color: showCredentialModal.verified ? colors.status.success : colors.status.warning
                  }]}>
                    {showCredentialModal.verified ? 'VERIFIED' : 'PENDING VERIFICATION'}
                  </Text>
                </View>
                {showCredentialModal.documentUrl && (
                  <TouchableOpacity
                    style={styles.modalButton}
                    onPress={() => {
                      // TODO: Open document URL
                      Alert.alert('Document', 'Open document viewer');
                    }}
                  >
                    <Text style={styles.modalButtonText}>View Document</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          </View>
        </Modal>
      )}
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
  section: {
    padding: spacing.m,
  },
  sectionTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.m,
  },
  doctorHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.m,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s,
  },
  editButton: {
    padding: spacing.xs,
  },
  doctorName: {
    fontSize: typography.fontSize['2xl'],
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  doctorSpecialization: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  hospitalInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  hospitalText: {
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
  registryCard: {
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    padding: spacing.m,
    marginBottom: spacing.m,
    ...shadows.md,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  registryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s,
    marginBottom: spacing.m,
  },
  registryTitle: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.s,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  infoLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    fontWeight: typography.fontWeight.medium,
  },
  infoValue: {
    fontSize: typography.fontSize.sm,
    color: colors.text.primary,
  },
  credentialItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.background.primary,
    borderRadius: 8,
    padding: spacing.s,
    marginBottom: spacing.xs,
  },
  credentialInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s,
    flex: 1,
  },
  credentialDetails: {
    flex: 1,
  },
  credentialName: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.primary,
  },
  credentialOrg: {
    fontSize: typography.fontSize.xs,
    color: colors.text.secondary,
  },
  licenseRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.m,
  },
  licenseInfo: {
    flex: 1,
  },
  licenseLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  licenseValue: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.primary,
  },
  hospitalMapping: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.m,
    marginTop: spacing.m,
  },
  hospitalMappingInfo: {
    flex: 1,
  },
  hospitalMappingName: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  hospitalMappingId: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.m,
    paddingVertical: spacing.s,
    borderRadius: 8,
    gap: spacing.xs,
    marginTop: spacing.m,
  },
  verifyButton: {
    backgroundColor: colors.status.success,
  },
  actionButtonText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.inverse,
  },
  performanceGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.m,
    marginBottom: spacing.m,
  },
  performanceCard: {
    width: '47%',
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    padding: spacing.m,
    alignItems: 'center',
    ...shadows.md,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  performanceCardLarge: {
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    padding: spacing.m,
    marginBottom: spacing.m,
    ...shadows.md,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  performanceValue: {
    fontSize: typography.fontSize['2xl'],
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginTop: spacing.s,
  },
  performanceLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginTop: spacing.xs,
  },
  performanceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.s,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  chartCard: {
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    padding: spacing.m,
    ...shadows.md,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  chartTitle: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.m,
  },
  controlCard: {
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    padding: spacing.m,
    marginBottom: spacing.m,
    ...shadows.md,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  controlHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.m,
  },
  controlTitle: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    flex: 1,
    marginLeft: spacing.s,
  },
  controlButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.m,
    paddingVertical: spacing.s,
    borderRadius: 8,
    gap: spacing.xs,
  },
  activateButton: {
    backgroundColor: colors.status.success,
  },
  deactivateButton: {
    backgroundColor: colors.status.error,
  },
  removeButton: {
    backgroundColor: colors.status.warning,
  },
  controlButtonText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.inverse,
  },
  restrictionsList: {
    gap: spacing.m,
  },
  restrictionItem: {
    backgroundColor: colors.background.primary,
    borderRadius: 8,
    padding: spacing.m,
  },
  restrictionInfo: {
    marginBottom: spacing.xs,
  },
  restrictionName: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.primary,
  },
  restrictionReason: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginTop: spacing.xs,
  },
  restrictionDate: {
    fontSize: typography.fontSize.xs,
    color: colors.text.tertiary,
    marginTop: spacing.xs,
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
  emptyText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.tertiary,
    textAlign: 'center',
    padding: spacing.m,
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
    maxHeight: '80%',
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
  modalBody: {
    gap: spacing.m,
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
  modalButtonText: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.inverse,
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
