/**
 * Hospital App - Case Details Screen
 */

import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal, TextInput, Alert, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '../../../store/authStore';
import { casesService } from '../../../services/api/cases';
import { assignmentsService, CaseAssignment } from '../../../services/api/assignments';
import { notesService, CaseNote } from '../../../services/api/notes';
import { doctorsService } from '../../../services/api/doctors';
import { timelineService } from '../../../services/api/timeline';
import { paymentsService } from '../../../services/api/payments';
import { Ionicons } from '@expo/vector-icons';
import { PremiumCard } from '../../../components/PremiumCard';
import { colors, spacing, typography, shadows } from '../../../theme';
import { useState } from 'react';
import { PremiumButton } from '../../../components/PremiumButton';
import IncidentReportModal from '../../../components/quality/IncidentReportModal';

const CASE_LIFECYCLE = [
  { id: 'NEW_REQUEST', label: 'New Request', color: colors.status.info, step: 1 },
  { id: 'UNDER_REVIEW', label: 'Under Review', color: colors.status.warning, step: 2 },
  { id: 'ADDITIONAL_INFO_REQUESTED', label: 'Additional Info Requested', color: colors.secondary.DEFAULT, step: 3 },
  { id: 'OPINION_SUBMITTED', label: 'Opinion Submitted', color: colors.primary[100], step: 4 },
  { id: 'ESTIMATE_SUBMITTED', label: 'Estimate Submitted', color: colors.primary[100], step: 5 },
  { id: 'PATIENT_CONFIRMED', label: 'Patient Confirmed', color: colors.status.success, step: 6 },
  { id: 'ADMISSION_SCHEDULED', label: 'Admission Scheduled', color: colors.status.success, step: 7 },
  { id: 'TREATMENT_ONGOING', label: 'Treatment Ongoing', color: colors.primary.DEFAULT, step: 8 },
  { id: 'DISCHARGED', label: 'Discharged', color: colors.gray[400], step: 9 },
  { id: 'FOLLOW_UP', label: 'Follow-up', color: colors.gray[400], step: 10 },
  { id: 'CLOSED', label: 'Closed', color: colors.text.primary, step: 11 },
];

const getStatusConfig = (statusId: string) => {
  return CASE_LIFECYCLE.find(s => s.id === statusId) || CASE_LIFECYCLE[0];
};

const getNextStatus = (currentStatusId: string) => {
  const current = CASE_LIFECYCLE.find(s => s.id === currentStatusId);
  if (!current) return null;
  return CASE_LIFECYCLE.find(s => s.step === current.step + 1);
};

