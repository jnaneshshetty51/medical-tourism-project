/**
 * Admin App - Hospital Detail Screen with Onboarding & Performance
 */

import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal, TextInput, Alert, RefreshControl } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { hospitalsService, HospitalDocument, TreatmentRestriction, SLAPenalty } from '../../services/api/hospitals';
import { colors, spacing, typography, shadows } from '../../theme';
import { BarChart } from '../../components/charts';

export default function HospitalDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [refreshing, setRefreshing] = useState(false);
  const [showDocumentModal, setShowDocumentModal] = useState<HospitalDocument | null>(null);
  const [showSuspendModal, setShowSuspendModal] = useState(false);
  const [showRestrictModal, setShowRestrictModal] = useState(false);
  const [showPenaltyModal, setShowPenaltyModal] = useState(false);
  const [suspendReason, setSuspendReason] = useState('');
  const [restrictReason, setRestrictReason] = useState('');
  const [selectedTreatment, setSelectedTreatment] = useState<string | null>(null);
  const [penaltyData, setPenaltyData] = useState({
    caseId: '',
    penaltyType: 'RESPONSE_TIME' as SLAPenalty['penaltyType'],
    amount: '',
    reason: '',
  });

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['admin-hospital', id],
    queryFn: () => hospitalsService.getById(id!),
  });

  const approveKYCMutation = useMutation({
    mutationFn: () => hospitalsService.approveKYC(id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-hospital', id] });
      Alert.alert('Success', 'KYC approved');
    },
  });

  const suspendMutation = useMutation({
    mutationFn: (reason: string) => hospitalsService.suspendHospital(id!, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-hospital', id] });
      setShowSuspendModal(false);
      setSuspendReason('');
      Alert.alert('Success', 'Hospital suspended');
    },
  });

  const activateMutation = useMutation({
    mutationFn: () => hospitalsService.activateHospital(id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-hospital', id] });
      Alert.alert('Success', 'Hospital activated');
    },
  });

  const restrictTreatmentMutation = useMutation({
    mutationFn: ({ treatmentId, reason }: { treatmentId: string; reason: string }) =>
      hospitalsService.restrictTreatment(id!, treatmentId, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-hospital', id] });
      setShowRestrictModal(false);
      setRestrictReason('');
      setSelectedTreatment(null);
      Alert.alert('Success', 'Treatment restricted');
    },
  });

  const tagPenaltyMutation = useMutation({
    mutationFn: (penalty: any) => hospitalsService.tagSLAPenalty(id!, penalty),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-hospital', id] });
      setShowPenaltyModal(false);
      setPenaltyData({ caseId: '', penaltyType: 'RESPONSE_TIME', amount: '', reason: '' });
      Alert.alert('Success', 'SLA penalty tagged');
    },
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const hospital = data?.hospital;
  const performance = data?.performance;
  const documents = data?.documents || [];
  const restrictions = data?.treatmentRestrictions || [];
  const penalties = data?.slaPenalties || [];

  if (isLoading && !hospital) {
    return (
      <View style={styles.center}>
        <Text style={styles.loadingText}>Loading hospital...</Text>
      </View>
    );
  }

  if (!hospital) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>Hospital not found</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      {/* Hospital Info */}
      <View style={styles.section}>
        <View style={styles.hospitalHeader}>
          <View>
            <Text style={styles.hospitalName}>{hospital.name}</Text>
            <Text style={styles.hospitalLocation}>{hospital.city}, {hospital.country}</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: (hospital.status === 'ACTIVE' ? colors.status.success : colors.status.error) + '20' }]}>
            <Text style={[styles.statusText, { color: hospital.status === 'ACTIVE' ? colors.status.success : colors.status.error }]}>
              {hospital.status}
            </Text>
          </View>
        </View>
      </View>

      {/* Hospital Onboarding */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Hospital Onboarding</Text>
        
        {/* KYC */}
        <View style={styles.onboardingCard}>
          <View style={styles.onboardingHeader}>
            <View style={styles.onboardingInfo}>
              <Ionicons name="document-text" size={20} color={colors.primary.DEFAULT} />
              <Text style={styles.onboardingTitle}>KYC Verification</Text>
            </View>
            <View style={[styles.statusBadge, {
              backgroundColor: hospital.kycStatus === 'APPROVED' ? colors.status.success + '20' :
                hospital.kycStatus === 'PENDING' ? colors.status.warning + '20' :
                colors.status.error + '20'
            }]}>
              <Text style={[styles.statusText, {
                color: hospital.kycStatus === 'APPROVED' ? colors.status.success :
                  hospital.kycStatus === 'PENDING' ? colors.status.warning :
                  colors.status.error
              }]}>
                {hospital.kycStatus}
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
          {hospital.kycStatus === 'PENDING' && (
            <View style={styles.actionButtons}>
              <TouchableOpacity
                style={[styles.actionButton, styles.approveButton]}
                onPress={() => approveKYCMutation.mutate()}
              >
                <Ionicons name="checkmark" size={16} color={colors.text.inverse} />
                <Text style={styles.actionButtonText}>Approve</Text>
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
                backgroundColor: hospital.licenseStatus === 'VERIFIED' ? colors.status.success + '20' :
                  hospital.licenseStatus === 'PENDING' ? colors.status.warning + '20' :
                  colors.status.error + '20'
              }]}>
                <Text style={[styles.statusText, {
                  color: hospital.licenseStatus === 'VERIFIED' ? colors.status.success :
                    hospital.licenseStatus === 'PENDING' ? colors.status.warning :
                    colors.status.error
                }]}>
                  {hospital.licenseStatus}
                </Text>
              </View>
            </View>
            <View style={styles.verificationItem}>
              <Text style={styles.verificationLabel}>Accreditation:</Text>
              <View style={[styles.statusBadge, {
                backgroundColor: hospital.accreditationStatus === 'VERIFIED' ? colors.status.success + '20' :
                  hospital.accreditationStatus === 'PENDING' ? colors.status.warning + '20' :
                  colors.status.error + '20'
              }]}>
                <Text style={[styles.statusText, {
                  color: hospital.accreditationStatus === 'VERIFIED' ? colors.status.success :
                    hospital.accreditationStatus === 'PENDING' ? colors.status.warning :
                    colors.status.error
                }]}>
                  {hospital.accreditationStatus}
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
              backgroundColor: hospital.mouStatus === 'APPROVED' ? colors.status.success + '20' :
                hospital.mouStatus === 'PENDING' ? colors.status.warning + '20' :
                colors.status.error + '20'
            }]}>
              <Text style={[styles.statusText, {
                color: hospital.mouStatus === 'APPROVED' ? colors.status.success :
                  hospital.mouStatus === 'PENDING' ? colors.status.warning :
                  colors.status.error
              }]}>
                {hospital.mouStatus}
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
        </View>

        {/* Rate Card */}
        <View style={styles.onboardingCard}>
          <View style={styles.onboardingHeader}>
            <View style={styles.onboardingInfo}>
              <Ionicons name="cash" size={20} color={colors.status.success} />
              <Text style={styles.onboardingTitle}>Rate Card Approval</Text>
            </View>
            <View style={[styles.statusBadge, {
              backgroundColor: hospital.rateCardStatus === 'APPROVED' ? colors.status.success + '20' :
                hospital.rateCardStatus === 'PENDING' ? colors.status.warning + '20' :
                colors.status.error + '20'
            }]}>
              <Text style={[styles.statusText, {
                color: hospital.rateCardStatus === 'APPROVED' ? colors.status.success :
                  hospital.rateCardStatus === 'PENDING' ? colors.status.warning :
                  colors.status.error
              }]}>
                {hospital.rateCardStatus}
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
        </View>

        {/* Go-Live Control */}
        <View style={styles.onboardingCard}>
          <View style={styles.onboardingHeader}>
            <View style={styles.onboardingInfo}>
              <Ionicons name="rocket" size={20} color={colors.primary.DEFAULT} />
              <Text style={styles.onboardingTitle}>Go-Live Status</Text>
            </View>
            <View style={[styles.statusBadge, {
              backgroundColor: hospital.goLiveStatus === 'LIVE' ? colors.status.success + '20' :
                hospital.goLiveStatus === 'APPROVED' ? colors.status.info + '20' :
                colors.status.warning + '20'
            }]}>
              <Text style={[styles.statusText, {
                color: hospital.goLiveStatus === 'LIVE' ? colors.status.success :
                  hospital.goLiveStatus === 'APPROVED' ? colors.status.info :
                  colors.status.warning
              }]}>
                {hospital.goLiveStatus}
              </Text>
            </View>
          </View>
          {hospital.goLiveStatus === 'PENDING' && (
            <TouchableOpacity
              style={[styles.actionButton, styles.approveButton]}
              onPress={() => {
                Alert.alert('Approve Go-Live', 'Approve this hospital to go live?', [
                  { text: 'Cancel', style: 'cancel' },
                  {
                    text: 'Approve',
                    onPress: () => {
                      hospitalsService.approveGoLive(id!).then(() => {
                        queryClient.invalidateQueries({ queryKey: ['admin-hospital', id] });
                        Alert.alert('Success', 'Go-live approved');
                      });
                    },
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

      {/* Hospital Performance */}
      {performance && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Hospital Performance</Text>
          
          <View style={styles.performanceGrid}>
            <View style={styles.performanceCard}>
              <Ionicons name="folder-open" size={24} color={colors.primary.DEFAULT} />
              <Text style={styles.performanceValue}>{performance.casesReceived}</Text>
              <Text style={styles.performanceLabel}>Cases Received</Text>
            </View>
            <View style={styles.performanceCard}>
              <Ionicons name="checkmark-circle" size={24} color={colors.status.success} />
              <Text style={styles.performanceValue}>{performance.casesConverted}</Text>
              <Text style={styles.performanceLabel}>Converted</Text>
            </View>
            <View style={styles.performanceCard}>
              <Ionicons name="trending-up" size={24} color={colors.status.info} />
              <Text style={styles.performanceValue}>{performance.conversionRate.toFixed(1)}%</Text>
              <Text style={styles.performanceLabel}>Conversion Rate</Text>
            </View>
            <View style={styles.performanceCard}>
              <Ionicons name="time" size={24} color={colors.status.warning} />
              <Text style={styles.performanceValue}>{performance.avgResponseTime.toFixed(1)}h</Text>
              <Text style={styles.performanceLabel}>Avg Response</Text>
            </View>
          </View>

          <View style={styles.performanceCardLarge}>
            <View style={styles.performanceRow}>
              <Text style={styles.performanceLabel}>Cancellation Rate:</Text>
              <Text style={[styles.performanceValue, { color: performance.cancellationRate > 10 ? colors.status.error : colors.status.success }]}>
                {performance.cancellationRate.toFixed(1)}%
              </Text>
            </View>
            <View style={styles.performanceRow}>
              <Text style={styles.performanceLabel}>Revenue Generated:</Text>
              <Text style={[styles.performanceValue, { color: colors.status.success }]}>
                ${(performance.revenueGenerated / 1000).toFixed(0)}K
              </Text>
            </View>
            <View style={styles.performanceRow}>
              <Text style={styles.performanceLabel}>Patient Feedback Score:</Text>
              <View style={styles.ratingContainer}>
                <Ionicons name="star" size={20} color={colors.secondary.DEFAULT} />
                <Text style={[styles.performanceValue, { color: colors.secondary.DEFAULT }]}>
                  {performance.patientFeedbackScore.toFixed(1)}/5.0
                </Text>
              </View>
            </View>
          </View>

          {/* Conversion Chart */}
          <View style={styles.chartCard}>
            <Text style={styles.chartTitle}>Cases Received vs Converted</Text>
            <BarChart
              data={[
                { label: 'Received', value: performance.casesReceived },
                { label: 'Converted', value: performance.casesConverted },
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

        {/* Suspend/Activate */}
        <View style={styles.controlCard}>
          <View style={styles.controlHeader}>
            <Ionicons name="power" size={20} color={colors.status.error} />
            <Text style={styles.controlTitle}>Hospital Status</Text>
          </View>
          {hospital.status === 'ACTIVE' ? (
            <TouchableOpacity
              style={[styles.controlButton, styles.suspendButton]}
              onPress={() => setShowSuspendModal(true)}
            >
              <Ionicons name="ban" size={16} color={colors.text.inverse} />
              <Text style={styles.controlButtonText}>Suspend Hospital</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={[styles.controlButton, styles.activateButton]}
              onPress={() => {
                Alert.alert('Activate Hospital', 'Activate this hospital?', [
                  { text: 'Cancel', style: 'cancel' },
                  {
                    text: 'Activate',
                    onPress: () => activateMutation.mutate(),
                  },
                ]);
              }}
            >
              <Ionicons name="checkmark-circle" size={16} color={colors.text.inverse} />
              <Text style={styles.controlButtonText}>Activate Hospital</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Treatment Restrictions */}
        <View style={styles.controlCard}>
          <View style={styles.controlHeader}>
            <Ionicons name="medical" size={20} color={colors.status.warning} />
            <Text style={styles.controlTitle}>Treatment Restrictions</Text>
          </View>
          {restrictions.length > 0 ? (
            <View style={styles.restrictionsList}>
              {restrictions.map((restriction) => (
                <View key={restriction.treatmentId} style={styles.restrictionItem}>
                  <View style={styles.restrictionInfo}>
                    <Text style={styles.restrictionName}>{restriction.treatmentName}</Text>
                    {restriction.restricted && (
                      <View style={[styles.statusBadge, { backgroundColor: colors.status.error + '20' }]}>
                        <Text style={[styles.statusText, { color: colors.status.error }]}>RESTRICTED</Text>
                      </View>
                    )}
                  </View>
                  {restriction.restricted && restriction.reason && (
                    <Text style={styles.restrictionReason}>Reason: {restriction.reason}</Text>
                  )}
                  {restriction.restricted ? (
                    <TouchableOpacity
                      style={[styles.controlButton, styles.activateButton, { marginTop: spacing.s }]}
                      onPress={() => {
                        hospitalsService.unrestrictTreatment(id!, restriction.treatmentId).then(() => {
                          queryClient.invalidateQueries({ queryKey: ['admin-hospital', id] });
                          Alert.alert('Success', 'Treatment restriction removed');
                        });
                      }}
                    >
                      <Text style={styles.controlButtonText}>Remove Restriction</Text>
                    </TouchableOpacity>
                  ) : (
                    <TouchableOpacity
                      style={[styles.controlButton, styles.suspendButton, { marginTop: spacing.s }]}
                      onPress={() => {
                        setSelectedTreatment(restriction.treatmentId);
                        setShowRestrictModal(true);
                      }}
                    >
                      <Text style={styles.controlButtonText}>Restrict Treatment</Text>
                    </TouchableOpacity>
                  )}
                </View>
              ))}
            </View>
          ) : (
            <Text style={styles.emptyText}>No treatment restrictions</Text>
          )}
        </View>

        {/* SLA Penalties */}
        <View style={styles.controlCard}>
          <View style={styles.controlHeader}>
            <Ionicons name="alert-circle" size={20} color={colors.status.error} />
            <Text style={styles.controlTitle}>SLA Penalties</Text>
            <TouchableOpacity
              style={styles.addButton}
              onPress={() => setShowPenaltyModal(true)}
            >
              <Ionicons name="add" size={16} color={colors.text.inverse} />
              <Text style={styles.addButtonText}>Tag Penalty</Text>
            </TouchableOpacity>
          </View>
          {penalties.length > 0 ? (
            <View style={styles.penaltiesList}>
              {penalties.map((penalty) => (
                <View key={penalty.id} style={styles.penaltyItem}>
                  <View style={styles.penaltyHeader}>
                    <Text style={styles.penaltyType}>{penalty.penaltyType.replace(/_/g, ' ')}</Text>
                    <View style={[styles.statusBadge, {
                      backgroundColor: penalty.status === 'APPLIED' ? colors.status.error + '20' :
                        penalty.status === 'WAIVED' ? colors.status.success + '20' :
                        colors.status.warning + '20'
                    }]}>
                      <Text style={[styles.statusText, {
                        color: penalty.status === 'APPLIED' ? colors.status.error :
                          penalty.status === 'WAIVED' ? colors.status.success :
                          colors.status.warning
                      }]}>
                        {penalty.status}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.penaltyAmount}>${penalty.amount.toFixed(2)}</Text>
                  <Text style={styles.penaltyReason}>{penalty.reason}</Text>
                  <Text style={styles.penaltyDate}>
                    {new Date(penalty.createdAt).toLocaleDateString()}
                  </Text>
                </View>
              ))}
            </View>
          ) : (
            <Text style={styles.emptyText}>No SLA penalties</Text>
          )}
        </View>
      </View>

      {/* Suspend Modal */}
      <Modal visible={showSuspendModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Suspend Hospital</Text>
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

      {/* Restrict Treatment Modal */}
      <Modal visible={showRestrictModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Restrict Treatment</Text>
              <TouchableOpacity onPress={() => {
                setShowRestrictModal(false);
                setRestrictReason('');
                setSelectedTreatment(null);
              }}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            <Text style={styles.modalLabel}>Reason (required):</Text>
            <TextInput
              style={styles.modalTextArea}
              placeholder="Enter restriction reason..."
              placeholderTextColor={colors.text.tertiary}
              value={restrictReason}
              onChangeText={setRestrictReason}
              multiline
              numberOfLines={3}
            />
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonSecondary]}
                onPress={() => {
                  setShowRestrictModal(false);
                  setRestrictReason('');
                  setSelectedTreatment(null);
                }}
              >
                <Text style={styles.modalButtonTextSecondary}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonPrimary]}
                onPress={() => {
                  if (restrictReason && selectedTreatment) {
                    restrictTreatmentMutation.mutate({
                      treatmentId: selectedTreatment,
                      reason: restrictReason,
                    });
                  }
                }}
                disabled={!restrictReason || !selectedTreatment || restrictTreatmentMutation.isPending}
              >
                <Text style={styles.modalButtonTextPrimary}>Restrict</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* SLA Penalty Modal */}
      <Modal visible={showPenaltyModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Tag SLA Penalty</Text>
              <TouchableOpacity onPress={() => {
                setShowPenaltyModal(false);
                setPenaltyData({ caseId: '', penaltyType: 'RESPONSE_TIME', amount: '', reason: '' });
              }}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            <Text style={styles.modalLabel}>Case ID:</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Enter case ID"
              placeholderTextColor={colors.text.tertiary}
              value={penaltyData.caseId}
              onChangeText={(text) => setPenaltyData({ ...penaltyData, caseId: text })}
            />
            <Text style={styles.modalLabel}>Penalty Type:</Text>
            <View style={styles.penaltyTypeOptions}>
              {(['RESPONSE_TIME', 'CANCELLATION', 'QUALITY_ISSUE'] as const).map((type) => (
                <TouchableOpacity
                  key={type}
                  style={[
                    styles.penaltyTypeOption,
                    penaltyData.penaltyType === type && styles.penaltyTypeOptionSelected,
                  ]}
                  onPress={() => setPenaltyData({ ...penaltyData, penaltyType: type })}
                >
                  <Text style={styles.penaltyTypeText}>{type.replace(/_/g, ' ')}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={styles.modalLabel}>Amount:</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Enter penalty amount"
              placeholderTextColor={colors.text.tertiary}
              value={penaltyData.amount}
              onChangeText={(text) => setPenaltyData({ ...penaltyData, amount: text })}
              keyboardType="numeric"
            />
            <Text style={styles.modalLabel}>Reason:</Text>
            <TextInput
              style={styles.modalTextArea}
              placeholder="Enter penalty reason..."
              placeholderTextColor={colors.text.tertiary}
              value={penaltyData.reason}
              onChangeText={(text) => setPenaltyData({ ...penaltyData, reason: text })}
              multiline
              numberOfLines={3}
            />
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonSecondary]}
                onPress={() => {
                  setShowPenaltyModal(false);
                  setPenaltyData({ caseId: '', penaltyType: 'RESPONSE_TIME', amount: '', reason: '' });
                }}
              >
                <Text style={styles.modalButtonTextSecondary}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonPrimary]}
                onPress={() => {
                  if (penaltyData.caseId && penaltyData.amount && penaltyData.reason) {
                    tagPenaltyMutation.mutate({
                      caseId: penaltyData.caseId,
                      penaltyType: penaltyData.penaltyType,
                      amount: parseFloat(penaltyData.amount),
                      reason: penaltyData.reason,
                    });
                  }
                }}
                disabled={!penaltyData.caseId || !penaltyData.amount || !penaltyData.reason || tagPenaltyMutation.isPending}
              >
                <Text style={styles.modalButtonTextPrimary}>Tag Penalty</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Document Modal */}
      {showDocumentModal && (
        <Modal visible={true} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>{showDocumentModal.name}</Text>
                <TouchableOpacity onPress={() => setShowDocumentModal(null)}>
                  <Ionicons name="close" size={24} color={colors.text.primary} />
                </TouchableOpacity>
              </View>
              <View style={styles.modalBody}>
                <Text style={styles.modalLabel}>Status: {showDocumentModal.status}</Text>
                <Text style={styles.modalLabel}>
                  Uploaded: {new Date(showDocumentModal.uploadedAt).toLocaleDateString()}
                </Text>
                {showDocumentModal.reviewedAt && (
                  <Text style={styles.modalLabel}>
                    Reviewed: {new Date(showDocumentModal.reviewedAt).toLocaleDateString()}
                  </Text>
                )}
                {showDocumentModal.reviewedBy && (
                  <Text style={styles.modalLabel}>Reviewed By: {showDocumentModal.reviewedBy}</Text>
                )}
                {showDocumentModal.rejectionReason && (
                  <Text style={styles.modalLabel}>Rejection Reason: {showDocumentModal.rejectionReason}</Text>
                )}
                <TouchableOpacity
                  style={styles.modalButton}
                  onPress={() => {
                    // TODO: Open document URL
                    Alert.alert('Document', 'Open document viewer');
                  }}
                >
                  <Text style={styles.modalButtonText}>View Document</Text>
                </TouchableOpacity>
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
  hospitalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.m,
  },
  hospitalName: {
    fontSize: typography.fontSize['2xl'],
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  hospitalLocation: {
    fontSize: typography.fontSize.base,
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
  onboardingCard: {
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    padding: spacing.m,
    marginBottom: spacing.m,
    ...shadows.md,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  onboardingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.m,
  },
  onboardingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s,
    flex: 1,
  },
  onboardingTitle: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  documentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.primary,
    borderRadius: 8,
    padding: spacing.s,
    marginBottom: spacing.xs,
    gap: spacing.s,
  },
  documentName: {
    flex: 1,
    fontSize: typography.fontSize.sm,
    color: colors.text.primary,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: spacing.s,
    marginTop: spacing.m,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.m,
    paddingVertical: spacing.s,
    borderRadius: 8,
    gap: spacing.xs,
  },
  approveButton: {
    backgroundColor: colors.status.success,
  },
  actionButtonText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.inverse,
  },
  verificationRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: spacing.m,
  },
  verificationItem: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  verificationLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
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
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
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
  suspendButton: {
    backgroundColor: colors.status.error,
  },
  activateButton: {
    backgroundColor: colors.status.success,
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
  penaltiesList: {
    gap: spacing.m,
  },
  penaltyItem: {
    backgroundColor: colors.background.primary,
    borderRadius: 8,
    padding: spacing.m,
  },
  penaltyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  penaltyType: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    textTransform: 'capitalize',
  },
  penaltyAmount: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.status.error,
    marginVertical: spacing.xs,
  },
  penaltyReason: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  penaltyDate: {
    fontSize: typography.fontSize.xs,
    color: colors.text.tertiary,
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
  penaltyTypeOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.s,
    marginBottom: spacing.m,
  },
  penaltyTypeOption: {
    paddingHorizontal: spacing.m,
    paddingVertical: spacing.s,
    borderRadius: 8,
    backgroundColor: colors.background.primary,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  penaltyTypeOptionSelected: {
    borderColor: colors.primary.DEFAULT,
    backgroundColor: colors.primary.DEFAULT + '20',
  },
  penaltyTypeText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.primary,
    textTransform: 'capitalize',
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
