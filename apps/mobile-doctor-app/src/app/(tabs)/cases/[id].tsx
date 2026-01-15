/**
 * Doctor App - Case Details Screen
 * View case details and submit medical opinion
 */

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState, useEffect } from 'react';
import { casesService, CaseDetailResponse } from '../../../services/api/cases';
import { templatesService } from '../../../services/api/templates';
import { Ionicons } from '@expo/vector-icons';
import DocumentViewer from '../../../components/DocumentViewer';
import RichTextEditor from '../../../components/RichTextEditor';
import { Modal, FlatList } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { useOfflineQuery, useOfflineMutation, useOnlineStatus } from '../../../hooks/useOffline';
import { cacheData, getCachedData } from '../../../lib/offline';
import { ErrorBoundary } from '../../../components/ErrorBoundary';
import { Skeleton } from '../../../components/SkeletonLoader';
import { getAnonymizedPatientId } from '../../../utils/sla';

export default function CaseDetailsScreen() {
  const { id: caseId } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [refreshing, setRefreshing] = useState(false);
  const [medicalOpinion, setMedicalOpinion] = useState('');
  const [treatmentPlan, setTreatmentPlan] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState<any>(null);
  const [documentViewerVisible, setDocumentViewerVisible] = useState(false);
  const [showTemplateSelector, setShowTemplateSelector] = useState(false);
  const [templates, setTemplates] = useState<any[]>([]);
  const [applyingTemplate, setApplyingTemplate] = useState(false);

  // New structured fields
  const [showStructuredFields, setShowStructuredFields] = useState(false);
  const [alternativeTreatments, setAlternativeTreatments] = useState('');
  const [hospitalStayValue, setHospitalStayValue] = useState('');
  const [hospitalStayUnit, setHospitalStayUnit] = useState('days');
  const [recoveryValue, setRecoveryValue] = useState('');
  const [recoveryUnit, setRecoveryUnit] = useState('weeks');
  const [risksComplications, setRisksComplications] = useState('');
  const [preOpRequirements, setPreOpRequirements] = useState('');
  const [remarksToCareTeam, setRemarksToCareTeam] = useState('');
  const [clarificationNote, setClarificationNote] = useState('');
  const [supportingDocs, setSupportingDocs] = useState<any[]>([]);
  const [followUpRecommendations, setFollowUpRecommendations] = useState('');
  const [followUpTimeline, setFollowUpTimeline] = useState('');
  const [postOpNotes, setPostOpNotes] = useState('');
  const [showPatientInfo, setShowPatientInfo] = useState(false);
  const [showCaseInfo, setShowCaseInfo] = useState(false);
  const [showOpinionForm, setShowOpinionForm] = useState(false);

  const online = useOnlineStatus();
  const { data, isLoading, error, isOffline } = useOfflineQuery(
    ['doctor-case', caseId],
    () => casesService.getById(caseId!),
    {
      enabled: !!caseId,
      staleTime: 5 * 60 * 1000,
    }
  );

  // Load from cache if offline
  useEffect(() => {
    if (isOffline && !data && caseId) {
      loadCachedCase();
    }
  }, [isOffline, data, caseId]);

  const loadCachedCase = async () => {
    const cached = await getCachedData(`doctor-case_${caseId}`);
    if (cached) {
      // Data will be loaded from cache by the query
      queryClient.setQueryData(['doctor-case', caseId], cached);
    }
  };

  const handlePickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'image/*', 'text/*'],
        copyToCacheDirectory: true,
        multiple: true,
      });

      if (!result.canceled && result.assets) {
        const newDocs = result.assets.map((asset) => ({
          name: asset.name,
          uri: asset.uri,
          type: asset.mimeType,
          size: asset.size,
        }));
        setSupportingDocs([...supportingDocs, ...newDocs]);
        Alert.alert('Success', `${newDocs.length} document(s) added`);
      }
    } catch (error: any) {
      console.error('Error picking document:', error);
      Alert.alert('Error', 'Failed to select document');
    }
  };

  const removeDocument = (index: number) => {
    const newDocs = supportingDocs.filter((_, i) => i !== index);
    setSupportingDocs(newDocs);
  };

  // Mandatory disclaimer text
  const MANDATORY_DISCLAIMER = '\n\n---\n\n**Disclaimer:** This medical opinion is based on available medical records and documentation provided. It is subject to in-person clinical evaluation and may be modified after direct patient consultation and additional diagnostic tests if required.';

  // Pre-populate fields from data
  useEffect(() => {
    if (data) {
      const caseData = (data as CaseDetailResponse).case;
      // Note: These fields might need to come from the MedicalOpinion record
      // For now we'll assume they are part of the caseData returned by the API
      if (caseData.hospitalMedicalInfo?.opinion) setMedicalOpinion(caseData.hospitalMedicalInfo.opinion);
      if (caseData.hospitalMedicalInfo?.plan) setTreatmentPlan(caseData.hospitalMedicalInfo.plan);

      // Follow-up fields
      if ((caseData as any).followUpRecommendations) setFollowUpRecommendations((caseData as any).followUpRecommendations);
      if ((caseData as any).followUpTimeline) setFollowUpTimeline((caseData as any).followUpTimeline);
      if ((caseData as any).postOpNotes) setPostOpNotes((caseData as any).postOpNotes);
    }
  }, [data]);

  const submitMutation = useOfflineMutation(
    () => {
      // Auto-append disclaimer to medical opinion if not empty
      const opinionWithDisclaimer = medicalOpinion.trim()
        ? medicalOpinion.trim() + MANDATORY_DISCLAIMER
        : '';

      return casesService.submitOpinion(caseId!, {
        medicalOpinion: opinionWithDisclaimer || undefined,
        treatmentPlan: treatmentPlan.trim() || undefined,
        // Structured fields (optional)
        alternativeTreatments: alternativeTreatments.trim() || undefined,
        hospitalStay: hospitalStayValue ? {
          value: parseInt(hospitalStayValue),
          unit: hospitalStayUnit
        } : undefined,
        recoveryTimeline: recoveryValue ? {
          value: parseInt(recoveryValue),
          unit: recoveryUnit
        } : undefined,
        risksComplications: risksComplications.trim() || undefined,
        preOpRequirements: preOpRequirements.trim() || undefined,
        remarksToCareTeam: remarksToCareTeam.trim() || undefined,
        clarificationNote: clarificationNote.trim() || undefined,
        // File uploads (to be implemented on backend)
        supportingDocuments: supportingDocs.length > 0 ? supportingDocs : undefined,
        followUpRecommendations: followUpRecommendations.trim() || undefined,
        followUpTimeline: followUpTimeline.trim() || undefined,
        postOpNotes: postOpNotes.trim() || undefined,
      } as any);
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['doctor-case', caseId] });
        queryClient.invalidateQueries({ queryKey: ['doctor-cases'] });
        if (online) {
          Alert.alert('Success', 'Medical opinion submitted successfully');
        } else {
          Alert.alert('Queued', 'Your opinion will be submitted when you go online');
        }
        setMedicalOpinion('');
        setTreatmentPlan('');
        setIsSubmitting(false);
      },
      onError: (error: any) => {
        if (error.message !== 'OFFLINE_QUEUED') {
          Alert.alert('Error', error.response?.data?.error || 'Failed to submit opinion');
        }
        setIsSubmitting(false);
      },
      invalidateQueries: [['doctor-case', caseId], ['doctor-cases']],
    }
  );

  // Removed automatic isSettled effect as we handle it in handleSubmit and mutation options

  const onRefresh = async () => {
    setRefreshing(true);
    await queryClient.refetchQueries({ queryKey: ['doctor-case', caseId] });
    setRefreshing(false);
  };

  const validateCommunicationPolicies = (text: string) => {
    if (!text) return { valid: true };

    // 1. External Links (http, https, www, .com/net/org etc)
    const urlPattern = /(https?:\/\/[^\s]+|www\.[^\s]+|[a-zA-Z0-9-]+\.(com|net|org|edu|gov|io|co|me|info|biz|icu|xyz|online|shop|site|biz|club|tech|app)\b)/gi;
    if (urlPattern.test(text)) return { valid: false, reason: 'External links are not allowed.' };

    // 2. Phone numbers / WhatsApp (looking for 8+ digit sequences or common patterns)
    // Matches patterns like +1234567890, 123-456-7890, 123 456 7890, or just digits 0123456789
    const phonePattern = /(\+?\d[\d\s\-\(\).+]{8,}\d)/g;
    // Specific keywords combined with digits
    const contactKeywords = /(phone|whatsapp|contact|call|tele|mobile|number|reachable|reach|msg|text)\s*[:\-\s]*\d+/gi;
    if (phonePattern.test(text) || contactKeywords.test(text)) return { valid: false, reason: 'Sharing contact numbers or WhatsApp is not allowed.' };

    // 3. Emails
    const emailPattern = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
    if (emailPattern.test(text)) return { valid: false, reason: 'Sharing email addresses is not allowed.' };

    // 4. Price / Commercial discussion
    const priceKeywords = /(price|cost|amount|budget|fee|charge|dollar|usd|payment|pay|billing|invoice|quote|total|discount|save|money|cash)\b/gi;
    const currencyPattern = /([$£€¥₹]\s*\d+)/g;
    if (priceKeywords.test(text) || currencyPattern.test(text)) return { valid: false, reason: 'Discussions related to pricing, costs, or payments are not allowed.' };

    return { valid: true };
  };

  const CommunicationSafetyDisclaimer = () => (
    <View style={styles.safetyBox}>
      <View style={styles.safetyHeader}>
        <Ionicons name="shield-checkmark" size={16} color="#059669" />
        <Text style={styles.safetyTitle}>Communication Rules</Text>
      </View>
      <View style={styles.safetyRow}>
        <Ionicons name="close-circle" size={12} color="#DC2626" />
        <Text style={styles.safetyItem}>No direct contact info (Phone/WhatsApp/Email)</Text>
      </View>
      <View style={styles.safetyRow}>
        <Ionicons name="close-circle" size={12} color="#DC2626" />
        <Text style={styles.safetyItem}>No price or cost discussions</Text>
      </View>
      <View style={styles.safetyRow}>
        <Ionicons name="close-circle" size={12} color="#DC2626" />
        <Text style={styles.safetyItem}>No external website links</Text>
      </View>
      <Text style={styles.safetyFootnote}>All exchanges are logged and audited by the platform.</Text>
    </View>
  );

  const handleSubmit = () => {
    if (!medicalOpinion.trim() && !treatmentPlan.trim() && !followUpRecommendations.trim() && !postOpNotes.trim()) {
      Alert.alert('Error', 'Please provide at least a medical opinion, follow-up recommendation, or post-op note');
      return;
    }

    // Communication Policy Validation
    const fieldsToValidate = [
      { name: 'Medical Opinion', value: medicalOpinion },
      { name: 'Treatment Plan', value: treatmentPlan },
      { name: 'Alternative Treatments', value: alternativeTreatments },
      { name: 'Pre-Op Requirements', value: preOpRequirements },
      { name: 'Risks & Complications', value: risksComplications },
      { name: 'Remarks to Care Team', value: remarksToCareTeam },
      { name: 'Clarification Note', value: clarificationNote },
      { name: 'Follow-Up Recommendations', value: followUpRecommendations },
      { name: 'Post-Op Notes', value: postOpNotes },
    ];

    for (const field of fieldsToValidate) {
      if (field.value) {
        const validation = validateCommunicationPolicies(field.value);
        if (!validation.valid) {
          Alert.alert(
            'Policy Violation',
            `Policy violation in "${field.name}":\n\n${validation.reason}\n\nPlease remove any forbidden contact info, links, or pricing discussion.`
          );
          return;
        }
      }
    }
    setIsSubmitting(true);
    submitMutation.mutate(undefined);
  };

  if (isLoading && !data) {
    return (
      <ErrorBoundary>
        <ScrollView style={styles.container}>
          <View style={styles.header}>
            <Skeleton width={24} height={24} />
            <Skeleton width={150} height={18} />
            <Skeleton width={24} height={24} />
          </View>
          <View style={styles.section}>
            <Skeleton width={200} height={20} style={styles.marginBottom} />
            <Skeleton width="100%" height={16} style={styles.marginBottom} />
            <Skeleton width="80%" height={16} style={styles.marginBottom} />
            <Skeleton width="90%" height={16} />
          </View>
          <View style={styles.section}>
            <Skeleton width={200} height={20} style={styles.marginBottom} />
            <Skeleton width="100%" height={16} style={styles.marginBottom} />
            <Skeleton width="70%" height={16} />
          </View>
          <View style={styles.section}>
            <Skeleton width={200} height={20} style={styles.marginBottom} />
            <Skeleton width="100%" height={150} borderRadius={12} />
          </View>
        </ScrollView>
      </ErrorBoundary>
    );
  }

  if (error || !data) {
    return (
      <View style={styles.center}>
        <Ionicons name="alert-circle" size={48} color="#FF3B30" />
        <Text style={styles.errorText}>Error loading case details</Text>
        <TouchableOpacity style={styles.retryButton} onPress={() => router.back()}>
          <Text style={styles.retryText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const caseData = (data as CaseDetailResponse).case;
  const hasExistingOpinion = caseData.hospitalMedicalInfo?.opinion || caseData.hospitalMedicalInfo?.plan;
  const isInTreatment = caseData.status === 'IN_PROGRESS' || caseData.status === 'COMPLETED';
  const isReadOnly = isInTreatment || caseData.status === 'CLOSED';

  const getDoctorFacingStatus = () => {
    if (caseData.status === 'CLOSED') {
      return { label: 'Closed', color: '#6B7280' };
    }
    if (caseData.hospitalAssignmentStatus === 'REVISION_REQUESTED') {
      return { label: 'Revision Requested', color: '#E65100' };
    }
    if (caseData.hospitalAssignmentStatus === 'SUBMITTED' || caseData.hospitalAssignmentStatus === 'APPROVED') {
      return { label: 'Opinion Submitted', color: '#34C759' };
    }
    if (caseData.hospitalAssignmentStatus === 'PENDING') {
      // If doctor has started typing or has existing draft data
      if (hasExistingOpinion || medicalOpinion.trim() || treatmentPlan.trim()) {
        return { label: 'Under Review', color: '#007AFF' };
      }
      return { label: 'Assigned', color: '#007AFF' };
    }
    return { label: caseData.hospitalAssignmentStatus, color: '#007AFF' };
  };

  const doctorStatus = getDoctorFacingStatus();

  return (
    <ErrorBoundary>
      <ScrollView
        style={styles.container}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#333" />
          </TouchableOpacity>
          <View style={styles.headerTitleContainer}>
            <Text style={styles.headerTitle}>Case Details</Text>
            {isOffline && (
              <View style={styles.offlineBadge}>
                <Ionicons name="cloud-offline" size={12} color="#FF9500" />
                <Text style={styles.offlineBadgeText}>Offline</Text>
              </View>
            )}
          </View>
          <View style={{ width: 24 }} />
        </View>

        {/* Case Info */}
        <View style={styles.section}>
          <TouchableOpacity
            style={styles.sectionHeaderToggle}
            onPress={() => setShowCaseInfo(!showCaseInfo)}
          >
            <Text style={styles.sectionTitle}>Case Information</Text>
            <Ionicons name={showCaseInfo ? "chevron-up" : "chevron-down"} size={20} color="#666" />
          </TouchableOpacity>

          {showCaseInfo && (
            <View style={styles.sectionContent}>
              <View style={styles.infoRow}>
                <Ionicons name="medical" size={20} color="#007AFF" />
                <Text style={styles.infoLabel}>Treatment:</Text>
                <Text style={styles.infoValue}>{caseData.treatmentType || 'N/A'}</Text>
              </View>
              <View style={styles.infoRow}>
                <Ionicons name="document-text" size={20} color="#666" />
                <Text style={styles.infoLabel}>Reference:</Text>
                <Text style={styles.infoValue}>{caseData.referenceNumber}</Text>
              </View>
              <View style={styles.infoRow}>
                <Ionicons name="time" size={20} color="#666" />
                <Text style={styles.infoLabel}>Status:</Text>
                <View style={[
                  styles.statusBadge,
                  { backgroundColor: doctorStatus.color }
                ]}>
                  <Text style={styles.statusText}>{doctorStatus.label.toUpperCase()}</Text>
                </View>
              </View>

              {/* Revision Banner */}
              {caseData.hospitalAssignmentStatus === 'REVISION_REQUESTED' && (
                <View style={styles.revisionBanner}>
                  <View style={styles.revisionBannerHeader}>
                    <Ionicons name="alert-circle" size={24} color="#E65100" />
                    <Text style={styles.revisionBannerTitle}>Revision Requested by Admin</Text>
                  </View>
                  <View style={styles.revisionBannerBody}>
                    <Text style={styles.revisionReasonLabel}>Instructions:</Text>
                    <Text style={styles.revisionReasonText}>
                      {caseData.moderationNotes || 'Please review and clarify your medical opinion as requested.'}
                    </Text>
                  </View>
                </View>
              )}

              <View style={styles.infoRow}>
                <Ionicons name="briefcase" size={20} color="#666" />
                <Text style={styles.infoLabel}>Assignment:</Text>
                <Text style={styles.infoValue}>{caseData.assignment.role}</Text>
              </View>
            </View>
          )}
        </View>

        {/* Patient Info (Collapsible & Anonymized) */}
        <View style={styles.section}>
          <TouchableOpacity
            style={styles.sectionHeaderToggle}
            onPress={() => setShowPatientInfo(!showPatientInfo)}
          >
            <Text style={styles.sectionTitle}>Patient Information</Text>
            <Ionicons name={showPatientInfo ? "chevron-up" : "chevron-down"} size={20} color="#666" />
          </TouchableOpacity>

          {showPatientInfo && (
            <View style={styles.sectionContent}>
              <View style={styles.infoRow}>
                <Ionicons name="person" size={20} color="#666" />
                <Text style={styles.infoLabel}>ID:</Text>
                <Text style={styles.infoValue}>
                  {getAnonymizedPatientId(caseData.id, caseData.patient.anonymizedId)}
                </Text>
              </View>

              {/* Age & Gender */}
              <View style={styles.demographicsRow}>
                {caseData.patient.age && (
                  <View style={styles.demographicItem}>
                    <Ionicons name="calendar-outline" size={18} color="#666" />
                    <Text style={styles.demographicLabel}>Age:</Text>
                    <Text style={styles.demographicValue}>{caseData.patient.age} years</Text>
                  </View>
                )}
                {caseData.patient.gender && (
                  <View style={styles.demographicItem}>
                    <Ionicons name="person-outline" size={18} color="#666" />
                    <Text style={styles.demographicLabel}>Gender:</Text>
                    <Text style={styles.demographicValue}>{caseData.patient.gender}</Text>
                  </View>
                )}
              </View>

              {caseData.patient.country && (
                <View style={styles.infoRow}>
                  <Ionicons name="globe" size={20} color="#666" />
                  <Text style={styles.infoLabel}>Country:</Text>
                  <Text style={styles.infoValue}>{caseData.patient.country}</Text>
                </View>
              )}
              <View style={styles.infoNote}>
                <Ionicons name="shield-checkmark" size={16} color="#34C759" />
                <Text style={styles.noteText}>
                  Anonymized & Secure access.
                </Text>
              </View>
            </View>
          )}
        </View>

        {/* Treatment Progress Section (Visible when in progress or completed) */}
        {isInTreatment && caseData.carePlan?.treatmentTimeline && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Treatment Progress</Text>
              <View style={[styles.statusBadge, { backgroundColor: '#34C759' }]}>
                <Text style={styles.statusText}>ADMITTED</Text>
              </View>
            </View>

            <View style={styles.timelineContainer}>
              {(caseData.carePlan.treatmentTimeline || []).map((step: any, index: number) => {
                const isCompleted = step.status === 'COMPLETED';
                const isCurrent = step.status === 'IN_PROGRESS';
                const isLast = index === (caseData.carePlan.treatmentTimeline.length - 1);

                return (
                  <View key={step.id} style={styles.milestoneItem}>
                    <View style={styles.milestoneIndicator}>
                      <View style={[
                        styles.milestoneDot,
                        isCompleted && styles.dotCompleted,
                        isCurrent && styles.dotCurrent
                      ]}>
                        {isCompleted && <Ionicons name="checkmark" size={12} color="#fff" />}
                      </View>
                      {!isLast && <View style={[styles.milestoneLine, isCompleted && styles.lineCompleted]} />}
                    </View>
                    <View style={styles.milestoneInfo}>
                      <Text style={[styles.milestoneTitle, isCurrent && styles.textCurrent]}>
                        {step.title}
                      </Text>
                      <Text style={styles.milestoneDesc}>{step.description}</Text>
                    </View>
                  </View>
                );
              })}
            </View>
          </View>
        )}

        {/* Chief Complaint */}
        {caseData.chiefComplaint && (
          <View style={styles.section}>
            <View style={styles.sectionHeaderWithIcon}>
              <Ionicons name="medical" size={22} color="#FF3B30" />
              <Text style={styles.sectionTitle}>Chief Complaint</Text>
            </View>
            <View style={styles.medicalInfoBox}>
              <Text style={styles.medicalInfoText}>{caseData.chiefComplaint}</Text>
            </View>
          </View>
        )}

        {/* Medical History */}
        {caseData.medicalHistory && (
          <View style={styles.section}>
            <View style={styles.sectionHeaderWithIcon}>
              <Ionicons name="clipboard" size={22} color="#007AFF" />
              <Text style={styles.sectionTitle}>Medical History</Text>
            </View>
            <View style={styles.medicalInfoBox}>
              <Text style={styles.medicalInfoText}>{caseData.medicalHistory}</Text>
            </View>
          </View>
        )}

        {/* Requested Procedure */}
        {caseData.requestedProcedure && (
          <View style={styles.section}>
            <View style={styles.sectionHeaderWithIcon}>
              <Ionicons name="fitness" size={22} color="#34C759" />
              <Text style={styles.sectionTitle}>Requested Procedure</Text>
            </View>
            <View style={styles.medicalInfoBox}>
              <Text style={styles.medicalInfoText}>{caseData.requestedProcedure}</Text>
            </View>
          </View>
        )}

        {/* Documents Section */}
        {caseData.documents && caseData.documents.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Medical Documents</Text>
            <Text style={styles.sectionDescription}>
              Secure read-only document viewer. Local downloads are disabled for HIPAA compliance.
            </Text>
            {caseData.documents.map((doc: any, index: number) => (
              <TouchableOpacity
                key={doc.id || index}
                style={styles.documentCard}
                onPress={() => {
                  setSelectedDocument({
                    id: doc.id || `doc-${index}`,
                    name: doc.name || doc.fileName || 'Document',
                    url: doc.url || doc.fileUrl || '',
                    type: doc.type || doc.mimeType || 'application/pdf',
                    size: doc.size,
                  });
                  setDocumentViewerVisible(true);
                }}
              >
                <View style={styles.documentIcon}>
                  {doc.type?.startsWith('image/') || doc.url?.match(/\.(jpg|jpeg|png|gif|webp)$/i) ? (
                    <Ionicons name="image-outline" size={24} color="#007AFF" />
                  ) : (
                    <Ionicons name="document-text-outline" size={24} color="#007AFF" />
                  )}
                </View>
                <View style={styles.documentInfo}>
                  <Text style={styles.documentName} numberOfLines={1}>
                    {doc.name || doc.fileName || 'Document'}
                  </Text>
                  {doc.size && (
                    <Text style={styles.documentSize}>
                      {(doc.size / 1024 / 1024).toFixed(2)} MB • Secure Link
                    </Text>
                  )}
                </View>
                <Ionicons name="eye-outline" size={20} color="#007AFF" />
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Existing Opinion */}
        {hasExistingOpinion && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Previous Submission</Text>
            {caseData.hospitalMedicalInfo.opinion && (
              <View style={styles.opinionBox}>
                <Text style={styles.opinionLabel}>Medical Opinion:</Text>
                <Text style={styles.opinionText}>{caseData.hospitalMedicalInfo.opinion}</Text>
              </View>
            )}
            {caseData.hospitalMedicalInfo.plan && (
              <View style={styles.opinionBox}>
                <Text style={styles.opinionLabel}>Treatment Plan:</Text>
                <Text style={styles.opinionText}>{caseData.hospitalMedicalInfo.plan}</Text>
              </View>
            )}
          </View>
        )}

        {/* Medical Opinion Form / Read-Only Banner */}
        {isReadOnly ? (
          <View style={styles.readOnlyBanner}>
            <Ionicons name="lock-closed" size={20} color="#666" />
            <View style={styles.readOnlyTextContainer}>
              <Text style={styles.readOnlyTitle}>Case is Read-Only</Text>
              <Text style={styles.readOnlyMessage}>
                {isInTreatment
                  ? "This case is currently in the active treatment phase. Opinions can no longer be modified."
                  : "This case has been closed and is now read-only."}
              </Text>
            </View>
          </View>
        ) : (
          <View style={styles.section}>
            <TouchableOpacity
              style={styles.opinionFormToggle}
              onPress={() => setShowOpinionForm(!showOpinionForm)}
            >
              <Text style={styles.opinionFormToggleText}>
                {hasExistingOpinion ? 'Update Medical Opinion' : 'Submit Medical Opinion'}
              </Text>
              <Ionicons name={showOpinionForm ? "chevron-up" : "chevron-down"} size={20} color="#fff" />
            </TouchableOpacity>

            {showOpinionForm && (
              <View style={styles.sectionContent}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>
                    Assessment Details
                  </Text>
                  <TouchableOpacity
                    style={styles.templateButton}
                    onPress={async () => {
                      try {
                        const response = await templatesService.getAll();
                        setTemplates(response.templates);
                        setShowTemplateSelector(true);
                      } catch (error) {
                        console.error('Error loading templates:', error);
                      }
                    }}
                  >
                    <Ionicons name="document-text" size={18} color="#007AFF" />
                    <Text style={styles.templateButtonText}>Templates</Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.formDescriptionRow}>
                  <Text style={styles.formDescription}>
                    Provide your medical opinion and treatment plan for this case.
                  </Text>
                  {caseData.hospitalAssignmentStatus === 'REVISION_REQUESTED' && (
                    <View style={styles.revisionIndicator}>
                      <Ionicons name="sync" size={14} color="#E65100" />
                      <Text style={styles.revisionIndicatorText}>Revision Mode</Text>
                    </View>
                  )}
                </View>

                <CommunicationSafetyDisclaimer />

                {caseData.hospitalAssignmentStatus === 'REVISION_REQUESTED' && (
                  <View style={styles.formGroup}>
                    <View style={styles.labelRow}>
                      <Text style={styles.label}>Clarification Note *</Text>
                      <View style={[styles.statusBadge, { backgroundColor: '#FFF3E0', borderWidth: 1, borderColor: '#FFE0B2' }]}>
                        <Text style={[styles.statusText, { color: '#E65100', fontSize: 10 }]}>REQUIRED</Text>
                      </View>
                    </View>
                    <TextInput
                      style={[styles.textInput, { minHeight: 80, textAlignVertical: 'top' }]}
                      value={clarificationNote}
                      onChangeText={setClarificationNote}
                      placeholder="Briefly explain what you have clarified or updated in this revised opinion..."
                      multiline
                    />
                  </View>
                )}

                <View style={styles.formGroup}>
                  <Text style={styles.label}>Medical Opinion *</Text>
                  <RichTextEditor
                    value={medicalOpinion}
                    onChange={setMedicalOpinion}
                    placeholder="Enter your medical opinion, diagnosis, and recommendations..."
                    minHeight={150}
                    maxLength={5000}
                    autoSaveKey={`case-${caseId}-opinion`}
                    onSaveDraft={(content) => {
                      console.log('Draft saved for medical opinion');
                    }}
                  />
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.label}>Treatment Plan</Text>
                  <RichTextEditor
                    value={treatmentPlan}
                    onChange={setTreatmentPlan}
                    placeholder="Enter recommended treatment plan, procedures, and timeline..."
                    minHeight={150}
                    maxLength={5000}
                    autoSaveKey={`case-${caseId}-plan`}
                    onSaveDraft={(content) => {
                      console.log('Draft saved for treatment plan');
                    }}
                  />
                </View>

                {/* Collapsible Structured Fields */}
                <TouchableOpacity
                  style={styles.structuredHeader}
                  onPress={() => setShowStructuredFields(!showStructuredFields)}
                >
                  <View style={styles.structuredHeaderTitle}>
                    <Ionicons name="list" size={20} color="#007AFF" />
                    <Text style={styles.structuredHeaderText}>Structured Opinion Details (Optional)</Text>
                  </View>
                  <Ionicons
                    name={showStructuredFields ? 'chevron-up' : 'chevron-down'}
                    size={20}
                    color="#666"
                  />
                </TouchableOpacity>

                {showStructuredFields && (
                  <View style={styles.structuredContainer}>
                    <View style={styles.formGroup}>
                      <Text style={styles.subLabel}>Alternative Treatment Options</Text>
                      <TextInput
                        style={styles.textInput}
                        value={alternativeTreatments}
                        onChangeText={setAlternativeTreatments}
                        placeholder="e.g., Physical therapy, alternative medications..."
                        multiline
                      />
                    </View>

                    <View style={styles.row}>
                      <View style={[styles.formGroup, { flex: 1, marginRight: 8 }]}>
                        <Text style={styles.subLabel}>Est. Hospital Stay</Text>
                        <View style={styles.unitInputContainer}>
                          <TextInput
                            style={[styles.textInput, { flex: 1 }]}
                            value={hospitalStayValue}
                            onChangeText={setHospitalStayValue}
                            placeholder="e.g., 5"
                            keyboardType="numeric"
                          />
                          <View style={styles.unitPicker}>
                            {['days', 'weeks'].map((unit) => (
                              <TouchableOpacity
                                key={unit}
                                style={[
                                  styles.unitButton,
                                  hospitalStayUnit === unit && styles.unitButtonActive,
                                ]}
                                onPress={() => setHospitalStayUnit(unit)}
                              >
                                <Text
                                  style={[
                                    styles.unitButtonText,
                                    hospitalStayUnit === unit && styles.unitButtonTextActive,
                                  ]}
                                >
                                  {unit}
                                </Text>
                              </TouchableOpacity>
                            ))}
                          </View>
                        </View>
                      </View>

                      <View style={[styles.formGroup, { flex: 1, marginLeft: 8 }]}>
                        <Text style={styles.subLabel}>Recovery Timeline</Text>
                        <View style={styles.unitInputContainer}>
                          <TextInput
                            style={[styles.textInput, { flex: 1 }]}
                            value={recoveryValue}
                            onChangeText={setRecoveryValue}
                            placeholder="e.g., 6"
                            keyboardType="numeric"
                          />
                          <View style={styles.unitPicker}>
                            {['weeks', 'months'].map((unit) => (
                              <TouchableOpacity
                                key={unit}
                                style={[
                                  styles.unitButton,
                                  recoveryUnit === unit && styles.unitButtonActive,
                                ]}
                                onPress={() => setRecoveryUnit(unit)}
                              >
                                <Text
                                  style={[
                                    styles.unitButtonText,
                                    recoveryUnit === unit && styles.unitButtonTextActive,
                                  ]}
                                >
                                  {unit}
                                </Text>
                              </TouchableOpacity>
                            ))}
                          </View>
                        </View>
                      </View>
                    </View>

                    <View style={styles.formGroup}>
                      <Text style={styles.subLabel}>Risks & Potential Complications</Text>
                      <TextInput
                        style={styles.textInput}
                        value={risksComplications}
                        onChangeText={setRisksComplications}
                        placeholder="Detail any specific risks associated with the procedure..."
                        multiline
                      />
                    </View>

                    <View style={styles.formGroup}>
                      <Text style={styles.subLabel}>Pre-Op Requirements</Text>
                      <TextInput
                        style={styles.textInput}
                        value={preOpRequirements}
                        onChangeText={setPreOpRequirements}
                        placeholder="e.g., Blood tests, fasting instructions, imaging..."
                        multiline
                      />
                    </View>

                    <View style={styles.formGroup}>
                      <Text style={styles.subLabel}>Internal Remarks to Care Team</Text>
                      <TextInput
                        style={styles.textInput}
                        value={remarksToCareTeam}
                        onChangeText={setRemarksToCareTeam}
                        placeholder="Information for care coordinators (patient won't see this)..."
                        multiline
                      />
                    </View>
                  </View>
                )}

                {/* Supporting Documents Upload */}
                <View style={styles.formGroup}>
                  <View style={styles.labelRow}>
                    <Text style={styles.label}>Supporting Documents</Text>
                    <TouchableOpacity style={styles.addButton} onPress={handlePickDocument}>
                      <Ionicons name="add-circle" size={20} color="#007AFF" />
                      <Text style={styles.addButtonText}>Add Files</Text>
                    </TouchableOpacity>
                  </View>

                  {supportingDocs.length > 0 && (
                    <View style={styles.selectedFilesContainer}>
                      {supportingDocs.map((doc, index) => (
                        <View key={index} style={styles.fileChip}>
                          <Ionicons name="document-attach" size={16} color="#666" />
                          <Text style={styles.fileName} numberOfLines={1}>{doc.name}</Text>
                          <TouchableOpacity onPress={() => removeDocument(index)}>
                            <Ionicons name="close-circle" size={18} color="#FF3B30" />
                          </TouchableOpacity>
                        </View>
                      ))}
                    </View>
                  )}
                </View>

                {/* Disclaimer Display */}
                <View style={styles.disclaimerBox}>
                  <Ionicons name="information-circle" size={18} color="#666" />
                  <Text style={styles.disclaimerText}>
                    <Text style={{ fontWeight: 'bold' }}>Note:</Text> A mandatory medical disclaimer will be auto-appended to your opinion upon submission.
                  </Text>
                </View>

                {/* Submit Buttons */}
                <View style={styles.submitContainer}>
                  <TouchableOpacity
                    style={[styles.submitButton, (isSubmitting || !online && !isOffline) && styles.disabledButton]}
                    onPress={handleSubmit}
                    disabled={isSubmitting || !online && !isOffline}
                  >
                    {isSubmitting ? (
                      <ActivityIndicator color="#fff" size="small" />
                    ) : (
                      <>
                        <Ionicons name="send" size={20} color="#fff" />
                        <Text style={styles.submitButtonText}>
                          {online ? 'Submit Opinion' : 'Queue Opinion'}
                        </Text>
                      </>
                    )}
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </View>
        )}

        {/* Post-Treatment & Follow-Up Section (Editable during treatment) */}
        {isInTreatment && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Post-Treatment & Follow-Up</Text>
              <Ionicons name="medical" size={20} color="#34C759" />
            </View>
            <Text style={styles.sectionDescription}>
              Provide procedure summaries and follow-up advice for the patient.
            </Text>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Post-Op Summary / Procedure Notes</Text>
              <TextInput
                style={[styles.textInput, { minHeight: 100, textAlignVertical: 'top' }]}
                value={postOpNotes}
                onChangeText={setPostOpNotes}
                placeholder="Summarize the procedure results, surgery outcome, and immediate post-op status..."
                multiline
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Follow-Up Recommendations</Text>
              <TextInput
                style={[styles.textInput, { minHeight: 100, textAlignVertical: 'top' }]}
                value={followUpRecommendations}
                onChangeText={setFollowUpRecommendations}
                placeholder="Patient recovery advice, activity restrictions, and secondary care needs..."
                multiline
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Suggested Online Follow-Up Timeline</Text>
              <TextInput
                style={styles.textInput}
                value={followUpTimeline}
                onChangeText={setFollowUpTimeline}
                placeholder="e.g., Online consult in 14 days, then 1 month..."
              />
            </View>

            {/* Supporting Documents for Post-Op */}
            <View style={styles.formGroup}>
              <View style={styles.labelRow}>
                <Text style={styles.label}>Post-Op Documents</Text>
                <TouchableOpacity style={styles.addButton} onPress={handlePickDocument}>
                  <Ionicons name="add-circle" size={20} color="#007AFF" />
                  <Text style={styles.addButtonText}>Add Files</Text>
                </TouchableOpacity>
              </View>
              {supportingDocs.length > 0 && (
                <View style={styles.selectedFilesContainer}>
                  {supportingDocs.map((doc, index) => (
                    <View key={index} style={styles.fileChip}>
                      <Ionicons name="document-attach" size={16} color="#666" />
                      <Text style={styles.fileName} numberOfLines={1}>{doc.name}</Text>
                      <TouchableOpacity onPress={() => removeDocument(index)}>
                        <Ionicons name="close-circle" size={18} color="#FF3B30" />
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              )}
            </View>

            <TouchableOpacity
              style={[
                styles.submitButton,
                isSubmitting && styles.submitButtonDisabled
              ]}
              onPress={handleSubmit}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <Ionicons name="save" size={20} color="#fff" />
                  <Text style={styles.submitButtonText}>Update Follow-Up Details</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        )}

        {/* Case Timeline */}
        {caseData.unifiedTimeline && caseData.unifiedTimeline.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Case Audit Trail</Text>
            <View style={{ marginTop: 15 }}>
              {caseData.unifiedTimeline.slice(0, 5).map((item: any, index: number) => (
                <View key={index} style={styles.timelineItem}>
                  <View style={styles.timelineIcon}>
                    <Ionicons
                      name={item.type === 'MESSAGE' ? 'mail' : item.type === 'FILE' ? 'document' : 'time-outline'}
                      size={16}
                      color="#007AFF"
                    />
                  </View>
                  <View style={styles.timelineContent}>
                    <Text style={styles.timelineTitle}>{item.title || item.type}</Text>
                    <Text style={styles.timelineContext}>{item.context}</Text>
                    <Text style={styles.timelineDate}>
                      {new Date(item.date || item.createdAt).toLocaleDateString()}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Document Viewer Modal */}
      <DocumentViewer
        visible={documentViewerVisible}
        document={selectedDocument}
        onClose={() => {
          setDocumentViewerVisible(false);
          setSelectedDocument(null);
        }}
      />

      {/* Template Selector Modal */}
      <Modal
        visible={showTemplateSelector}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowTemplateSelector(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Template</Text>
              <TouchableOpacity onPress={() => setShowTemplateSelector(false)}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>
            <FlatList
              data={templates}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[styles.templateItem, applyingTemplate && styles.templateItemDisabled]}
                  onPress={async () => {
                    if (applyingTemplate) return;
                    if (applyingTemplate) return;
                    
                    try {
                      setApplyingTemplate(true);
                      // Apply template with variable substitution
                      const applied = await templatesService.apply(item.id, {
                        patientName: data?.case?.patient?.name || 'Patient',
                        caseId: caseId || '',
                        // Add more variables as needed
                      });
                      
                      // Populate form fields with template data
                      if (applied.appliedTemplate.clinicalAssessment) {
                        setMedicalOpinion(applied.appliedTemplate.clinicalAssessment);
                      }
                      if (applied.appliedTemplate.diagnosis) {
                        // If there's a diagnosis field, set it
                        setMedicalOpinion(prev => prev + (prev ? '\n\n' : '') + `Diagnosis: ${applied.appliedTemplate.diagnosis}`);
                      }
                      if (applied.appliedTemplate.treatmentPlan) {
                        setTreatmentPlan(applied.appliedTemplate.treatmentPlan);
                      }
                      if (applied.appliedTemplate.alternatives) {
                        setAlternativeTreatments(applied.appliedTemplate.alternatives);
                      }
                      if (applied.appliedTemplate.risksAndBenefits) {
                        setRisksComplications(applied.appliedTemplate.risksAndBenefits);
                      }
                      
                      setShowTemplateSelector(false);
                    } catch (error: any) {
                      Alert.alert('Error', `Failed to apply template: ${error.message || 'Unknown error'}`);
                    } finally {
                      setApplyingTemplate(false);
                    }
                  }}
                  disabled={applyingTemplate}
                >
                  <View style={styles.templateItemContent}>
                    <Text style={styles.templateItemName}>{item.name}</Text>
                    <Text style={styles.templateItemDescription}>{item.description || item.category}</Text>
                    <View style={styles.templateItemMeta}>
                      <Text style={styles.templateItemCategory}>{item.category}</Text>
                      {item.usageCount !== undefined && (
                        <Text style={styles.templateItemUsage}>{item.usageCount} uses</Text>
                      )}
                    </View>
                  </View>
                  {applyingTemplate ? (
                    <ActivityIndicator size="small" color="#007AFF" />
                  ) : (
                    <Ionicons name="chevron-forward" size={20} color="#ccc" />
                  )}
                </TouchableOpacity>
              )}
              ListEmptyComponent={
                <View style={styles.emptyTemplates}>
                  <Ionicons name="document-text-outline" size={48} color="#ccc" />
                  <Text style={styles.emptyTemplatesText}>No templates found</Text>
                </View>
              }
            />
          </View>
        </View>
      </Modal>
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
  errorText: {
    fontSize: 16,
    color: '#FF3B30',
    marginTop: 12,
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 16,
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: '#007AFF',
    borderRadius: 8,
  },
  retryText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  headerTitleContainer: {
    flex: 1,
    alignItems: 'center',
    gap: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  offlineBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF3E0',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  offlineBadgeText: {
    fontSize: 10,
    color: '#FF9500',
    fontWeight: '600',
  },
  section: {
    backgroundColor: '#fff',
    marginTop: 12,
    padding: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionHeaderToggle: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  sectionContent: {
    marginTop: 8,
  },
  opinionFormToggle: {
    backgroundColor: '#007AFF',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  opinionFormToggleText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  templateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#E3F2FD',
    borderRadius: 8,
    gap: 6,
  },
  templateButtonText: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '500',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 12,
  },
  infoLabel: {
    fontSize: 14,
    color: '#666',
    minWidth: 100,
  },
  infoValue: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    color: '#fff',
    fontWeight: '600',
  },
  infoNote: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF3E0',
    padding: 12,
    borderRadius: 8,
    gap: 8,
    marginTop: 8,
  },
  noteText: {
    flex: 1,
    fontSize: 12,
    color: '#E65100',
  },
  demographicsRow: {
    flexDirection: 'row',
    gap: 16,
    marginVertical: 8,
  },
  demographicItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F7FA',
    padding: 12,
    borderRadius: 8,
    gap: 6,
  },
  demographicLabel: {
    fontSize: 13,
    color: '#666',
    fontWeight: '500',
  },
  demographicValue: {
    fontSize: 13,
    color: '#333',
    fontWeight: '600',
  },
  sectionHeaderWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  medicalInfoBox: {
    backgroundColor: '#F9FAFB',
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#007AFF',
  },
  medicalInfoText: {
    fontSize: 15,
    color: '#333',
    lineHeight: 22,
  },
  opinionBox: {
    backgroundColor: '#f9f9f9',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  opinionLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  opinionText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  formDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 20,
  },
  formGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  submitContainer: {
    marginTop: 10,
    gap: 12,
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#007AFF',
    padding: 16,
    borderRadius: 12,
    gap: 8,
    marginTop: 8,
  },
  submitButtonDisabled: {
    backgroundColor: '#ccc',
    opacity: 0.6,
  },
  disabledButton: {
    backgroundColor: '#E5E7EB',
    opacity: 0.5,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  readOnlyBanner: {
    flexDirection: 'row',
    backgroundColor: '#F3F4F6',
    padding: 16,
    borderRadius: 12,
    marginHorizontal: 20,
    marginTop: 12,
    gap: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  readOnlyTextContainer: {
    flex: 1,
  },
  readOnlyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#374151',
    marginBottom: 2,
  },
  readOnlyMessage: {
    fontSize: 13,
    color: '#6B7280',
    lineHeight: 18,
  },
  revisionBadge: {
    backgroundColor: '#FFF3E0',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  revisionBadgeText: {
    color: '#E65100',
    fontSize: 10,
    fontWeight: 'bold',
  },
  revisionIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FFF3E0',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  revisionIndicatorText: {
    fontSize: 11,
    color: '#E65100',
    fontWeight: '600',
  },
  formDescriptionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
    gap: 10,
  },
  timelineItem: {
    flexDirection: 'row',
    marginBottom: 16,
    gap: 12,
  },
  timelineIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#E3F2FD',
    justifyContent: 'center',
    alignItems: 'center',
  },
  timelineContent: {
    flex: 1,
  },
  timelineTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  timelineDate: {
    fontSize: 12,
    color: '#999',
  },
  timelineContext: {
    fontSize: 13,
    color: '#6B7280',
    marginBottom: 4,
    lineHeight: 18,
  },
  sectionDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
  },
  documentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f8f8',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#eee',
    gap: 12,
  },
  documentIcon: {
    width: 48,
    height: 48,
    borderRadius: 8,
    backgroundColor: '#E3F2FD',
    justifyContent: 'center',
    alignItems: 'center',
  },
  documentInfo: {
    flex: 1,
  },
  documentName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  documentSize: {
    fontSize: 12,
    color: '#666',
  },
  safetyBox: {
    backgroundColor: '#ECFDF5',
    borderRadius: 8,
    padding: 12,
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  safetyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  safetyTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#065F46',
  },
  safetyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  safetyItem: {
    fontSize: 12,
    color: '#047857',
    flex: 1,
  },
  safetyFootnote: {
    fontSize: 11,
    color: '#059669',
    fontStyle: 'italic',
    marginTop: 4,
    borderTopWidth: 0.5,
    borderTopColor: '#A7F3D0',
    paddingTop: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '80%',
    paddingBottom: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  templateItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  templateItemContent: {
    flex: 1,
  },
  templateItemName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  templateItemDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  templateItemMeta: {
    flexDirection: 'row',
    gap: 12,
  },
  templateItemCategory: {
    fontSize: 12,
    color: '#007AFF',
    backgroundColor: '#E3F2FD',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  templateItemUsage: {
    fontSize: 12,
    color: '#999',
  },
  emptyTemplates: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  emptyTemplatesText: {
    fontSize: 16,
    color: '#999',
    marginTop: 12,
  },
  marginBottom: {
    marginBottom: 8,
  },
  structuredHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F0F7FF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#D1E9FF',
  },
  structuredHeaderTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  structuredHeaderText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#007AFF',
  },
  structuredContainer: {
    backgroundColor: '#FBFCFE',
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#E1E8F0',
  },
  subLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#444',
    marginBottom: 6,
  },
  textInput: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    padding: 12,
    fontSize: 15,
    color: '#333',
    minHeight: 44,
  },
  row: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  unitInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  unitPicker: {
    flexDirection: 'row',
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    padding: 2,
  },
  unitButton: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
  },
  unitButtonActive: {
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 1,
    elevation: 2,
  },
  unitButtonText: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '500',
  },
  unitButtonTextActive: {
    color: '#007AFF',
    fontWeight: '600',
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#E3F2FD',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  addButtonText: {
    fontSize: 13,
    color: '#007AFF',
    fontWeight: '600',
  },
  selectedFilesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  fileChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    maxWidth: '100%',
  },
  fileName: {
    fontSize: 13,
    color: '#4B5563',
    maxWidth: 150,
  },
  disclaimerBox: {
    flexDirection: 'row',
    backgroundColor: '#F9FAFB',
    padding: 12,
    borderRadius: 8,
    gap: 8,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  disclaimerText: {
    flex: 1,
    fontSize: 13,
    color: '#6B7280',
    lineHeight: 18,
  },
  revisionBanner: {
    backgroundColor: '#FFF3E0',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#FFE0B2',
  },
  revisionBannerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  revisionBannerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#E65100',
    marginLeft: 8,
  },
  revisionBannerBody: {
    marginLeft: 32,
  },
  revisionReasonLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
    marginBottom: 4,
  },
  revisionReasonText: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
  },
  timelineContainer: {
    marginTop: 10,
  },
  milestoneItem: {
    flexDirection: 'row',
    marginBottom: 0,
    minHeight: 70,
  },
  milestoneIndicator: {
    width: 30,
    alignItems: 'center',
  },
  milestoneDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#E5E7EB',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2,
  },
  dotCompleted: {
    backgroundColor: '#34C759',
  },
  dotCurrent: {
    backgroundColor: '#007AFF',
    borderWidth: 3,
    borderColor: '#E0EFFF',
  },
  milestoneLine: {
    width: 2,
    flex: 1,
    backgroundColor: '#E5E7EB',
    marginVertical: -2,
  },
  lineCompleted: {
    backgroundColor: '#34C759',
  },
  milestoneInfo: {
    flex: 1,
    paddingLeft: 12,
    paddingBottom: 20,
  },
  milestoneTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 4,
  },
  textCurrent: {
    color: '#007AFF',
  },
  milestoneDesc: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 4,
    lineHeight: 18,
  },
  milestoneDate: {
    fontSize: 12,
    fontWeight: '500',
    color: '#9CA3AF',
  },
});