export default function CaseDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user } = useAuthStore();

  const [showStatusModal, setShowStatusModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [showNotesModal, setShowNotesModal] = useState(false);
  const [showQuickActions, setShowQuickActions] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState<string>('');
  const [assignmentRole, setAssignmentRole] = useState<'PRIMARY' | 'ASSISTANT' | 'CONSULTANT'>('PRIMARY');
  const [assignmentNotes, setAssignmentNotes] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [showOpinionModal, setShowOpinionModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [opinionData, setOpinionData] = useState({
    recommendation: '',
    procedureDetails: '',
    expectedStay: '',
    risks: '',
    recoveryTimeline: ''
  });
  const [showAdmissionModal, setShowAdmissionModal] = useState(false);
  const [admissionData, setAdmissionData] = useState({
    admissionDate: '',
    surgeryDate: '',
    preOpDate: '',
    bedConfirmed: false,
  });
  const [showTreatmentModal, setShowTreatmentModal] = useState(false);
  const [treatmentStatusData, setTreatmentStatusData] = useState({
    admissionCompleted: false,
    surgeryCompleted: false,
    icuTransfer: false,
    hasComplications: false,
    expectedDischargeDate: '',
  });
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [invoiceData, setInvoiceData] = useState({
    amount: '',
    notes: '',
  });

  const { data, isLoading, error } = useQuery({
    queryKey: ['hospital-case', id],
    queryFn: () => casesService.getById(id!),
  });

  const { data: assignmentsData } = useQuery({
    queryKey: ['case-assignments', id],
    queryFn: () => assignmentsService.getByCaseId(id!),
    enabled: !!id,
    retry: false,
  });

  const { data: notesData } = useQuery({
    queryKey: ['case-notes', id],
    queryFn: () => notesService.getByCaseId(id!),
    enabled: !!id,
    retry: false,
  });

  const { data: doctorsData } = useQuery({
    queryKey: ['doctors'],
    queryFn: () => doctorsService.getAll(),
  });

  const { data: timelineData } = useQuery({
    queryKey: ['case-timeline', id],
    queryFn: () => timelineService.getByCaseId(id!),
    enabled: !!id,
    retry: false,
  });

  const statusMutation = useMutation({
    mutationFn: (status: string) => casesService.updateStatus(id!, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hospital-case', id] });
      setShowStatusModal(false);
      Alert.alert('Success', 'Case status updated successfully');
    },
    onError: (error: any) => {
      Alert.alert('Error', error.message || 'Failed to update status');
    },
  });

  const assignMutation = useMutation({
    mutationFn: (data: { doctorId: string; role: string; notes?: string }) =>
      assignmentsService.create(id!, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['case-assignments', id] });
      setShowAssignModal(false);
      setSelectedDoctor('');
      setAssignmentNotes('');
      Alert.alert('Success', 'Doctor assigned successfully');
    },
    onError: (error: any) => {
      Alert.alert('Error', error.message || 'Failed to assign doctor');
    },
  });

  const noteMutation = useMutation({
    mutationFn: (content: string) => notesService.create(id!, content),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['case-notes', id] });
      setNoteContent('');
      Alert.alert('Success', 'Note added successfully');
    },
    onError: (error: any) => {
      Alert.alert('Error', error.message || 'Failed to add note');
    },
  });

  const [showIncidentModal, setShowIncidentModal] = useState(false);

  // Discharge State
  const [showDischargeModal, setShowDischargeModal] = useState(false);
  const [activeDocType, setActiveDocType] = useState<string | null>(null);

  const acceptMutation = useMutation({
    mutationFn: () => casesService.accept(id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hospital-case', id] });
      Alert.alert('Case Accepted', 'The patient has been notified and full details are now available.');
    },
  });

  const declineMutation = useMutation({
    mutationFn: (reason: string) => casesService.decline(id!, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hospital-cases'] });
      router.back();
      Alert.alert('Case Declined', 'The case has been removed from your inbox.');
    },
  });

  const requestReportsMutation = useMutation({
    mutationFn: (notes: string) => casesService.requestReports(id!, notes),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hospital-case', id] });
      Alert.alert('Request Sent', 'The patient has been requested to provide additional documentation.');
    },
  });

  const opinionMutation = useMutation({
    mutationFn: () => casesService.submitMedicalOpinion(id!, {
      ...opinionData,
      submittedBy: user?.name || 'Unknown',
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hospital-case', id] });
      setShowOpinionModal(false);
      Alert.alert('Success', 'Medical opinion logged');
      setOpinionData({
        recommendation: '',
        procedureDetails: '',
        expectedStay: '',
        risks: '',
        recoveryTimeline: ''
      });
      Alert.alert('Opinion Submitted', 'The medical opinion has been logged and verified.');
    },
    onError: (error: any) => {
      Alert.alert('Error', error.message || 'Failed to submit opinion');
    },
  });

  const scheduleAdmissionMutation = useMutation({
    mutationFn: (details: any) => casesService.scheduleAdmission(id!, details),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hospital-case', id] });
      setShowAdmissionModal(false);
      Alert.alert('Success', 'Admission scheduled successfully');
    },
  });

  const completeChecklistItemMutation = useMutation({
    mutationFn: (itemId: string) => casesService.completeChecklistItem(id!, itemId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hospital-case', id] });
    },
  });

  const updateTreatmentMutation = useMutation({
    mutationFn: (updates: any) => casesService.updateTreatmentStatus(id!, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hospital-case', id] });
      setShowTreatmentModal(false);
      Alert.alert('Success', 'Treatment progress updated');
    },
  });

  const uploadInvoiceMutation = useMutation({
    mutationFn: (data: any) => paymentsService.uploadInvoice(id!, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hospital-case', id] });
      setShowInvoiceModal(false);
      Alert.alert('Success', 'Final invoice uploaded and pending review');
    },
  });

  const closeCaseMutation = useMutation({
    mutationFn: () => casesService.updateStatus(id!, 'CLOSED'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hospital-case', id] });
      queryClient.invalidateQueries({ queryKey: ['hospital-cases'] });
      Alert.alert('Case Closed', 'The case has been successfully closed.');
    },
    onError: (error: any) => {
      Alert.alert('Error', error.message || 'Failed to close case');
    },
  });

  const handleCreateQuote = () => {
    router.push(`/(pages)/cases/${id}/create-quote`);
  };

  const handleStatusUpdate = (status: string) => {
    statusMutation.mutate(status);
  };

  const handleAssignDoctor = () => {
    if (!selectedDoctor) {
      Alert.alert('Error', 'Please select a doctor');
      return;
    }
    assignMutation.mutate({
      doctorId: selectedDoctor,
      role: assignmentRole,
      notes: assignmentNotes || undefined,
    });
  };

  const handleAddNote = () => {
    if (!noteContent.trim()) {
      Alert.alert('Error', 'Please enter a note');
      return;
    }
    noteMutation.mutate(noteContent);
  };

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary.DEFAULT} />
      </View>
    );
  }

  if (error || !data) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>Error loading case</Text>
      </View>
    );
  }

  const caseData = data.case;

  return (
    <>
      <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <View style={styles.titleContainer}>
              <Text style={styles.caseLabel}>CASE DETAILS</Text>
              <Text style={styles.title}>{caseData.treatmentType || 'Medical Case'}</Text>
              <Text style={styles.referenceText}>Ref: {caseData.caseReference}</Text>
            </View>
            <TouchableOpacity
              style={styles.quickActionsButton}
              onPress={() => setShowQuickActions(true)}
            >
              <Ionicons name="ellipsis-vertical" size={24} color={colors.primary.DEFAULT} />
            </TouchableOpacity>
          </View>

          <View style={styles.headerStats}>
            <TouchableOpacity
              style={[styles.statusBadge, { backgroundColor: getStatusConfig(caseData.status).color + '15' }]}
              onPress={() => setShowStatusModal(true)}
            >
              <View style={[styles.statusDot, { backgroundColor: getStatusConfig(caseData.status).color }]} />
              <Text style={[styles.statusText, { color: getStatusConfig(caseData.status).color }]}>
                {getStatusConfig(caseData.status).label}
              </Text>
              <Ionicons name="chevron-down" size={14} color={getStatusConfig(caseData.status).color} style={{ marginLeft: 4 }} />
            </TouchableOpacity>

            <View style={styles.locationBadge}>
              <Ionicons name="location-outline" size={14} color={colors.text.secondary} />
              <Text style={styles.locationText}>{caseData.destinationCity || 'No Location'}</Text>
            </View>
          </View>
        </View>

        <View style={styles.mainInfoSection}>
          <PremiumCard style={styles.infoCard}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Patient Profile</Text>
              {caseData.status !== 'PENDING_ASSIGNMENT' && (
                <TouchableOpacity
                  style={styles.viewProfileButton}
                  onPress={() => router.push(`/(pages)/cases/${id}/patient-profile`)}
                >
                  <Ionicons name="person-outline" size={16} color={colors.primary.DEFAULT} />
                  <Text style={styles.viewProfileButtonText}>View Profile</Text>
                </TouchableOpacity>
              )}
            </View>
            <View style={styles.patientInfoRow}>
              <View style={styles.avatarPlaceholder}>
                <Text style={styles.avatarText}>
                  {caseData.patient?.name?.charAt(0) || 'P'}
                </Text>
              </View>
              <View style={styles.patientDetails}>
                <Text style={styles.patientName}>
                  {caseData.status === 'PENDING_ASSIGNMENT' ? caseData.patient?.id : caseData.patient?.name}
                </Text>
                <View style={styles.patientSubInfo}>
                  <Ionicons name="globe-outline" size={12} color={colors.text.tertiary} />
                  <Text style={styles.patientSubText}>{caseData.patient?.country || 'No Country'}</Text>
                  <View style={styles.dotSeparator} />
                  <Ionicons name="person-outline" size={12} color={colors.text.tertiary} />
                  <Text style={styles.patientSubText}>
                    {caseData.patient?.age || 'N/A'}{caseData.patient?.gender ? `, ${caseData.patient.gender}` : ''}
                  </Text>
                  {caseData.status !== 'PENDING_ASSIGNMENT' && (
                    <>
                      <View style={styles.dotSeparator} />
                      <Ionicons name="mail-outline" size={12} color={colors.text.tertiary} />
                      <Text style={styles.patientSubText} numberOfLines={1}>
                        {caseData.patient?.email || 'No Email'}
                      </Text>
                    </>
                  )}
                </View>
              </View>
            </View>
            {caseData.status !== 'PENDING_ASSIGNMENT' && (
              <TouchableOpacity
                style={styles.medicalProfileLink}
                onPress={() => router.push(`/(pages)/cases/${id}/patient-profile/medical`)}
              >
                <Ionicons name="medical-outline" size={18} color={colors.primary.DEFAULT} />
                <Text style={styles.medicalProfileLinkText}>View Medical Profile</Text>
                <Ionicons name="chevron-forward" size={18} color={colors.text.tertiary} />
              </TouchableOpacity>
            )}
          </PremiumCard>

          {/* Clinical Analysis */}
          <PremiumCard style={styles.infoCard}>
            <Text style={styles.sectionTitle}>Clinical Analysis</Text>
            <View style={styles.analysisItem}>
              <Text style={styles.analysisLabel}>Chief Complaint</Text>
              <Text style={styles.analysisValue}>{caseData.chiefComplaint || 'Not provided'}</Text>
            </View>
            <View style={[styles.analysisItem, { marginTop: spacing.md }]}>
              <Text style={styles.analysisLabel}>Medical History</Text>
              {caseData.medicalHistory && caseData.medicalHistory.length > 0 ? (
                caseData.medicalHistory.map((history: string, index: number) => (
                  <View key={index} style={styles.historyItem}>
                    <Ionicons name="ellipse" size={6} color={colors.text.tertiary} style={{ marginTop: 6 }} />
                    <Text style={styles.historyText}>{history}</Text>
                  </View>
                ))
              ) : (
                <Text style={styles.analysisValue}>None recorded</Text>
              )}
            </View>
            <View style={[styles.analysisItem, { marginTop: spacing.md }]}>
              <Text style={styles.analysisLabel}>Requested Treatment</Text>
              <Text style={styles.analysisValue}>{caseData.requestedTreatment || caseData.treatmentType}</Text>
            </View>
          </PremiumCard>

          {/* Medical Reports */}
          {caseData.reports && caseData.reports.length > 0 && (
            <PremiumCard style={styles.infoCard}>
              <Text style={styles.sectionTitle}>Medical Reports</Text>
              <View style={styles.reportsList}>
                {caseData.reports.map((report: any) => (
                  <TouchableOpacity key={report.id} style={styles.reportItem}>
                    <View style={styles.reportIcon}>
                      <Ionicons name="document-attach" size={20} color={colors.primary.DEFAULT} />
                    </View>
                    <View style={styles.reportInfo}>
                      <Text style={styles.reportName}>{report.name}</Text>
                      <Text style={styles.reportCategory}>{report.category}</Text>
                    </View>
                    <Ionicons name="download-outline" size={20} color={colors.text.tertiary} />
                  </TouchableOpacity>
                ))}
              </View>
            </PremiumCard>
          )}

          <PremiumCard style={styles.infoCard}>
            <Text style={styles.sectionTitle}>Case Overview</Text>
            <View style={styles.gridContainer}>
              <View style={styles.gridItem}>
                <Text style={styles.gridLabel}>Reference</Text>
                <Text style={styles.gridValue}>{caseData.caseReference}</Text>
              </View>
              <View style={styles.gridItem}>
                <Text style={styles.gridLabel}>Treatment</Text>
                <Text style={styles.gridValue}>{caseData.treatmentType}</Text>
              </View>
              <View style={styles.gridItem}>
                <Text style={styles.gridLabel}>City</Text>
                <Text style={styles.gridValue}>{caseData.destinationCity || 'N/A'}</Text>
              </View>
              <View style={styles.gridItem}>
                <Text style={styles.gridLabel}>Created</Text>
                <Text style={styles.gridValue}>
                  {new Date(caseData.createdAt).toLocaleDateString()}
                </Text>
              </View>
            </View>
          </PremiumCard>
        </View>

        {/* Timeline Quick View */}
        {timelineData?.milestones && timelineData.milestones.length > 0 && (
          <PremiumCard style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Case Timeline</Text>
              <TouchableOpacity onPress={() => router.push(`/(pages)/cases/${id}/timeline`)}>
                <Text style={styles.viewAllText}>Full History</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.progressContainer}>
              <View style={styles.progressTextRow}>
                <Text style={styles.progressPercentage}>{timelineData?.overallProgress || 0}%</Text>
                <Text style={styles.progressLabel}>Overall Completion</Text>
              </View>
              <View style={styles.progressBar}>
                <View
                  style={[
                    styles.progressFill,
                    { width: `${timelineData?.overallProgress || 0}%` },
                  ]}
                />
              </View>
            </View>

            <View style={styles.recentMilestones}>
              {timelineData?.milestones.slice(0, 3).map((milestone: any) => (
                <View key={milestone.id} style={styles.milestoneItem}>
                  <View style={styles.milestoneIcon}>
                    <Ionicons
                      name={
                        milestone.status === 'COMPLETED'
                          ? 'checkmark-circle'
                          : milestone.status === 'IN_PROGRESS'
                            ? 'time'
                            : 'ellipse-outline'
                      }
                      size={18}
                      color={
                        milestone.status === 'COMPLETED'
                          ? colors.status.success
                          : milestone.status === 'IN_PROGRESS'
                            ? colors.status.warning
                            : colors.text.tertiary
                      }
                    />
                    {milestone.id !== timelineData.milestones[2]?.id && (
                      <View style={styles.milestoneLine} />
                    )}
                  </View>
                  <View style={styles.milestoneContent}>
                    <Text style={styles.milestoneTitle} numberOfLines={1}>
                      {milestone.title}
                    </Text>
                    <Text style={styles.milestoneDate}>
                      {milestone.actualDate ? new Date(milestone.actualDate).toLocaleDateString() : 'Pending'}
                    </Text>
                  </View>
                  <View style={[
                    styles.miniStatusBadge,
                    { backgroundColor: (milestone.status === 'COMPLETED' ? colors.status.success : colors.gray[100]) + '15' }
                  ]}>
                    <Text style={[
                      styles.miniStatusText,
                      { color: milestone.status === 'COMPLETED' ? colors.status.success : colors.text.tertiary }
                    ]}>
                      {milestone.status}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          </PremiumCard>
        )}

        {/* Medical Review Section */}
        <PremiumCard style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Medical Review</Text>
            {!caseData.medicalOpinion && (
              <TouchableOpacity onPress={() => setShowOpinionModal(true)} style={styles.addIconButton}>
                <Ionicons name="medical-outline" size={20} color={colors.primary.DEFAULT} />
                <Text style={styles.addIconText}>Provide Opinion</Text>
              </TouchableOpacity>
            )}
            {caseData.medicalOpinionHistory && caseData.medicalOpinionHistory.length > 0 && (
              <TouchableOpacity onPress={() => setShowHistoryModal(true)} style={styles.historyButton}>
                <Ionicons name="time-outline" size={20} color={colors.text.secondary} />
              </TouchableOpacity>
            )}
          </View>

          {caseData.medicalOpinion ? (
            <View style={styles.opinionContent}>
              <View style={styles.opinionDisclaimer}>
                <Ionicons name="shield-checkmark" size={16} color={colors.primary.DEFAULT} />
                <Text style={styles.disclaimerText}>Preliminary medical opinion based on shared files.</Text>
              </View>

              <View style={styles.opinionDetail}>
                <Text style={styles.opinionLabel}>Recommendation</Text>
                <Text style={styles.opinionValue}>{caseData.medicalOpinion.recommendation}</Text>
              </View>

              <View style={styles.opinionRow}>
                <View style={[styles.opinionDetail, { flex: 1 }]}>
                  <Text style={styles.opinionLabel}>Expected Stay</Text>
                  <Text style={styles.opinionValue}>{caseData.medicalOpinion.expectedStay}</Text>
                </View>
                <View style={[styles.opinionDetail, { flex: 1 }]}>
                  <Text style={styles.opinionLabel}>Submitted By</Text>
                  <Text style={styles.opinionValue}>{caseData.medicalOpinion.submittedBy}</Text>
                </View>
              </View>

              <View style={styles.opinionDetail}>
                <Text style={styles.opinionLabel}>Procedure Details</Text>
                <Text style={styles.opinionValue}>{caseData.medicalOpinion.procedureDetails}</Text>
              </View>

              <View style={styles.opinionDetail}>
                <Text style={styles.opinionLabel}>Potential Risks</Text>
                <Text style={styles.opinionValue}>{caseData.medicalOpinion.risks}</Text>
              </View>

              {caseData.medicalOpinion.recoveryTimeline && (
                <View style={styles.opinionDetail}>
                  <Text style={styles.opinionLabel}>Recovery Timeline</Text>
                  <Text style={styles.opinionValue}>{caseData.medicalOpinion.recoveryTimeline}</Text>
                </View>
              )}

              {caseData.medicalOpinion.attachments && caseData.medicalOpinion.attachments.length > 0 && (
                <View style={styles.opinionDetail}>
                  <Text style={styles.opinionLabel}>Supporting Documents</Text>
                  {caseData.medicalOpinion.attachments.map((doc: any, i: number) => (
                    <TouchableOpacity key={i} style={styles.attachmentItem}>
                      <Ionicons name="document-outline" size={16} color={colors.primary.DEFAULT} />
                      <Text style={styles.attachmentText}>{doc.name}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              <View style={styles.opinionLog}>
                <Ionicons name="time-outline" size={12} color={colors.text.tertiary} />
                <Text style={styles.logText}>
                  Logged at {new Date(caseData.medicalOpinion.submittedAt).toLocaleString()}
                </Text>
              </View>
            </View>
          ) : (
            <View style={styles.emptyContainer}>
              <Ionicons name="medkit-outline" size={40} color={colors.gray[300]} />
              <Text style={styles.emptyText}>No medical opinion submitted yet</Text>
              <TouchableOpacity
                style={styles.opinionPrompt}
                onPress={() => setShowOpinionModal(true)}
              >
                <Text style={styles.opinionPromptText}>Draft Medical Opinion</Text>
              </TouchableOpacity>
            </View>
          )}
        </PremiumCard>

        {/* Quotation Analysis Section */}
        {caseData.quotes && caseData.quotes.length > 0 && (
          <PremiumCard style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <View style={styles.titleWithIcon}>
                <Text style={styles.sectionTitle}>Quotation Analysis</Text>
                {caseData.quotes[0]?.status === 'ACCEPTED' && (
                  <View style={styles.lockBadge}>
                    <Ionicons name="lock-closed" size={14} color={colors.status.success} />
                    <Text style={styles.lockText}>Confirmed</Text>
                  </View>
                )}
              </View>
            </View>

            <View style={styles.quoteSummaryCard}>
              <View style={styles.quoteMainInfo}>
                <Text style={styles.quoteProcedure}>{caseData.quotes[0].procedureName}</Text>
                <Text style={styles.quotePrice}>
                  ${caseData.quotes[0].costMin.toLocaleString()} - ${caseData.quotes[0].costMax.toLocaleString()}
                </Text>
              </View>

              <View style={styles.quoteBadgeContainer}>
                <View style={[styles.quoteStatusBadge, {
                  backgroundColor: caseData.quotes[0].status === 'ACCEPTED' ? colors.status.success + '15' : colors.status.warning + '15'
                }]}>
                  <Text style={[styles.quoteStatusText, {
                    color: caseData.quotes[0].status === 'ACCEPTED' ? colors.status.success : colors.status.warning
                  }]}>
                    {caseData.quotes[0].status.replace(/_/g, ' ')}
                  </Text>
                </View>
              </View>

              {(caseData.quotes[0] as any).variables && (
                <View style={styles.variablesBox}>
                  <Text style={styles.variablesLabel}>Cost Variables:</Text>
                  <Text style={styles.variablesText}>{(caseData.quotes[0] as any).variables}</Text>
                </View>
              )}
            </View>
          </PremiumCard>
        )}

        {/* Admission & Scheduling Section */}
        {caseData.status === 'CONFIRMED' && caseData.admissionDetails && (
          <PremiumCard style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Admission & Scheduling</Text>
              <TouchableOpacity onPress={() => setShowAdmissionModal(true)} style={styles.addIconButton}>
                <Ionicons name="calendar-outline" size={20} color={colors.primary.DEFAULT} />
                <Text style={styles.addIconText}>Update Schedule</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.admissionGrid}>
              <View style={styles.admissionCard}>
                <Text style={styles.admissionLabel}>Pre-op Tests</Text>
                <Text style={styles.admissionValue}>
                  {caseData.admissionDetails.preOpDate ? new Date(caseData.admissionDetails.preOpDate).toLocaleDateString() : 'TBD'}
                </Text>
              </View>
              <View style={styles.admissionCard}>
                <Text style={styles.admissionLabel}>Admission</Text>
                <Text style={styles.admissionValue}>
                  {caseData.admissionDetails.admissionDate ? new Date(caseData.admissionDetails.admissionDate).toLocaleDateString() : 'TBD'}
                </Text>
              </View>
              <View style={styles.admissionCard}>
                <Text style={styles.admissionLabel}>Surgery</Text>
                <Text style={styles.admissionValue}>
                  {caseData.admissionDetails.surgeryDate ? new Date(caseData.admissionDetails.surgeryDate).toLocaleDateString() : 'TBD'}
                </Text>
              </View>
            </View>

            <View style={styles.admissionLogistics}>
              <View style={styles.logisticItem}>
                <Ionicons
                  name={caseData.admissionDetails.bedConfirmed ? "checkbox" : "square-outline"}
                  size={20}
                  color={caseData.admissionDetails.bedConfirmed ? colors.status.success : colors.gray[400]}
                />
                <Text style={styles.logisticText}>Bed Confirmation Status</Text>
                <View style={[styles.logisticBadge, { backgroundColor: caseData.admissionDetails.bedConfirmed ? colors.status.success + '15' : colors.gray[100] }]}>
                  <Text style={[styles.logisticBadgeText, { color: caseData.admissionDetails.bedConfirmed ? colors.status.success : colors.text.tertiary }]}>
                    {caseData.admissionDetails.bedConfirmed ? 'CONFIRMED' : 'PENDING'}
                  </Text>
                </View>
              </View>

              {caseData.admissionDetails.admissionLetter && (
                <TouchableOpacity style={styles.logisticItem}>
                  <Ionicons name="document-text-outline" size={20} color={colors.primary.DEFAULT} />
                  <Text style={styles.logisticText} numberOfLines={1}>{caseData.admissionDetails.admissionLetter.name}</Text>
                  <Ionicons name="download-outline" size={18} color={colors.primary.DEFAULT} />
                </TouchableOpacity>
              )}
            </View>

            <View style={styles.checklistSection}>
              <Text style={styles.checklistTitle}>Admission Checklist</Text>
              {caseData.admissionDetails.checklist.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  style={styles.checklistItem}
                  onPress={() => completeChecklistItemMutation.mutate(item.id)}
                >
                  <Ionicons
                    name={item.completed ? "checkmark-circle" : "ellipse-outline"}
                    size={22}
                    color={item.completed ? colors.status.success : colors.gray[300]}
                  />
                  <Text style={[styles.checklistText, item.completed && styles.checklistTextDone]}>
                    {item.task}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </PremiumCard>
        )}

        {/* Treatment Progress Section */}
        {caseData.status === 'IN_TREATMENT' && caseData.treatmentProgress && (
          <PremiumCard style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <View style={styles.titleWithIcon}>
                <Ionicons name="medical-outline" size={20} color={colors.primary.DEFAULT} />
                <Text style={styles.sectionTitle}>In-Treatment Progress</Text>
              </View>
              <TouchableOpacity
                onPress={() => {
                  setTreatmentStatusData({
                    admissionCompleted: caseData.treatmentProgress?.admissionCompleted || false,
                    surgeryCompleted: caseData.treatmentProgress?.surgeryCompleted || false,
                    icuTransfer: caseData.treatmentProgress?.icuTransfer || false,
                    hasComplications: caseData.treatmentProgress?.hasComplications || false,
                    expectedDischargeDate: caseData.treatmentProgress?.expectedDischargeDate || '',
                  });
                  setShowTreatmentModal(true);
                }}
                style={styles.addIconButton}
              >
                <Ionicons name="create-outline" size={20} color={colors.primary.DEFAULT} />
                <Text style={styles.addIconText}>Update Status</Text>
              </TouchableOpacity>
            </View>

            {caseData.treatmentProgress.hasComplications && (
              <View style={styles.complicationBadge}>
                <Ionicons name="alert-circle" size={18} color={colors.status.error} />
                <Text style={styles.complicationText}>Active Clinical Complication Flagged</Text>
              </View>
            )}

            <View style={styles.progressTimeline}>
              <View style={styles.treatmentMilestoneRow}>
                <View style={[styles.treatmentMilestoneDot, caseData.treatmentProgress.admissionCompleted && styles.treatmentMilestoneDotDone]}>
                  {caseData.treatmentProgress.admissionCompleted && <Ionicons name="checkmark" size={12} color={colors.text.inverse} />}
                </View>
                <View style={[styles.treatmentMilestoneLine, caseData.treatmentProgress.surgeryCompleted && styles.treatmentMilestoneLineDone]} />
                <View style={[styles.treatmentMilestoneDot, caseData.treatmentProgress.surgeryCompleted && styles.treatmentMilestoneDotDone]}>
                  {caseData.treatmentProgress.surgeryCompleted && <Ionicons name="checkmark" size={12} color={colors.text.inverse} />}
                </View>
                <View style={[styles.treatmentMilestoneLine, caseData.treatmentProgress.icuTransfer && styles.treatmentMilestoneLineDone]} />
                <View style={[styles.treatmentMilestoneDot, caseData.treatmentProgress.icuTransfer && styles.treatmentMilestoneDotDone]}>
                  {caseData.treatmentProgress.icuTransfer && <Ionicons name="checkmark" size={12} color={colors.text.inverse} />}
                </View>
              </View>
              <View style={styles.treatmentMilestoneLabels}>
                <Text style={styles.treatmentMilestoneLabelText}>Admitted</Text>
                <Text style={styles.treatmentMilestoneLabelText}>Surgery</Text>
                <Text style={styles.treatmentMilestoneLabelText}>ICU/Ward</Text>
              </View>
            </View>

            <View style={styles.dischargeInfo}>
              <View style={styles.dischargeItem}>
                <Text style={styles.dischargeLabel}>Expected Discharge</Text>
                <Text style={styles.dischargeValue}>
                  {caseData.treatmentProgress.expectedDischargeDate ? new Date(caseData.treatmentProgress.expectedDischargeDate).toLocaleDateString() : 'TBD'}
                </Text>
              </View>
              <Text style={styles.lastUpdateText}>
                Last updated: {new Date(caseData.treatmentProgress.lastUpdated).toLocaleString()}
              </Text>
            </View>
          </PremiumCard>
        )}

        {/* Billing & Settlement Section */}
        {(caseData.status === 'IN_TREATMENT' || caseData.status === 'COMPLETED') && (
          <PremiumCard style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <View style={styles.titleWithIcon}>
                <Ionicons name="receipt-outline" size={20} color={colors.primary.DEFAULT} />
                <Text style={styles.sectionTitle}>Billing & Settlement</Text>
              </View>
              {!caseData.billingDetails?.finalInvoice && (
                <TouchableOpacity
                  onPress={() => setShowInvoiceModal(true)}
                  style={styles.addIconButton}
                >
                  <Ionicons name="cloud-upload-outline" size={20} color={colors.primary.DEFAULT} />
                  <Text style={styles.addIconText}>Upload Invoice</Text>
                </TouchableOpacity>
              )}
            </View>

            {caseData.billingDetails ? (
              <View style={styles.billingContent}>
                <View style={styles.settlementStatusRow}>
                  <Text style={styles.billingLabel}>Settlement Status</Text>
                  <View style={[styles.settlementStatusBadge, {
                    backgroundColor: getSettlementColor(caseData.billingDetails.settlementStatus) + '15'
                  }]}>
                    <Text style={[styles.settlementStatusBadgeText, {
                      color: getSettlementColor(caseData.billingDetails.settlementStatus)
                    }]}>
                      {caseData.billingDetails.settlementStatus}
                    </Text>
                  </View>
                </View>

                <View style={styles.priceComparisonGrid}>
                  <View style={styles.priceCompareItem}>
                    <Text style={styles.priceCompareLabel}>Accepted Estimate</Text>
                    <Text style={styles.priceCompareValue}>${caseData.billingDetails.estimateAmount.toLocaleString()}</Text>
                  </View>
                  <View style={styles.priceCompareItem}>
                    <Text style={styles.priceCompareLabel}>Final Invoice</Text>
                    <Text style={[styles.priceCompareValue, (caseData.billingDetails.varianceAmount && caseData.billingDetails.varianceAmount > (caseData.billingDetails.estimateAmount * 0.05)) ? { color: colors.status.error } : null]}>
                      {caseData.billingDetails.finalInvoice ? `$${caseData.billingDetails.finalInvoice.amount.toLocaleString()}` : 'Pending'}
                    </Text>
                  </View>
                </View>

                {caseData.billingDetails.varianceAmount && caseData.billingDetails.varianceAmount > (caseData.billingDetails.estimateAmount * 0.05) && (
                  <View style={styles.varianceFlag}>
                    <Ionicons name="warning" size={16} color={colors.status.error} />
                    <Text style={styles.varianceText}>Significant variance detected: ${caseData.billingDetails.varianceAmount.toLocaleString()} ({((caseData.billingDetails.varianceAmount / caseData.billingDetails.estimateAmount) * 100).toFixed(1)}%)</Text>
                  </View>
                )}

                <View style={styles.settlementBreakdown}>
                  <View style={styles.breakdownRow}>
                    <Text style={styles.breakdownLabel}>Total Billed</Text>
                    <Text style={styles.breakdownValue}>
                      ${(caseData.billingDetails.finalInvoice?.amount || 0).toLocaleString()}
                    </Text>
                  </View>
                  <View style={styles.breakdownRow}>
                    <Text style={styles.breakdownLabel}>Platform Commission</Text>
                    <Text style={[styles.breakdownValue, { color: colors.status.error }]}>
                      -${caseData.billingDetails.commissionPaid.toLocaleString()}
                    </Text>
                  </View>
                  <View style={[styles.breakdownRow, styles.netSettlementRow]}>
                    <Text style={styles.netSettlementLabel}>Net Settlement</Text>
                    <Text style={styles.netSettlementValue}>
                      ${((caseData.billingDetails.finalInvoice?.amount || 0) - caseData.billingDetails.commissionPaid).toLocaleString()}
                    </Text>
                  </View>
                </View>

                {caseData.billingDetails.settlementReportUrl && (
                  <TouchableOpacity style={styles.reportDownloadButton}>
                    <Ionicons name="download-outline" size={20} color={colors.primary.DEFAULT} />
                    <Text style={styles.reportDownloadText}>Download Settlement Report</Text>
                  </TouchableOpacity>
                )}
              </View>
            ) : (
              <View style={styles.emptyContainer}>
                <Ionicons name="receipt-outline" size={40} color={colors.gray[300]} />
                <Text style={styles.emptyText}>Billing details not initialized</Text>
              </View>
            )}
          </PremiumCard>
        )}

        {/* Discharge & Records Section */}
        {caseData.status === 'IN_TREATMENT' && caseData.dischargeDetails && (
          <PremiumCard style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <View style={styles.titleWithIcon}>
                <Ionicons name="folder-open-outline" size={20} color={colors.primary.DEFAULT} />
                <Text style={styles.sectionTitle}>Discharge & Records</Text>
              </View>
            </View>

            <View style={styles.dischargeSection}>
              {[
                { key: 'dischargeSummary', label: 'Discharge Summary', required: true },
                { key: 'prescriptions', label: 'Prescriptions', required: true },
                { key: 'followUpInstructions', label: 'Follow-up Instructions', required: true },
                { key: 'fitnessToFly', label: 'Fitness-to-Fly Certificate', required: false },
              ].map((doc) => {
                const isUploaded = doc.key === 'prescriptions'
                  ? (caseData.dischargeDetails?.prescriptions && caseData.dischargeDetails.prescriptions.length > 0)
                  : !!caseData.dischargeDetails?.[doc.key as keyof typeof caseData.dischargeDetails];

                return (
                  <View key={doc.key} style={styles.dischargeDocItem}>
                    <View style={styles.dischargeDocInfo}>
                      <Text style={styles.dischargeDocTitle}>
                        {doc.label} {doc.required && <Text style={{ color: colors.status.error }}>*</Text>}
                      </Text>
                      <Text style={styles.dischargeDocStatus}>
                        {isUploaded ? 'Uploaded' : 'Pending Upload'}
                      </Text>
                    </View>
                    {isUploaded ? (
                      <TouchableOpacity style={styles.viewButtonSmall}>
                        <Ionicons name="eye-outline" size={14} color={colors.text.secondary} />
                        <Text style={styles.viewButtonTextSmall}>View</Text>
                      </TouchableOpacity>
                    ) : (
                      <TouchableOpacity
                        style={styles.uploadButtonSmall}
                        onPress={() => {
                          setActiveDocType(doc.key);
                          setShowDischargeModal(true);
                        }}
                      >
                        <Text style={styles.uploadButtonTextSmall}>Upload</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                );
              })}

              <View style={styles.closeCaseContainer}>
                <PremiumButton
                  title="Complete Discharge & Close Case"
                  onPress={() => {
                    Alert.alert(
                      'Confirm Close Case',
                      'Are you sure you want to close this case? This action cannot be undone.',
                      [
                        { text: 'Cancel', style: 'cancel' },
                        { text: 'Close Case', style: 'destructive', onPress: () => closeCaseMutation.mutate() }
                      ]
                    );
                  }}
                  loading={closeCaseMutation.isPending}
                  disabled={
                    !caseData.dischargeDetails?.dischargeSummary ||
                    !caseData.dischargeDetails?.prescriptions?.length ||
                    !caseData.dischargeDetails?.followUpInstructions
                  }
                  variant={
                    (!caseData.dischargeDetails?.dischargeSummary ||
                      !caseData.dischargeDetails?.prescriptions?.length ||
                      !caseData.dischargeDetails?.followUpInstructions) ? 'outline' : 'primary'
                  }
                />
              </View>
            </View>
          </PremiumCard>
        )}

        {/* Assignments Section */}
        <PremiumCard style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Clinical Team</Text>
            <TouchableOpacity onPress={() => setShowAssignModal(true)} style={styles.addIconButton}>
              <Ionicons name="person-add-outline" size={20} color={colors.primary.DEFAULT} />
              <Text style={styles.addIconText}>Assign</Text>
            </TouchableOpacity>
          </View>
          {assignmentsData?.assignments && assignmentsData.assignments.length > 0 ? (
            assignmentsData.assignments.map((assignment: CaseAssignment) => (
              <View key={assignment.id} style={styles.assignmentItem}>
                <View style={styles.assignmentAvatarPlaceholder}>
                  <Text style={styles.assignmentAvatarText}>
                    {assignment.doctor.name.charAt(0)}
                  </Text>
                </View>
                <View style={styles.assignmentInfo}>
                  <Text style={styles.assignmentName}>{assignment.doctor.name}</Text>
                  <Text style={styles.assignmentSpecialty}>{assignment.doctor.specialization}</Text>
                </View>
                <View style={[styles.assignmentRoleBadge, {
                  backgroundColor: assignment.role === 'PRIMARY' ? colors.primary.DEFAULT + '15' : colors.gray[100]
                }]}>
                  <Text style={[styles.assignmentRoleText, {
                    color: assignment.role === 'PRIMARY' ? colors.primary.DEFAULT : colors.text.secondary
                  }]}>
                    {assignment.role}
                  </Text>
                </View>
              </View>
            ))
          ) : (
            <View style={styles.emptyContainer}>
              <Ionicons name="people-outline" size={40} color={colors.gray[300]} />
              <Text style={styles.emptyText}>No clinical team assigned</Text>
            </View>
          )}
        </PremiumCard>

        {/* Notes Section */}
        <PremiumCard style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Clinical Notes</Text>
            <TouchableOpacity onPress={() => setShowNotesModal(true)} style={styles.addIconButton}>
              <Ionicons name="create-outline" size={20} color={colors.primary.DEFAULT} />
              <Text style={styles.addIconText}>Add Note</Text>
            </TouchableOpacity>
          </View>
          {notesData?.notes && notesData.notes.length > 0 ? (
            notesData.notes.slice(0, 3).map((note: CaseNote) => (
              <View key={note.id} style={styles.noteItem}>
                <View style={styles.noteHeader}>
                  <Text style={styles.noteAuthor}>{note.author?.name || 'Practitioner'}</Text>
                  <Text style={styles.noteDate}>
                    {new Date(note.createdAt).toLocaleDateString()}
                  </Text>
                </View>
                <Text style={styles.noteContent} numberOfLines={2}>{note.content}</Text>
              </View>
            ))
          ) : (
            <View style={styles.emptyContainer}>
              <Ionicons name="create-outline" size={40} color={colors.gray[300]} />
              <Text style={styles.emptyText}>No clinical notes recorded</Text>
            </View>
          )}
          {notesData?.notes && notesData.notes.length > 3 && (
            <TouchableOpacity
              style={styles.viewMoreButton}
              onPress={() => setShowNotesModal(true)}
            >
              <Text style={styles.viewMoreText}>
                View all {notesData.notes.length} notes
              </Text>
            </TouchableOpacity>
          )}
        </PremiumCard>

        {caseData.status === 'PENDING_ASSIGNMENT' ? (
          <View style={styles.engagementBar}>
            <TouchableOpacity
              style={[styles.engageButton, styles.declineButton]}
              onPress={() => {
                Alert.prompt('Decline Case', 'Please provide a reason for declining this case:', [
                  { text: 'Cancel', style: 'cancel' },
                  { text: 'Decline', style: 'destructive', onPress: (reason: string | undefined) => declineMutation.mutate(reason || 'No reason provided') }
                ]);
              }}
            >
              <Text style={styles.declineButtonText}>Decline</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.engageButton, styles.requestButton]}
              onPress={() => {
                Alert.prompt('Request Reports', 'Specify what additional reports are needed:', [
                  { text: 'Cancel', style: 'cancel' },
                  { text: 'Request', onPress: (notes: string | undefined) => requestReportsMutation.mutate(notes || '') }
                ]);
              }}
            >
              <Text style={styles.requestButtonText}>Request Info</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.engageButton, styles.acceptButton]}
              onPress={() => {
                Alert.alert('Accept Case?', 'By accepting, you commit to providing a quote for this patient.', [
                  { text: 'Cancel', style: 'cancel' },
                  { text: 'Accept', style: 'default', onPress: () => acceptMutation.mutate() }
                ]);
              }}
            >
              {acceptMutation.isPending ? <ActivityIndicator color={colors.text.inverse} /> : <Text style={styles.acceptButtonText}>Accept Case</Text>}
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.actions}>
            <PremiumButton
              title={caseData.quotes && caseData.quotes.some((q: any) => q.status === 'ACCEPTED') ? "Confirmed Estimate Locked" : "Create Patient Quote"}
              onPress={handleCreateQuote}
              variant={caseData.quotes && caseData.quotes.some((q: any) => q.status === 'ACCEPTED') ? "secondary" : "primary"}
              icon={caseData.quotes && caseData.quotes.some((q: any) => q.status === 'ACCEPTED') ? "lock-closed-outline" : "document-text-outline"}
              style={styles.mainActionButton}
              disabled={caseData.quotes && caseData.quotes.some((q: any) => q.status === 'ACCEPTED')}
            />
          </View>
        )}

        <View style={styles.quickNavTabs}>
          <TouchableOpacity
            style={styles.navTab}
            onPress={() => router.push(`/(pages)/cases/${id}/documents`)}
          >
            <View style={[styles.navIconContainer, { backgroundColor: colors.primary.DEFAULT + '10' }]}>
              <Ionicons name="folder-outline" size={22} color={colors.primary.DEFAULT} />
            </View>
            <Text style={styles.navTabText}>Documents</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.navTab}
            onPress={() => router.push(`/(pages)/cases/${id}/messages`)}
          >
            <View style={[styles.navIconContainer, { backgroundColor: colors.primary.subtle }]}>
              <Ionicons name="chatbubbles-outline" size={22} color={colors.primary.DEFAULT} />
            </View>
            <Text style={styles.navTabText}>Messages</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.navTab}
            onPress={() => router.push(`/(pages)/cases/${id}/timeline`)}
          >
            <View style={[styles.navIconContainer, { backgroundColor: colors.status.warning + '20' }]}>
              <Ionicons name="time-outline" size={22} color={colors.status.warning} />
            </View>
            <Text style={styles.navTabText}>Progress</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Status Update Modal */}
      <Modal
        visible={showStatusModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowStatusModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Update Case Status</Text>
              <TouchableOpacity onPress={() => setShowStatusModal(false)}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            <ScrollView>
              <View style={styles.lifecycleContainer}>
                {(() => {
                  const currentConfig = getStatusConfig(caseData.status);
                  const nextConfig = getNextStatus(caseData.status);

                  return (
                    <>
                      <View style={styles.currentStatusBox}>
                        <Text style={styles.lifecycleLabel}>Current Stage</Text>
                        <View style={[styles.statusDisplayLarge, { backgroundColor: currentConfig.color + '15' }]}>
                          <View style={[styles.statusDotLarge, { backgroundColor: currentConfig.color }]} />
                          <Text style={[styles.statusTextLarge, { color: currentConfig.color }]}>
                            {currentConfig.label}
                          </Text>
                          <Text style={styles.stepNumber}>Step {currentConfig.step} of 11</Text>
                        </View>
                      </View>

                      <View style={styles.lifecycleActionArea}>
                        {nextConfig ? (
                          <>
                            <Ionicons name="arrow-down-circle" size={32} color={colors.gray[300]} style={{ alignSelf: 'center', marginVertical: 12 }} />
                            <Text style={styles.nextStageLabel}>Next Stage</Text>
                            <TouchableOpacity
                              style={styles.nextStageButton}
                              onPress={() => handleStatusUpdate(nextConfig.id)}
                              disabled={statusMutation.isPending}
                            >
                              <View style={styles.nextStageContent}>
                                <Text style={styles.nextStageTitle}>{nextConfig.label}</Text>
                                <Text style={styles.nextStageSubtitle}>Proceed to Step {nextConfig.step}</Text>
                              </View>
                              <Ionicons name="arrow-forward-circle" size={32} color={colors.primary.DEFAULT} />
                            </TouchableOpacity>
                            <Text style={styles.lifecycleWarning}>
                              ⚠️ Strict Lifecycle Enforced: You cannot skip steps.
                            </Text>
                          </>
                        ) : (
                          <View style={styles.completedState}>
                            <Ionicons name="checkmark-circle" size={48} color={colors.status.success} />
                            <Text style={styles.completedText}>Case Lifecycle Completed</Text>
                          </View>
                        )}
                      </View>

                      <View style={styles.lifecycleTimeline}>
                        <Text style={styles.timelineTitle}>Lifecycle Overview</Text>
                        {CASE_LIFECYCLE.map((stage) => {
                          const isPast = stage.step < currentConfig.step;
                          const isCurrent = stage.step === currentConfig.step;

                          return (
                            <View key={stage.id} style={styles.timelineItem}>
                              <View style={[
                                styles.timelineDot,
                                isPast && { backgroundColor: stage.color },
                                isCurrent && { backgroundColor: stage.color, borderColor: stage.color, borderWidth: 4 },
                                !isPast && !isCurrent && { backgroundColor: colors.gray[200] }
                              ]} />
                              {stage.id !== 'CLOSED' && (
                                <View style={[
                                  styles.timelineLine,
                                  isPast && { backgroundColor: stage.color },
                                  !isPast && { backgroundColor: colors.gray[200] }
                                ]} />
                              )}
                              <Text style={[
                                styles.timelineText,
                                isCurrent && { fontWeight: 'bold', color: colors.text.primary },
                                !isCurrent && { color: colors.text.tertiary }
                              ]}>
                                {stage.label}
                              </Text>
                            </View>
                          );
                        })}
                      </View>
                    </>
                  );
                })()}
              </View>
            </ScrollView>
            {statusMutation.isPending && (
              <View style={styles.loadingOverlay}>
                <ActivityIndicator size="large" color={colors.primary.DEFAULT} />
              </View>
            )}
          </View>
        </View>
      </Modal>

      {/* Assignment Modal */}
      <Modal
        visible={showAssignModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowAssignModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Assign Doctor</Text>
              <TouchableOpacity onPress={() => setShowAssignModal(false)}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalScroll}>
              <Text style={styles.modalLabel}>Select Doctor</Text>
              {doctorsData?.doctors.map((doctor) => (
                <TouchableOpacity
                  key={doctor.id}
                  style={[
                    styles.doctorOption,
                    selectedDoctor === doctor.id && styles.doctorOptionSelected,
                  ]}
                  onPress={() => setSelectedDoctor(doctor.id)}
                >
                  <View style={styles.doctorInfo}>
                    <Text style={styles.doctorName}>{doctor.name}</Text>
                    <Text style={styles.doctorSpecialty}>{doctor.specialization}</Text>
                  </View>
                  {selectedDoctor === doctor.id && (
                    <Ionicons name="checkmark-circle" size={24} color={colors.primary.DEFAULT} />
                  )}
                </TouchableOpacity>
              ))}

              <Text style={styles.modalLabel}>Role</Text>
              <View style={styles.roleButtons}>
                {(['PRIMARY', 'ASSISTANT', 'CONSULTANT'] as const).map((role) => (
                  <TouchableOpacity
                    key={role}
                    style={[
                      styles.roleButton,
                      assignmentRole === role && styles.roleButtonSelected,
                    ]}
                    onPress={() => setAssignmentRole(role)}
                  >
                    <Text
                      style={[
                        styles.roleButtonText,
                        assignmentRole === role && styles.roleButtonTextSelected,
                      ]}
                    >
                      {role}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.modalLabel}>Notes (Optional)</Text>
              <TextInput
                style={styles.textArea}
                multiline
                numberOfLines={4}
                placeholder="Add assignment notes..."
                value={assignmentNotes}
                onChangeText={setAssignmentNotes}
              />

              <PremiumButton
                title="Assign Doctor"
                onPress={handleAssignDoctor}
                variant="primary"
                loading={assignMutation.isPending}
                disabled={assignMutation.isPending || !selectedDoctor}
                style={{ marginTop: 10 }}
              />
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Notes Modal */}
      <Modal
        visible={showNotesModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowNotesModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Case Notes</Text>
              <TouchableOpacity onPress={() => setShowNotesModal(false)}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalScroll}>
              <Text style={styles.modalLabel}>Add New Note</Text>
              <TextInput
                style={styles.textArea}
                multiline
                numberOfLines={6}
                placeholder="Enter your note..."
                value={noteContent}
                onChangeText={setNoteContent}
              />
              <PremiumButton
                title="Add Note"
                onPress={handleAddNote}
                variant="primary"
                loading={noteMutation.isPending}
                disabled={noteMutation.isPending || !noteContent.trim()}
                style={{ marginTop: 10 }}
              />

              <Text style={[styles.modalLabel, { marginTop: 24 }]}>All Notes</Text>
              {notesData?.notes && notesData.notes.length > 0 ? (
                notesData.notes.map((note: CaseNote) => (
                  <View key={note.id} style={styles.noteItemFull}>
                    <Text style={styles.noteContentFull}>{note.content}</Text>
                    <View style={styles.noteFooter}>
                      <Text style={styles.noteAuthor}>
                        {note.author?.name || 'Unknown'}
                      </Text>
                      <Text style={styles.noteDateFull}>
                        {new Date(note.createdAt).toLocaleString()}
                      </Text>
                    </View>
                  </View>
                ))
              ) : (
                <Text style={styles.emptyText}>No notes yet</Text>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Quick Actions Modal */}
      <Modal
        visible={showQuickActions}
        transparent
        animationType="fade"
        onRequestClose={() => setShowQuickActions(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowQuickActions(false)}
        >
          <View style={styles.quickActionsMenu}>
            <TouchableOpacity
              style={styles.quickActionItem}
              onPress={() => {
                setShowQuickActions(false);
                handleCreateQuote();
              }}
            >
              <Ionicons name="document-text" size={24} color={colors.primary.DEFAULT} />
              <Text style={styles.quickActionText}>Create Quote</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.quickActionItem}
              onPress={() => {
                setShowQuickActions(false);
                setShowStatusModal(true);
              }}
            >
              <Ionicons name="flag" size={24} color={colors.status.warning} />
              <Text style={styles.quickActionText}>Update Status</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.quickActionItem}
              onPress={() => {
                setShowQuickActions(false);
                setShowAssignModal(true);
              }}
            >
              <Ionicons name="person-add" size={24} color={colors.status.success} />
              <Text style={styles.quickActionText}>Assign Doctor</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.quickActionItem}
              onPress={() => {
                setShowQuickActions(false);
                router.push(`/(pages)/cases/${id}/messages`);
              }}
            >
              <Ionicons name="chatbubbles" size={24} color={colors.primary.DEFAULT} />
              <Text style={styles.quickActionText}>Send Message</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.quickActionItem}
              onPress={() => {
                setShowQuickActions(false);
                router.push(`/(pages)/cases/${id}/timeline`);
              }}
            >
              <Ionicons name="time" size={24} color={colors.primary[100]} />
              <Text style={styles.quickActionText}>View Timeline</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.quickActionItem}
              onPress={() => {
                setShowQuickActions(false);
                setShowIncidentModal(true);
              }}
            >
              <Ionicons name="warning" size={24} color={colors.status.error} />
              <Text style={styles.quickActionText}>Report Incident</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Medical Opinion Modal */}
      <Modal
        visible={showOpinionModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowOpinionModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Submit Medical Opinion</Text>
              <TouchableOpacity onPress={() => setShowOpinionModal(false)}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalScroll}>
              <View style={styles.modalBanner}>
                <Ionicons name="information-circle" size={20} color={colors.primary.DEFAULT} />
                <Text style={styles.bannerText}>
                  Opinions are for internal coordination. Avoid promises or guarantees.
                </Text>
              </View>

              <Text style={styles.modalLabel}>Treatment Recommendation</Text>
              <TextInput
                style={styles.textArea}
                multiline
                numberOfLines={3}
                placeholder="e.g. Recommended for Robotic Knee Surgery..."
                value={opinionData.recommendation}
                onChangeText={(text) => setOpinionData(prev => ({ ...prev, recommendation: text }))}
              />

              <Text style={styles.modalLabel}>Procedure Details</Text>
              <TextInput
                style={styles.textArea}
                multiline
                numberOfLines={3}
                placeholder="Specify clinical approach..."
                value={opinionData.procedureDetails}
                onChangeText={(text) => setOpinionData(prev => ({ ...prev, procedureDetails: text }))}
              />

              <View style={styles.modalRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.modalLabel}>Expected Stay</Text>
                  <TextInput
                    style={styles.modalInput}
                    placeholder="e.g. 5-7 days"
                    value={opinionData.expectedStay}
                    onChangeText={(text) => setOpinionData(prev => ({ ...prev, expectedStay: text }))}
                  />
                </View>
              </View>

              <Text style={[styles.modalLabel, { marginTop: spacing.base }]}>Risk Evaluation</Text>
              <TextInput
                style={styles.textArea}
                multiline
                numberOfLines={3}
                placeholder="Note any high-level risks or complications..."
                value={opinionData.risks}
                onChangeText={(text) => setOpinionData(prev => ({ ...prev, risks: text }))}
              />

              <Text style={[styles.modalLabel, { marginTop: spacing.base }]}>Recovery Timeline</Text>
              <TextInput
                style={styles.modalInput}
                placeholder="e.g. 2 weeks bed rest, 1 month rehab..."
                value={opinionData.recoveryTimeline}
                onChangeText={(text) => setOpinionData(prev => ({ ...prev, recoveryTimeline: text }))}
              />

              <TouchableOpacity style={styles.uploadBoxSmall}>
                <Ionicons name="attach-outline" size={24} color={colors.primary.DEFAULT} />
                <Text style={styles.uploadTextSmall}>Attach Supporting Documents</Text>
              </TouchableOpacity>

              <PremiumButton
                title="Log Official Opinion"
                onPress={() => opinionMutation.mutate()}
                variant="primary"
                loading={opinionMutation.isPending}
                disabled={!opinionData.recommendation || !opinionData.procedureDetails}
                style={{ marginTop: 10 }}
              />

              <View style={styles.disclaimerContainer}>
                <Text style={styles.legalDisclaimer}>
                  By submitting, you acknowledge that this opinion is based solely on the records provided and does not constitute a final surgical commitment.
                </Text>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Admission Modal */}
      <Modal
        visible={showAdmissionModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowAdmissionModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Schedule Admission</Text>
              <TouchableOpacity onPress={() => setShowAdmissionModal(false)}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalScroll}>
              <View style={styles.formSection}>
                <Text style={styles.modalLabel}>Logistics Confirmation</Text>
                <TouchableOpacity
                  style={styles.toggleRow}
                  onPress={() => setAdmissionData({ ...admissionData, bedConfirmed: !admissionData.bedConfirmed })}
                >
                  <Text style={styles.toggleLabel}>Bed Availability Confirmed</Text>
                  <Ionicons
                    name={admissionData.bedConfirmed ? "toggle" : "toggle-outline"}
                    size={40}
                    color={admissionData.bedConfirmed ? colors.status.success : colors.gray[300]}
                  />
                </TouchableOpacity>
              </View>

              <View style={styles.formSection}>
                <Text style={styles.modalLabel}>Key Dates (YYYY-MM-DD)</Text>
                <TextInput
                  style={styles.modalInput}
                  placeholder="Pre-op Date"
                  value={admissionData.preOpDate}
                  onChangeText={(text) => setAdmissionData({ ...admissionData, preOpDate: text })}
                />
                <TextInput
                  style={styles.modalInput}
                  placeholder="Admission Date"
                  value={admissionData.admissionDate}
                  onChangeText={(text) => setAdmissionData({ ...admissionData, admissionDate: text })}
                />
                <TextInput
                  style={styles.modalInput}
                  placeholder="Surgery Date"
                  value={admissionData.surgeryDate}
                  onChangeText={(text) => setAdmissionData({ ...admissionData, surgeryDate: text })}
                />
              </View>

              <TouchableOpacity style={styles.uploadBox}>
                <Ionicons name="cloud-upload-outline" size={32} color={colors.primary.DEFAULT} />
                <Text style={styles.uploadText}>Upload Admission Letter</Text>
                <Text style={styles.uploadSubtext}>PDF or Image up to 5MB</Text>
              </TouchableOpacity>

              <PremiumButton
                title="Confirm Schedule"
                onPress={() => scheduleAdmissionMutation.mutate(admissionData)}
                loading={scheduleAdmissionMutation.isPending}
                style={{ marginTop: 10 }}
              />
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Treatment Update Modal */}
      <Modal
        visible={showTreatmentModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowTreatmentModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Update Treatment Status</Text>
              <TouchableOpacity onPress={() => setShowTreatmentModal(false)}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalScroll}>
              <View style={styles.formSection}>
                <Text style={styles.modalLabel}>Milestones</Text>

                <TouchableOpacity
                  style={styles.toggleRow}
                  onPress={() => setTreatmentStatusData({ ...treatmentStatusData, admissionCompleted: !treatmentStatusData.admissionCompleted })}
                >
                  <Text style={styles.toggleLabel}>Admission Completed</Text>
                  <Ionicons
                    name={treatmentStatusData.admissionCompleted ? "checkbox" : "square-outline"}
                    size={24}
                    color={treatmentStatusData.admissionCompleted ? colors.status.success : colors.gray[300]}
                  />
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.toggleRow}
                  onPress={() => setTreatmentStatusData({ ...treatmentStatusData, surgeryCompleted: !treatmentStatusData.surgeryCompleted })}
                >
                  <Text style={styles.toggleLabel}>Surgery Completed</Text>
                  <Ionicons
                    name={treatmentStatusData.surgeryCompleted ? "checkbox" : "square-outline"}
                    size={24}
                    color={treatmentStatusData.surgeryCompleted ? colors.status.success : colors.gray[300]}
                  />
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.toggleRow}
                  onPress={() => setTreatmentStatusData({ ...treatmentStatusData, icuTransfer: !treatmentStatusData.icuTransfer })}
                >
                  <Text style={styles.toggleLabel}>In ICU Transfer</Text>
                  <Ionicons
                    name={treatmentStatusData.icuTransfer ? "checkbox" : "square-outline"}
                    size={24}
                    color={treatmentStatusData.icuTransfer ? colors.status.success : colors.gray[300]}
                  />
                </TouchableOpacity>
              </View>

              <View style={[styles.formSection, { backgroundColor: colors.status.error + '05', padding: spacing.md, borderRadius: 12 }]}>
                <Text style={[styles.modalLabel, { color: colors.status.error }]}>Complications (Internal Flag)</Text>
                <TouchableOpacity
                  style={styles.toggleRow}
                  onPress={() => setTreatmentStatusData({ ...treatmentStatusData, hasComplications: !treatmentStatusData.hasComplications })}
                >
                  <Text style={[styles.toggleLabel, treatmentStatusData.hasComplications && { color: colors.status.error, fontWeight: 'bold' }]}>
                    Flag Complication
                  </Text>
                  <Ionicons
                    name={treatmentStatusData.hasComplications ? "alert-circle" : "ellipse-outline"}
                    size={24}
                    color={treatmentStatusData.hasComplications ? colors.status.error : colors.gray[300]}
                  />
                </TouchableOpacity>
                <Text style={styles.uploadSubtext}>This notify the platform clinical team for coordination.</Text>
              </View>

              <View style={styles.formSection}>
                <Text style={styles.modalLabel}>Discharge Logistics</Text>
                <TextInput
                  style={styles.modalInput}
                  placeholder="Expected Discharge (YYYY-MM-DD)"
                  value={treatmentStatusData.expectedDischargeDate}
                  onChangeText={(text) => setTreatmentStatusData({ ...treatmentStatusData, expectedDischargeDate: text })}
                />
              </View>

              <PremiumButton
                title="Update Treatment Dashboard"
                onPress={() => updateTreatmentMutation.mutate(treatmentStatusData)}
                loading={updateTreatmentMutation.isPending}
                style={{ marginTop: 10 }}
              />
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Invoice Upload Modal */}
      <Modal
        visible={showInvoiceModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowInvoiceModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Upload Final Invoice</Text>
              <TouchableOpacity onPress={() => setShowInvoiceModal(false)}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalScroll}>
              <View style={styles.bannerInfo}>
                <Ionicons name="information-circle" size={20} color={colors.primary.DEFAULT} />
                <Text style={styles.bannerText}>
                  Please ensure the final amount matches the hospital's official records.
                </Text>
              </View>

              <View style={styles.formSection}>
                <Text style={styles.modalLabel}>Final Billed Amount ($)</Text>
                <TextInput
                  style={styles.modalInput}
                  placeholder="e.g. 12800"
                  keyboardType="numeric"
                  value={invoiceData.amount}
                  onChangeText={(text) => setInvoiceData({ ...invoiceData, amount: text })}
                />
              </View>

              <View style={styles.formSection}>
                <Text style={styles.modalLabel}>Notes (Optional)</Text>
                <TextInput
                  style={styles.textArea}
                  multiline
                  numberOfLines={4}
                  placeholder="Note any additions or discounts..."
                  value={invoiceData.notes}
                  onChangeText={(text) => setInvoiceData({ ...invoiceData, notes: text })}
                />
              </View>

              <TouchableOpacity style={styles.uploadBox}>
                <Ionicons name="document-attach-outline" size={32} color={colors.primary.DEFAULT} />
                <Text style={styles.uploadText}>Select Invoice PDF</Text>
                <Text style={styles.uploadSubtext}>Upload the official signed and stamped invoice.</Text>
              </TouchableOpacity>

              <View style={styles.disclaimerContainer}>
                <Text style={styles.legalDisclaimer}>
                  By uploading, you certify that this is a final and accurate representation of the patient's medical bill.
                </Text>
              </View>

              <PremiumButton
                title="Submit for Settlement"
                onPress={() => uploadInvoiceMutation.mutate(invoiceData)}
                loading={uploadInvoiceMutation.isPending}
                disabled={!invoiceData.amount}
                style={{ marginTop: 10 }}
              />
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Invoice Upload Modal */}
      <Modal
        visible={showInvoiceModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowInvoiceModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Upload Final Invoice</Text>
              <TouchableOpacity onPress={() => setShowInvoiceModal(false)}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalScroll}>
              <View style={styles.bannerInfo}>
                <Ionicons name="information-circle" size={20} color={colors.primary.DEFAULT} />
                <Text style={styles.bannerText}>
                  Please ensure the final amount matches the hospital's official records.
                </Text>
              </View>

              <View style={styles.formSection}>
                <Text style={styles.modalLabel}>Final Billed Amount ($)</Text>
                <TextInput
                  style={styles.modalInput}
                  placeholder="e.g. 12800"
                  keyboardType="numeric"
                  value={invoiceData.amount}
                  onChangeText={(text) => setInvoiceData({ ...invoiceData, amount: text })}
                />
              </View>

              <View style={styles.formSection}>
                <Text style={styles.modalLabel}>Notes (Optional)</Text>
                <TextInput
                  style={styles.textArea}
                  multiline
                  numberOfLines={4}
                  placeholder="Note any additions or discounts..."
                  value={invoiceData.notes}
                  onChangeText={(text) => setInvoiceData({ ...invoiceData, notes: text })}
                />
              </View>

              <TouchableOpacity style={styles.uploadBox}>
                <Ionicons name="document-attach-outline" size={32} color={colors.primary.DEFAULT} />
                <Text style={styles.uploadText}>Select Invoice PDF</Text>
                <Text style={styles.uploadSubtext}>Upload the official signed and stamped invoice.</Text>
              </TouchableOpacity>

              <View style={styles.disclaimerContainer}>
                <Text style={styles.legalDisclaimer}>
                  By uploading, you certify that this is a final and accurate representation of the patient's medical bill.
                </Text>
              </View>

              <PremiumButton
                title="Submit for Settlement"
                onPress={() => uploadInvoiceMutation.mutate(invoiceData)}
                loading={uploadInvoiceMutation.isPending}
                disabled={!invoiceData.amount}
                style={{ marginTop: 10 }}
              />
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Discharge Upload Modal */}
      <Modal
        visible={showDischargeModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowDischargeModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                Upload {activeDocType?.replace(/([A-Z])/g, ' $1').trim()}
              </Text>
              <TouchableOpacity onPress={() => setShowDischargeModal(false)}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>

            <View style={styles.modalBody}>
              <View style={styles.bannerInfo}>
                <Ionicons name="information-circle" size={20} color={colors.primary.DEFAULT} />
                <Text style={styles.bannerText}>
                  Supported formats: PDF, JPG, PNG. Max size: 5MB.
                </Text>
              </View>

              <TouchableOpacity
                style={styles.uploadBox}
                onPress={() => {
                  Alert.alert('Upload Document', 'File picker is not yet available. Please use the web portal to upload documents.');
                }}
              >
                <Ionicons name="cloud-upload" size={48} color={colors.primary.DEFAULT} />
                <Text style={styles.uploadText}>Tap to Select File</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
      {/* History Modal */}
      <Modal
        visible={showHistoryModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowHistoryModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Opinion History</Text>
              <TouchableOpacity onPress={() => setShowHistoryModal(false)}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalScroll}>
              {caseData.medicalOpinionHistory?.map((history: any, index: number) => (
                <View key={index} style={styles.historyCard}>
                  <View style={styles.historyHeader}>
                    <Text style={styles.historyDate}>{new Date(history.submittedAt).toLocaleDateString()}</Text>
                    <Text style={styles.historyAuthor}>{history.submittedBy}</Text>
                  </View>
                  <Text style={styles.historyRecommendation}>{history.recommendation}</Text>
                </View>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </>
  );
}

function getStatusColor(status: string): string {
  const statusColors: Record<string, string> = {
    NEW: colors.status.info,
    REVIEW: colors.status.warning,
    QUOTE_SHARED: colors.status.success,
    CONFIRMED: colors.status.success,
    COMPLETED: colors.gray[400],
    CLOSED: colors.gray[400],
    PENDING_ASSIGNMENT: colors.status.warning,
  };
  return statusColors[status] || colors.gray[400];
}

function getSettlementColor(status: string): string {
  const settlementColors: Record<string, string> = {
    PENDING: colors.gray[400],
    IN_REVIEW: colors.status.warning,
    INITIATED: colors.status.info,
    COMPLETED: colors.status.success,
  };
  return settlementColors[status] || colors.gray[400];
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.secondary,
  },
  scrollContent: {
    paddingBottom: spacing.xxl,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background.primary,
  },
  header: {
    backgroundColor: colors.background.primary,
    padding: spacing.xl,
    paddingTop: spacing.lg,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    ...shadows.md,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.base,
  },
  titleContainer: {
    flex: 1,
  },
  caseLabel: {
    fontSize: 10,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary.DEFAULT,
    letterSpacing: 1.5,
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  title: {
    fontSize: typography.fontSize['2xl'],
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: 2,
  },
  referenceText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.tertiary,
    fontWeight: typography.fontWeight.medium,
  },
  quickActionsButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.background.secondary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerStats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 6,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.bold,
    textTransform: 'uppercase',
  },
  locationBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  locationText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    fontWeight: typography.fontWeight.medium,
  },
  mainInfoSection: {
    padding: spacing.base,
    gap: spacing.base,
  },
  infoCard: {
    padding: spacing.lg,
    borderRadius: 24,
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
    marginBottom: spacing.base,
  },
  viewAllText: {
    fontSize: typography.fontSize.sm,
    color: colors.primary.DEFAULT,
    fontWeight: typography.fontWeight.semibold,
  },
  viewProfileButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 8,
    backgroundColor: colors.primary.subtle,
  },
  viewProfileButtonText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
    color: colors.primary.DEFAULT,
  },
  patientInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  avatarPlaceholder: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary.DEFAULT,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: colors.text.inverse,
    fontSize: 20,
    fontWeight: 'bold',
  },
  patientDetails: {
    flex: 1,
  },
  patientName: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: 4,
  },
  patientSubInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  patientSubText: {
    fontSize: typography.fontSize.xs,
    color: colors.text.tertiary,
    fontWeight: typography.fontWeight.medium,
    flexShrink: 1,
  },
  medicalProfileLink: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
    gap: spacing.sm,
  },
  medicalProfileLinkText: {
    flex: 1,
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.medium,
    color: colors.primary.DEFAULT,
  },
  dotSeparator: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: colors.border.DEFAULT,
    marginHorizontal: 4,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  gridItem: {
    width: '47%',
    backgroundColor: colors.background.secondary,
    padding: spacing.md,
    borderRadius: 16,
  },
  gridLabel: {
    fontSize: 10,
    color: colors.text.tertiary,
    fontWeight: typography.fontWeight.bold,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  gridValue: {
    fontSize: typography.fontSize.sm,
    color: colors.text.primary,
    fontWeight: typography.fontWeight.semibold,
  },
  sectionCard: {
    marginHorizontal: spacing.base,
    marginBottom: spacing.base,
    padding: spacing.lg,
    borderRadius: 24,
  },
  historyButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: colors.gray[100],
    marginLeft: 8,
  },
  attachmentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
    padding: 8,
    backgroundColor: colors.background.secondary,
    borderRadius: 8,
  },
  attachmentText: {
    fontSize: typography.fontSize.sm,
    color: colors.primary.DEFAULT,
    fontWeight: typography.fontWeight.medium,
  },
  uploadBoxSmall: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background.secondary,
    borderWidth: 1,
    borderColor: colors.gray[200],
    borderStyle: 'dashed',
    borderRadius: 12,
    padding: spacing.md,
    marginTop: spacing.md,
    gap: 8,
  },
  uploadTextSmall: {
    fontSize: typography.fontSize.sm,
    color: colors.primary.DEFAULT,
    fontWeight: typography.fontWeight.medium,
  },
  addIconButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.primary.DEFAULT + '10',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  addIconText: {
    fontSize: typography.fontSize.xs,
    color: colors.primary.DEFAULT,
    fontWeight: typography.fontWeight.bold,
  },
  progressContainer: {
    marginBottom: spacing.lg,
  },
  progressTextRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
    marginBottom: 8,
  },
  progressPercentage: {
    fontSize: typography.fontSize['3xl'],
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  progressLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.text.tertiary,
    fontWeight: typography.fontWeight.medium,
  },
  progressBar: {
    height: 8,
    backgroundColor: colors.gray[100],
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.status.success,
    borderRadius: 4,
  },
  recentMilestones: {
    gap: spacing.sm,
  },
  milestoneItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  milestoneIcon: {
    alignItems: 'center',
    width: 20,
  },
  milestoneLine: {
    width: 1,
    flex: 1,
    minHeight: 20,
    backgroundColor: colors.border.light,
    marginTop: 4,
  },
  milestoneContent: {
    flex: 1,
  },
  milestoneTitle: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
  },
  milestoneDate: {
    fontSize: 10,
    color: colors.text.tertiary,
    marginTop: 2,
  },
  miniStatusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  miniStatusText: {
    fontSize: 9,
    fontWeight: typography.fontWeight.bold,
    textTransform: 'uppercase',
  },
  assignmentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
    gap: spacing.md,
  },
  assignmentAvatarPlaceholder: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.gray[200],
    justifyContent: 'center',
    alignItems: 'center',
  },
  assignmentAvatarText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: colors.text.secondary,
  },
  assignmentInfo: {
    flex: 1,
  },
  assignmentName: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  assignmentSpecialty: {
    fontSize: typography.fontSize.xs,
    color: colors.text.tertiary,
    marginTop: 2,
  },
  assignmentRoleBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  assignmentRoleText: {
    fontSize: 10,
    fontWeight: typography.fontWeight.bold,
  },
  noteItem: {
    padding: spacing.md,
    backgroundColor: colors.background.secondary,
    borderRadius: 16,
    marginBottom: spacing.sm,
  },
  noteHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  noteAuthor: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  noteDate: {
    fontSize: 10,
    color: colors.text.tertiary,
  },
  noteContent: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    lineHeight: 20,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
    gap: spacing.sm,
  },
  emptyText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.tertiary,
    fontStyle: 'italic',
  },
  actions: {
    padding: spacing.base,
  },
  mainActionButton: {
    borderRadius: 20,
  },
  quickNavTabs: {
    flexDirection: 'row',
    padding: spacing.base,
    gap: spacing.sm,
  },
  navTab: {
    flex: 1,
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.background.primary,
    padding: spacing.md,
    borderRadius: 20,
    ...shadows.sm,
  },
  navIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
  },
  navTabText: {
    fontSize: 11,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.secondary,
  },
  viewMoreButton: {
    marginTop: 12,
    paddingVertical: 8,
  },
  viewMoreText: {
    fontSize: 14,
    color: colors.primary.DEFAULT,
    textAlign: 'center',
    fontWeight: '600',
  },
  textSize_lg: {
    fontSize: typography.fontSize.md,
  },
  // Renamed from 'icon' to 'generalIcon' to avoid duplication
  generalIcon: {
    marginRight: 8,
  },
  error: {
    color: colors.status.error,
    fontSize: typography.fontSize.md,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: colors.background.primary,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    maxHeight: '90%',
    paddingBottom: spacing.xl,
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
  modalScroll: {
    padding: spacing.xl,
  },
  modalLabel: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.secondary,
    marginBottom: spacing.base,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  statusOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
    borderRadius: 16,
    marginBottom: spacing.sm,
    backgroundColor: colors.background.secondary,
  },
  statusOptionSelected: {
    backgroundColor: colors.primary.DEFAULT + '10',
    borderWidth: 1,
    borderColor: colors.primary.DEFAULT,
  },
  modalStatusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 12,
  },
  statusOptionText: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    flex: 1,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 32,
  },
  doctorOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.lg,
    borderRadius: 16,
    marginBottom: spacing.sm,
    backgroundColor: colors.background.secondary,
  },
  doctorOptionSelected: {
    backgroundColor: colors.primary.DEFAULT + '10',
    borderWidth: 1,
    borderColor: colors.primary.DEFAULT,
  },
  doctorInfo: {
    flex: 1,
  },
  doctorName: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: 2,
  },
  doctorSpecialty: {
    fontSize: typography.fontSize.xs,
    color: colors.text.tertiary,
  },
  roleButtons: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.xl,
  },
  roleButton: {
    flex: 1,
    padding: spacing.md,
    borderRadius: 12,
    backgroundColor: colors.background.secondary,
    alignItems: 'center',
  },
  roleButtonSelected: {
    backgroundColor: colors.primary.DEFAULT,
  },
  roleButtonText: {
    fontSize: typography.fontSize.xs,
    color: colors.text.secondary,
    fontWeight: typography.fontWeight.bold,
  },
  roleButtonTextSelected: {
    color: colors.text.inverse,
  },
  textArea: {
    backgroundColor: colors.background.secondary,
    borderRadius: 16,
    padding: spacing.lg,
    fontSize: typography.fontSize.sm,
    color: colors.text.primary,
    minHeight: 120,
    textAlignVertical: 'top',
    marginBottom: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  quickActionsMenu: {
    backgroundColor: colors.background.primary,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    padding: spacing.xl,
    paddingBottom: spacing['3xl'],
    ...shadows.lg,
  },
  quickActionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
    borderRadius: 16,
    marginBottom: spacing.sm,
    backgroundColor: colors.background.secondary,
  },
  quickActionText: {
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
    marginLeft: 16,
    fontWeight: typography.fontWeight.semibold,
  },
  noteItemFull: {
    backgroundColor: colors.background.secondary,
    padding: spacing.lg,
    borderRadius: 16,
    marginBottom: spacing.base,
  },
  noteContentFull: {
    fontSize: typography.fontSize.sm,
    color: colors.text.primary,
    lineHeight: 22,
    marginBottom: spacing.md,
  },
  noteFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
    paddingTop: spacing.sm,
  },
  noteDateFull: {
    fontSize: 10,
    color: colors.text.tertiary,
  },
  analysisItem: {
    backgroundColor: colors.background.secondary,
    padding: spacing.md,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: colors.primary.DEFAULT,
  },
  analysisLabel: {
    fontSize: 10,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.tertiary,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 4,
  },
  analysisValue: {
    fontSize: typography.fontSize.sm,
    color: colors.text.primary,
    lineHeight: 20,
    fontWeight: typography.fontWeight.medium,
  },
  historyItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginBottom: 4,
  },
  historyText: {
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
    lineHeight: 22,
    flex: 1,
  },
  reportsList: {
    gap: spacing.sm,
  },
  reportItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.secondary,
    padding: spacing.md,
    borderRadius: 12,
    gap: spacing.md,
  },
  reportIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primary.subtle,
    justifyContent: 'center',
    alignItems: 'center',
  },
  reportInfo: {
    flex: 1,
  },
  reportName: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
  },
  reportCategory: {
    fontSize: 10,
    color: colors.text.tertiary,
    marginTop: 2,
  },
  engagementBar: {
    flexDirection: 'row',
    padding: spacing.base,
    gap: spacing.base,
    backgroundColor: colors.background.primary,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
    marginTop: spacing.md,
  },
  engageButton: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  declineButton: {
    flex: 0.7,
    backgroundColor: colors.background.secondary,
    borderWidth: 1,
    borderColor: colors.status.error + '50',
  },
  declineButtonText: {
    color: colors.status.error,
    fontWeight: typography.fontWeight.bold,
    fontSize: typography.fontSize.sm,
  },
  requestButton: {
    backgroundColor: colors.background.secondary,
    borderWidth: 1,
    borderColor: colors.primary.DEFAULT + '50',
  },
  requestButtonText: {
    color: colors.primary.DEFAULT,
    fontWeight: typography.fontWeight.bold,
    fontSize: typography.fontSize.sm,
  },
  acceptButton: {
    backgroundColor: colors.primary.DEFAULT,
    ...shadows.md,
  },
  acceptButtonText: {
    color: colors.text.inverse,
    fontWeight: typography.fontWeight.bold,
    fontSize: typography.fontSize.sm,
  },
  opinionContent: {
    gap: spacing.md,
  },
  opinionDisclaimer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.primary.subtle,
    padding: spacing.md,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.primary.DEFAULT + '20',
  },
  disclaimerText: {
    fontSize: 11,
    color: colors.primary.DEFAULT,
    fontWeight: typography.fontWeight.semibold,
  },
  opinionDetail: {
    backgroundColor: colors.background.secondary,
    padding: spacing.md,
    borderRadius: 12,
  },
  opinionLabel: {
    fontSize: 10,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.tertiary,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 4,
  },
  opinionValue: {
    fontSize: typography.fontSize.sm,
    color: colors.text.primary,
    fontWeight: typography.fontWeight.medium,
    lineHeight: 20,
  },
  opinionRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  opinionLog: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: spacing.sm,
    justifyContent: 'flex-end',
  },
  logText: {
    fontSize: 10,
    color: colors.text.tertiary,
    fontStyle: 'italic',
  },
  opinionPrompt: {
    marginTop: spacing.sm,
    backgroundColor: colors.primary.DEFAULT,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
  },
  opinionPromptText: {
    color: colors.text.inverse,
    fontWeight: typography.fontWeight.bold,
    fontSize: typography.fontSize.sm,
  },
  modalBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.primary.subtle,
    padding: spacing.lg,
    borderRadius: 16,
    marginBottom: spacing.xl,
  },
  bannerText: {
    flex: 1,
    fontSize: typography.fontSize.xs,
    color: colors.primary.DEFAULT,
    fontWeight: typography.fontWeight.medium,
    lineHeight: 18,
  },
  modalRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.base,
  },
  modalInput: {
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    padding: spacing.md,
    fontSize: typography.fontSize.sm,
    color: colors.text.primary,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  disclaimerContainer: {
    marginTop: spacing.xl,
    padding: spacing.md,
    backgroundColor: colors.background.secondary,
    borderRadius: 8,
  },
  legalDisclaimer: {
    fontSize: 10,
    color: colors.text.tertiary,
    textAlign: 'center',
    lineHeight: 16,
  },
  titleWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  lockBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.status.success + '10',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  lockText: {
    fontSize: 10,
    fontWeight: typography.fontWeight.bold,
    color: colors.status.success,
    textTransform: 'uppercase',
  },
  quoteSummaryCard: {
    backgroundColor: colors.background.secondary,
    padding: spacing.md,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  quoteMainInfo: {
    marginBottom: spacing.sm,
  },
  quoteProcedure: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: 4,
  },
  quotePrice: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary.DEFAULT,
  },
  quoteBadgeContainer: {
    flexDirection: 'row',
    marginVertical: spacing.sm,
  },
  quoteStatusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  quoteStatusText: {
    fontSize: 10,
    fontWeight: typography.fontWeight.bold,
    textTransform: 'uppercase',
  },
  variablesBox: {
    marginTop: spacing.sm,
    padding: spacing.sm,
    backgroundColor: colors.background.primary,
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: colors.secondary.DEFAULT,
  },
  variablesLabel: {
    fontSize: 10,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.tertiary,
    marginBottom: 2,
  },
  variablesText: {
    fontSize: typography.fontSize.xs,
    color: colors.text.secondary,
    lineHeight: 16,
  },
  admissionGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: spacing.base,
  },
  admissionCard: {
    flex: 1,
    backgroundColor: colors.background.secondary,
    padding: spacing.sm,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  admissionLabel: {
    fontSize: 10,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.tertiary,
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  admissionValue: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  admissionLogistics: {
    gap: 8,
    marginBottom: spacing.base,
  },
  logisticItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.background.secondary,
    padding: spacing.sm,
    borderRadius: 8,
  },
  logisticText: {
    flex: 1,
    fontSize: typography.fontSize.sm,
    color: colors.text.primary,
  },
  logisticBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  logisticBadgeText: {
    fontSize: 10,
    fontWeight: typography.fontWeight.bold,
  },
  checklistSection: {
    marginTop: spacing.sm,
  },
  checklistTitle: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.sm,
  },
  checklistItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: spacing.sm,
  },
  checklistText: {
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
  },
  checklistTextDone: {
    color: colors.text.tertiary,
    textDecorationLine: 'line-through',
  },
  formSection: {
    marginBottom: spacing.xl,
  },
  formLabel: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.secondary,
    marginBottom: spacing.sm,
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.background.secondary,
    padding: spacing.base,
    borderRadius: 12,
  },
  toggleLabel: {
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
  },
  uploadBox: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: colors.primary.DEFAULT + '20',
    borderRadius: 12,
    padding: spacing.xl,
    alignItems: 'center',
    backgroundColor: colors.primary.DEFAULT + '05',
    marginBottom: spacing.xl,
  },
  uploadText: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.primary.DEFAULT,
    marginTop: spacing.sm,
  },
  uploadSubtext: {
    fontSize: typography.fontSize.xs,
    color: colors.text.tertiary,
    marginTop: 4,
  },
  complicationBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.status.error + '10',
    padding: spacing.md,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.status.error + '20',
    marginBottom: spacing.base,
  },
  complicationText: {
    fontSize: 12,
    fontWeight: typography.fontWeight.bold,
    color: colors.status.error,
  },
  progressTimeline: {
    paddingVertical: spacing.md,
  },
  treatmentMilestoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
  },
  treatmentMilestoneDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.gray[200],
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
  },
  treatmentMilestoneDotDone: {
    backgroundColor: colors.status.success,
  },
  treatmentMilestoneLine: {
    flex: 1,
    height: 3,
    backgroundColor: colors.gray[200],
    marginHorizontal: -2,
  },
  treatmentMilestoneLineDone: {
    backgroundColor: colors.status.success,
  },
  treatmentMilestoneLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
  },
  treatmentMilestoneLabelText: {
    fontSize: 10,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.tertiary,
    width: 60,
    textAlign: 'center',
  },
  dischargeInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginTop: spacing.base,
    paddingTop: spacing.base,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  dischargeItem: {
    gap: 4,
  },
  dischargeLabel: {
    fontSize: 10,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.tertiary,
    textTransform: 'uppercase',
  },
  dischargeValue: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  lastUpdateText: {
    fontSize: 9,
    color: colors.text.tertiary,
    fontStyle: 'italic',
  },
  billingContent: {
    marginTop: spacing.sm,
  },
  settlementStatusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.base,
  },
  billingLabel: {
    fontSize: 12,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.tertiary,
    textTransform: 'uppercase',
  },
  settlementStatusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  settlementStatusBadgeText: {
    fontSize: 10,
    fontWeight: typography.fontWeight.bold,
    textTransform: 'uppercase',
  },
  priceComparisonGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: spacing.base,
  },
  priceCompareItem: {
    flex: 1,
    backgroundColor: colors.background.secondary,
    padding: spacing.sm,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  priceCompareLabel: {
    fontSize: 10,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.tertiary,
    marginBottom: 4,
  },
  priceCompareValue: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  varianceFlag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.status.error + '10',
    padding: spacing.sm,
    borderRadius: 8,
    marginBottom: spacing.base,
  },
  varianceText: {
    fontSize: 11,
    color: colors.status.error,
    fontWeight: typography.fontWeight.bold,
    flex: 1,
  },
  settlementBreakdown: {
    backgroundColor: colors.background.secondary,
    padding: spacing.md,
    borderRadius: 12,
    gap: 10,
  },
  breakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  breakdownLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  breakdownValue: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
  },
  netSettlementRow: {
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
    paddingTop: 10,
    marginTop: 2,
  },
  netSettlementLabel: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  netSettlementValue: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary.DEFAULT,
  },
  reportDownloadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: spacing.sm,
    padding: spacing.sm,
  },
  reportDownloadText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
    color: colors.primary.DEFAULT,
  },
  bannerInfo: {
    flexDirection: 'row',
    backgroundColor: colors.primary.DEFAULT + '10',
    padding: spacing.md,
    borderRadius: 12,
    gap: 12,
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  dischargeSection: {
    gap: 15,
  },
  dischargeDocItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  dischargeDocInfo: {
    flex: 1,
    gap: 4,
  },
  dischargeDocTitle: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
  },
  dischargeDocStatus: {
    fontSize: 10,
    color: colors.text.tertiary,
    fontStyle: 'italic',
  },
  uploadButtonSmall: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: colors.primary.DEFAULT + '15',
    borderRadius: 6,
  },
  uploadButtonTextSmall: {
    fontSize: 11,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary.DEFAULT,
  },
  viewButtonSmall: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: colors.background.secondary,
    borderRadius: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  viewButtonTextSmall: {
    fontSize: 11,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.secondary,
  },
  closeCaseContainer: {
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  lifecycleContainer: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.lg,
  },
  currentStatusBox: {
    marginBottom: spacing.lg,
  },
  lifecycleLabel: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.tertiary,
    textTransform: 'uppercase',
    marginBottom: spacing.sm,
  },
  statusDisplayLarge: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: 12,
    gap: spacing.sm,
  },
  statusDotLarge: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  statusTextLarge: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.bold,
    flex: 1,
  },
  stepNumber: {
    fontSize: typography.fontSize.sm,
    color: colors.text.tertiary,
  },
  lifecycleActionArea: {
    marginTop: spacing.md,
  },
  nextStageLabel: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.tertiary,
    textTransform: 'uppercase',
    marginBottom: spacing.sm,
  },
  nextStageButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.md,
    backgroundColor: colors.primary.subtle,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.primary.DEFAULT,
  },
  nextStageContent: {
    flex: 1,
  },
  nextStageTitle: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary.DEFAULT,
  },
  nextStageSubtitle: {
    fontSize: typography.fontSize.sm,
    color: colors.primary.DEFAULT,
    opacity: 0.7,
  },
  lifecycleWarning: {
    fontSize: typography.fontSize.sm,
    color: colors.status.warning,
    textAlign: 'center',
    marginTop: spacing.md,
    paddingHorizontal: spacing.md,
  },
  completedState: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
    gap: spacing.md,
  },
  completedText: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.status.success,
  },
  lifecycleTimeline: {
    marginTop: spacing.lg,
    paddingTop: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  timelineTitle: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.secondary,
    marginBottom: spacing.md,
  },
  timelineItem: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  timelineDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginTop: 4,
  },
  timelineLine: {
    width: 1,
    backgroundColor: colors.border.light,
    marginLeft: 4,
    marginBottom: -8,
  },
  timelineText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    flex: 1,
  },
  modalBody: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.lg,
  },
  historyCard: {
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  historyDate: {
    fontSize: typography.fontSize.sm,
    color: colors.text.tertiary,
  },
  historyAuthor: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    fontWeight: typography.fontWeight.medium,
  },
  historyRecommendation: {
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
    marginTop: spacing.xs,
  },
});
