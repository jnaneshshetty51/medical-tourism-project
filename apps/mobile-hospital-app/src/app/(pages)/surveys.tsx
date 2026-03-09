/**
 * Hospital App - Surveys Screen
 * Enhanced with create survey, templates, analytics, and response tracking
 */

import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Modal,
  ScrollView,
  TextInput,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { surveysService } from '../../services/api/surveys';
import { casesService } from '../../services/api/cases';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { colors, spacing, typography, shadows } from '../../theme';

export default function SurveysScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [refreshing, setRefreshing] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showTemplatesModal, setShowTemplatesModal] = useState(false);
  const [showAnalyticsModal, setShowAnalyticsModal] = useState(false);
  const [showTrackingModal, setShowTrackingModal] = useState(false);
  const [selectedSurveyId, setSelectedSurveyId] = useState<string | null>(null);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('');
  const [selectedCaseId, setSelectedCaseId] = useState<string>('');
  const [sendNow, setSendNow] = useState(false);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['hospital-surveys', statusFilter],
    queryFn: () =>
      surveysService.getAll({ status: statusFilter !== 'all' ? statusFilter : undefined }),
  });

  const { data: templatesData } = useQuery({
    queryKey: ['survey-templates'],
    queryFn: () => surveysService.getTemplates(),
    enabled: showCreateModal || showTemplatesModal,
  });

  const { data: analyticsData } = useQuery({
    queryKey: ['survey-analytics'],
    queryFn: () => surveysService.getAnalytics(),
    enabled: showAnalyticsModal,
  });

  const { data: trackingData } = useQuery({
    queryKey: ['survey-tracking', selectedSurveyId],
    queryFn: () => surveysService.getResponseTracking(selectedSurveyId!),
    enabled: !!selectedSurveyId && showTrackingModal,
  });

  const { data: casesData } = useQuery({
    queryKey: ['hospital-cases'],
    queryFn: () => casesService.getAll(),
    enabled: showCreateModal,
  });

  const createSurveyMutation = useMutation({
    mutationFn: (data: {
      templateId: string;
      caseId?: string;
      patientId: string;
      sendNow?: boolean;
    }) => surveysService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hospital-surveys'] });
      setShowCreateModal(false);
      setSelectedTemplateId('');
      setSelectedCaseId('');
      Alert.alert('Success', 'Survey created successfully');
    },
    onError: (error: any) => {
      Alert.alert('Error', error.message || 'Failed to create survey');
    },
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const handleCreateSurvey = () => {
    if (!selectedTemplateId) {
      Alert.alert('Error', 'Please select a template');
      return;
    }

    const selectedCase = casesData?.cases?.find((c: any) => c.id === selectedCaseId);
    if (!selectedCase?.patient?.id) {
      Alert.alert('Error', 'Please select a case with a patient');
      return;
    }

    createSurveyMutation.mutate({
      templateId: selectedTemplateId,
      caseId: selectedCaseId || undefined,
      patientId: selectedCase.patient.id,
      sendNow,
    });
  };

  const renderSurvey = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={styles.surveyCard}
      onPress={() => router.push(`/(tabs)/surveys/${item.id}`)}
      activeOpacity={0.7}
    >
      <View style={styles.surveyHeader}>
        <View style={styles.surveyInfo}>
          <Text style={styles.surveyType}>{item.surveyType}</Text>
          {item.case && (
            <Text style={styles.caseInfo}>
              {item.case.treatmentType} - {item.case.patient?.name}
            </Text>
          )}
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
          <Text style={styles.statusText}>{item.status}</Text>
        </View>
      </View>
      <View style={styles.surveyFooter}>
        <Text style={styles.date}>
          {new Date(item.createdAt).toLocaleDateString()}
        </Text>
        <View style={styles.responseInfo}>
          <Ionicons name="checkmark-circle" size={16} color={colors.status.success} />
          <Text style={styles.responseText}>
            {item.responses?.length || 0} response{item.responses?.length !== 1 ? 's' : ''}
          </Text>
        </View>
        <TouchableOpacity
          style={styles.trackingButton}
          onPress={(e) => {
            e.stopPropagation();
            setSelectedSurveyId(item.id);
            setShowTrackingModal(true);
          }}
        >
          <Ionicons name="analytics-outline" size={16} color={colors.primary.DEFAULT} />
        </TouchableOpacity>
      </View>
      <View style={styles.arrowContainer}>
        <Ionicons name="chevron-forward" size={20} color={colors.text.tertiary} />
      </View>
    </TouchableOpacity>
  );

  const statusFilters = [
    { label: 'All', value: 'all' },
    { label: 'Sent', value: 'SENT' },
    { label: 'Pending', value: 'PENDING' },
    { label: 'Completed', value: 'COMPLETED' },
  ];

  function getStatusColor(status: string): string {
    const statusColors: Record<string, string> = {
      SENT: colors.primary.DEFAULT,
      PENDING: colors.status.warning,
      COMPLETED: colors.status.success,
    };
    return statusColors[status] || colors.gray[400];
  }

  if (isLoading && !data) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary.DEFAULT} />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>Error loading surveys</Text>
        <TouchableOpacity onPress={() => refetch()} style={styles.retryButton}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header with Actions */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Surveys</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.headerButton}
            onPress={() => setShowAnalyticsModal(true)}
          >
            <Ionicons name="stats-chart" size={20} color={colors.primary.DEFAULT} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.headerButton}
            onPress={() => setShowTemplatesModal(true)}
          >
            <Ionicons name="document-text" size={20} color={colors.primary.DEFAULT} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.createButton}
            onPress={() => setShowCreateModal(true)}
          >
            <Ionicons name="add" size={20} color="#fff" />
            <Text style={styles.createButtonText}>Create</Text>
          </TouchableOpacity>
        </View>
      </View>

      {data?.summary && (
        <View style={styles.summary}>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Total</Text>
            <Text style={styles.summaryValue}>{data.summary.totalSent}</Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Sent</Text>
            <Text style={styles.summaryValue}>{data.summary.totalSent}</Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Responses</Text>
            <Text style={styles.summaryValue}>{data.summary.totalResponses}</Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Response Rate</Text>
            <Text style={styles.summaryValue}>{data.summary.responseRate}%</Text>
          </View>
        </View>
      )}

      <View style={styles.filters}>
        {statusFilters.map((filter) => (
          <TouchableOpacity
            key={filter.value}
            style={[styles.filterButton, statusFilter === filter.value && styles.filterButtonActive]}
            onPress={() => setStatusFilter(filter.value)}
          >
            <Text
              style={[styles.filterText, statusFilter === filter.value && styles.filterTextActive]}
            >
              {filter.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={data?.surveys || []}
        renderItem={renderSurvey}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="clipboard-outline" size={64} color={colors.gray[300]} />
            <Text style={styles.emptyText}>No surveys found</Text>
          </View>
        }
      />

      {/* Create Survey Modal */}
      <Modal
        visible={showCreateModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowCreateModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Create Survey</Text>
              <TouchableOpacity onPress={() => setShowCreateModal(false)}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalBody}>
              <Text style={styles.modalLabel}>Select Template *</Text>
              {templatesData?.templates && templatesData.templates.length > 0 ? (
                templatesData.templates.map((template) => (
                  <TouchableOpacity
                    key={template.id}
                    style={[
                      styles.templateOption,
                      selectedTemplateId === template.id && styles.templateOptionSelected,
                    ]}
                    onPress={() => setSelectedTemplateId(template.id)}
                  >
                    <View style={styles.templateInfo}>
                      <Text style={styles.templateName}>{template.name}</Text>
                      {template.description && (
                        <Text style={styles.templateDescription}>{template.description}</Text>
                      )}
                      <Text style={styles.templateMeta}>
                        {template.surveyType} • {template.questionCount} questions
                        {template.hasNPS && ' • NPS'}
                      </Text>
                    </View>
                    {selectedTemplateId === template.id && (
                      <Ionicons name="checkmark-circle" size={24} color={colors.primary.DEFAULT} />
                    )}
                  </TouchableOpacity>
                ))
              ) : (
                <Text style={styles.emptyText}>No templates available</Text>
              )}

              <Text style={styles.modalLabel}>Select Case (Optional)</Text>
              {casesData?.cases && casesData.cases.length > 0 ? (
                <ScrollView style={styles.casesList} nestedScrollEnabled>
                  {casesData.cases.map((caseItem: any) => (
                    <TouchableOpacity
                      key={caseItem.id}
                      style={[
                        styles.caseOption,
                        selectedCaseId === caseItem.id && styles.caseOptionSelected,
                      ]}
                      onPress={() => setSelectedCaseId(caseItem.id)}
                    >
                      <Text style={styles.caseOptionText}>{caseItem.caseReference}</Text>
                      <Text style={styles.caseOptionSubtext}>
                        {caseItem.treatmentType} - {caseItem.patient?.name}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              ) : (
                <Text style={styles.emptyText}>No cases available</Text>
              )}

              <TouchableOpacity
                style={styles.checkboxRow}
                onPress={() => setSendNow(!sendNow)}
              >
                <Ionicons
                  name={sendNow ? 'checkbox' : 'square-outline'}
                  size={24}
                  color={sendNow ? colors.primary.DEFAULT : colors.text.secondary}
                />
                <Text style={styles.checkboxLabel}>Send survey immediately</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.modalButton,
                  createSurveyMutation.isPending && styles.modalButtonDisabled,
                ]}
                onPress={handleCreateSurvey}
                disabled={createSurveyMutation.isPending}
              >
                {createSurveyMutation.isPending ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.modalButtonText}>Create Survey</Text>
                )}
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Templates Modal */}
      <Modal
        visible={showTemplatesModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowTemplatesModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Survey Templates</Text>
              <TouchableOpacity onPress={() => setShowTemplatesModal(false)}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalBody}>
              {templatesData?.templates && templatesData.templates.length > 0 ? (
                templatesData.templates.map((template) => (
                  <View key={template.id} style={styles.templateCard}>
                    <Text style={styles.templateCardName}>{template.name}</Text>
                    {template.description && (
                      <Text style={styles.templateCardDescription}>{template.description}</Text>
                    )}
                    <View style={styles.templateCardMeta}>
                      <View style={styles.templateCardBadge}>
                        <Text style={styles.templateCardBadgeText}>{template.surveyType}</Text>
                      </View>
                      <Text style={styles.templateCardMetaText}>
                        {template.questionCount} questions
                      </Text>
                      {template.hasNPS && (
                        <View style={styles.templateCardBadge}>
                          <Text style={styles.templateCardBadgeText}>NPS</Text>
                        </View>
                      )}
                    </View>
                  </View>
                ))
              ) : (
                <Text style={styles.emptyText}>No templates available</Text>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Analytics Modal */}
      <Modal
        visible={showAnalyticsModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowAnalyticsModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Survey Analytics</Text>
              <TouchableOpacity onPress={() => setShowAnalyticsModal(false)}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalBody}>
              {analyticsData ? (
                <>
                  <View style={styles.analyticsSection}>
                    <Text style={styles.analyticsSectionTitle}>Overview</Text>
                    <View style={styles.analyticsGrid}>
                      <View style={styles.analyticsCard}>
                        <Text style={styles.analyticsValue}>{analyticsData.totalSurveys}</Text>
                        <Text style={styles.analyticsLabel}>Total Surveys</Text>
                      </View>
                      <View style={styles.analyticsCard}>
                        <Text style={styles.analyticsValue}>{analyticsData.totalSent}</Text>
                        <Text style={styles.analyticsLabel}>Sent</Text>
                      </View>
                      <View style={styles.analyticsCard}>
                        <Text style={styles.analyticsValue}>{analyticsData.totalResponses}</Text>
                        <Text style={styles.analyticsLabel}>Responses</Text>
                      </View>
                      <View style={styles.analyticsCard}>
                        <Text style={styles.analyticsValue}>
                          {analyticsData.responseRate.toFixed(1)}%
                        </Text>
                        <Text style={styles.analyticsLabel}>Response Rate</Text>
                      </View>
                    </View>
                  </View>

                  {analyticsData.averageRating > 0 && (
                    <View style={styles.analyticsSection}>
                      <Text style={styles.analyticsSectionTitle}>Ratings</Text>
                      <View style={styles.analyticsCard}>
                        <Text style={styles.analyticsValue}>
                          {analyticsData.averageRating.toFixed(1)}/5.0
                        </Text>
                        <Text style={styles.analyticsLabel}>Average Rating</Text>
                      </View>
                      {analyticsData.averageNPS > 0 && (
                        <View style={styles.analyticsCard}>
                          <Text style={styles.analyticsValue}>
                            {analyticsData.averageNPS.toFixed(0)}
                          </Text>
                          <Text style={styles.analyticsLabel}>Average NPS</Text>
                        </View>
                      )}
                    </View>
                  )}

                  {analyticsData.byType && analyticsData.byType.length > 0 && (
                    <View style={styles.analyticsSection}>
                      <Text style={styles.analyticsSectionTitle}>By Type</Text>
                      {analyticsData.byType.map((item, index) => (
                        <View key={index} style={styles.analyticsRow}>
                          <Text style={styles.analyticsRowLabel}>{item.type}</Text>
                          <View style={styles.analyticsRowValue}>
                            <Text style={styles.analyticsRowText}>{item.count}</Text>
                            <Text style={styles.analyticsRowSubtext}>
                              {item.responseRate.toFixed(1)}% response rate
                            </Text>
                          </View>
                        </View>
                      ))}
                    </View>
                  )}
                </>
              ) : (
                <ActivityIndicator size="large" color={colors.primary.DEFAULT} />
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Response Tracking Modal */}
      <Modal
        visible={showTrackingModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => {
          setShowTrackingModal(false);
          setSelectedSurveyId(null);
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Response Tracking</Text>
              <TouchableOpacity
                onPress={() => {
                  setShowTrackingModal(false);
                  setSelectedSurveyId(null);
                }}
              >
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalBody}>
              {trackingData ? (
                <>
                  <View style={styles.trackingSummary}>
                    <View style={styles.trackingCard}>
                      <Text style={styles.trackingValue}>{trackingData.totalSent}</Text>
                      <Text style={styles.trackingLabel}>Total Sent</Text>
                    </View>
                    <View style={styles.trackingCard}>
                      <Text style={styles.trackingValue}>{trackingData.totalResponses}</Text>
                      <Text style={styles.trackingLabel}>Responses</Text>
                    </View>
                    <View style={styles.trackingCard}>
                      <Text style={styles.trackingValue}>
                        {trackingData.responseRate.toFixed(1)}%
                      </Text>
                      <Text style={styles.trackingLabel}>Response Rate</Text>
                    </View>
                  </View>

                  {trackingData.responses && trackingData.responses.length > 0 && (
                    <View style={styles.trackingSection}>
                      <Text style={styles.trackingSectionTitle}>Individual Responses</Text>
                      {trackingData.responses.map((response) => (
                        <View key={response.id} style={styles.responseTrackingCard}>
                          <View style={styles.responseTrackingHeader}>
                            <Text style={styles.responseTrackingName}>{response.patientName}</Text>
                            <View
                              style={[
                                styles.responseStatusBadge,
                                {
                                  backgroundColor:
                                    response.status === 'COMPLETED'
                                      ? colors.status.success
                                      : response.status === 'STARTED'
                                        ? colors.status.warning
                                        : colors.gray[300],
                                },
                              ]}
                            >
                              <Text style={styles.responseStatusText}>{response.status}</Text>
                            </View>
                          </View>
                          <Text style={styles.responseTrackingEmail}>{response.patientEmail}</Text>
                          {response.startedAt && (
                            <Text style={styles.responseTrackingTime}>
                              Started: {new Date(response.startedAt).toLocaleString()}
                            </Text>
                          )}
                          {response.completedAt && (
                            <Text style={styles.responseTrackingTime}>
                              Completed: {new Date(response.completedAt).toLocaleString()}
                            </Text>
                          )}
                          {response.completionTime && (
                            <Text style={styles.responseTrackingTime}>
                              Time: {Math.round(response.completionTime / 60)} minutes
                            </Text>
                          )}
                        </View>
                      ))}
                    </View>
                  )}
                </>
              ) : (
                <ActivityIndicator size="large" color={colors.primary.DEFAULT} />
              )}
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
  },
  summary: {
    flexDirection: 'row',
    padding: spacing.base,
    gap: spacing.sm,
    backgroundColor: colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  summaryCard: {
    flex: 1,
    alignItems: 'center',
    padding: spacing.base,
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
  },
  summaryLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  summaryValue: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  filters: {
    flexDirection: 'row',
    padding: spacing.base,
    gap: spacing.sm,
    backgroundColor: colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  filterButton: {
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    borderRadius: 20,
    backgroundColor: colors.background.secondary,
  },
  filterButtonActive: {
    backgroundColor: colors.primary.DEFAULT,
  },
  filterText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    fontWeight: typography.fontWeight.medium,
  },
  filterTextActive: {
    color: '#fff',
  },
  list: {
    padding: spacing.base,
  },
  surveyCard: {
    backgroundColor: colors.background.primary,
    padding: spacing.base,
    borderRadius: 16,
    marginBottom: spacing.base,
    borderWidth: 1,
    borderColor: colors.border.light,
    ...shadows.md,
  },
  surveyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  surveyInfo: {
    flex: 1,
  },
  surveyType: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  caseInfo: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  statusBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  statusText: {
    fontSize: typography.fontSize.xs,
    color: '#fff',
    fontWeight: typography.fontWeight.semibold,
  },
  surveyFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  date: {
    fontSize: typography.fontSize.sm,
    color: colors.text.tertiary,
  },
  responseInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  responseText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  arrowContainer: {
    position: 'absolute',
    right: spacing.base,
    top: '50%',
    transform: [{ translateY: -10 }],
  },
  empty: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing['3xl'],
  },
  emptyText: {
    fontSize: typography.fontSize.md,
    color: colors.text.tertiary,
    marginTop: spacing.base,
  },
  loading: {
    fontSize: typography.fontSize.md,
    color: colors.text.secondary,
  },
  error: {
    fontSize: typography.fontSize.md,
    color: colors.status.error,
    marginBottom: spacing.base,
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: colors.primary.DEFAULT,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: 8,
  },
  retryText: {
    color: '#fff',
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.base,
    backgroundColor: colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  headerTitle: {
    fontSize: typography.fontSize['2xl'],
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  headerButton: {
    padding: spacing.xs,
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    backgroundColor: colors.primary.DEFAULT,
    borderRadius: 8,
  },
  createButtonText: {
    color: '#fff',
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
  },
  trackingButton: {
    padding: spacing.xs,
    marginLeft: spacing.sm,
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
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.primary,
    marginTop: spacing.base,
    marginBottom: spacing.sm,
  },
  templateOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.base,
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    marginBottom: spacing.sm,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  templateOptionSelected: {
    borderColor: colors.primary.DEFAULT,
    backgroundColor: colors.primary.subtle,
  },
  templateInfo: {
    flex: 1,
  },
  templateName: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  templateDescription: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  templateMeta: {
    fontSize: typography.fontSize.xs,
    color: colors.text.tertiary,
  },
  casesList: {
    maxHeight: 200,
  },
  caseOption: {
    padding: spacing.base,
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    marginBottom: spacing.sm,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  caseOptionSelected: {
    borderColor: colors.primary.DEFAULT,
    backgroundColor: colors.primary.subtle,
  },
  caseOptionText: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  caseOptionSubtext: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.base,
    marginTop: spacing.base,
  },
  checkboxLabel: {
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
  },
  modalButton: {
    backgroundColor: colors.primary.DEFAULT,
    padding: spacing.base,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: spacing.base,
  },
  modalButtonDisabled: {
    opacity: 0.6,
  },
  modalButtonText: {
    color: '#fff',
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
  },
  templateCard: {
    backgroundColor: colors.background.secondary,
    padding: spacing.base,
    borderRadius: 12,
    marginBottom: spacing.base,
  },
  templateCardName: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  templateCardDescription: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginBottom: spacing.sm,
  },
  templateCardMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  templateCardBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    backgroundColor: colors.primary.subtle,
    borderRadius: 8,
  },
  templateCardBadgeText: {
    fontSize: typography.fontSize.xs,
    color: colors.primary.DEFAULT,
    fontWeight: typography.fontWeight.medium,
  },
  templateCardMetaText: {
    fontSize: typography.fontSize.xs,
    color: colors.text.secondary,
  },
  analyticsSection: {
    marginBottom: spacing.xl,
  },
  analyticsSectionTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.base,
  },
  analyticsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  analyticsCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: colors.background.secondary,
    padding: spacing.base,
    borderRadius: 12,
    alignItems: 'center',
  },
  analyticsValue: {
    fontSize: typography.fontSize['2xl'],
    fontWeight: typography.fontWeight.bold,
    color: colors.primary.DEFAULT,
    marginBottom: spacing.xs,
  },
  analyticsLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    textAlign: 'center',
  },
  analyticsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.base,
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    marginBottom: spacing.sm,
  },
  analyticsRowLabel: {
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
    fontWeight: typography.fontWeight.medium,
  },
  analyticsRowValue: {
    alignItems: 'flex-end',
  },
  analyticsRowText: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  analyticsRowSubtext: {
    fontSize: typography.fontSize.xs,
    color: colors.text.secondary,
  },
  trackingSummary: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.xl,
  },
  trackingCard: {
    flex: 1,
    backgroundColor: colors.background.secondary,
    padding: spacing.base,
    borderRadius: 12,
    alignItems: 'center',
  },
  trackingValue: {
    fontSize: typography.fontSize['2xl'],
    fontWeight: typography.fontWeight.bold,
    color: colors.primary.DEFAULT,
    marginBottom: spacing.xs,
  },
  trackingLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    textAlign: 'center',
  },
  trackingSection: {
    marginTop: spacing.base,
  },
  trackingSectionTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.base,
  },
  responseTrackingCard: {
    backgroundColor: colors.background.secondary,
    padding: spacing.base,
    borderRadius: 12,
    marginBottom: spacing.base,
  },
  responseTrackingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  responseTrackingName: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
  },
  responseStatusBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 8,
  },
  responseStatusText: {
    fontSize: typography.fontSize.xs,
    color: '#fff',
    fontWeight: typography.fontWeight.semibold,
  },
  responseTrackingEmail: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  responseTrackingTime: {
    fontSize: typography.fontSize.xs,
    color: colors.text.tertiary,
    marginTop: spacing.xs,
  },
});
