/**
 * Hospital App - Survey Details Screen
 */

import { View, Text, StyleSheet, ScrollView, RefreshControl, TouchableOpacity, Alert, Share } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { surveysService } from '../../../services/api/surveys';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { colors, spacing, typography, shadows } from '../../../theme';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';

export default function SurveyDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [refreshing, setRefreshing] = useState(false);
  const [exporting, setExporting] = useState(false);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['hospital-survey', id],
    queryFn: () => surveysService.getById(id!),
  });

  const sendMutation = useMutation({
    mutationFn: () => surveysService.send(id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hospital-survey', id] });
      queryClient.invalidateQueries({ queryKey: ['hospital-surveys'] });
      Alert.alert('Success', 'Survey sent successfully');
    },
    onError: (error: any) => {
      Alert.alert('Error', error?.response?.data?.error || 'Failed to send survey');
    },
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const handleSendSurvey = () => {
    Alert.alert(
      'Send Survey',
      'Send this survey to the patient?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Send via Email', 
          onPress: () => sendMutation.mutate(),
        },
      ]
    );
  };

  const handleExportResponses = async (format: 'csv' | 'excel' | 'pdf' = 'csv') => {
    try {
      setExporting(true);
      const blob = await surveysService.exportResponses(id!, format);
      
      const FS = FileSystem as any;
      const fileUri = `${FS.cacheDirectory ?? FS.documentDirectory ?? ''}survey-responses-${id}.${format === 'pdf' ? 'pdf' : format === 'csv' ? 'csv' : 'xlsx'}`;
      await FS.writeAsStringAsync(fileUri, blob as any, { encoding: FS.EncodingType?.Base64 ?? 'base64' });
      
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(fileUri);
      } else {
        await Share.share({
          message: `Survey Responses - ${format.toUpperCase()}`,
          url: fileUri,
        });
      }
    } catch (error: any) {
      Alert.alert('Export Error', error.message || 'Failed to export responses');
    } finally {
      setExporting(false);
    }
  };

  if (isLoading && !data) {
    return (
      <View style={styles.center}>
        <Text style={styles.loading}>Loading survey details...</Text>
      </View>
    );
  }

  if (error || !data) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>Error loading survey</Text>
      </View>
    );
  }

  const survey = data.survey;

  function getStatusColor(status: string): string {
    const statusColors: Record<string, string> = {
      SENT: colors.primary.DEFAULT,
      PENDING: colors.status.warning,
      COMPLETED: colors.status.success,
    };
    return statusColors[status] || colors.gray[400];
  }

  function renderAnswer(answer: string, questionType: string) {
    if (questionType === 'RATING' || questionType === 'NPS') {
      const rating = parseInt(answer);
      return (
        <View style={styles.ratingContainer}>
          {[1, 2, 3, 4, 5].map((star) => (
            <Ionicons
              key={star}
              name={star <= rating ? 'star' : 'star-outline'}
              size={20}
              color={star <= rating ? '#FFD700' : colors.gray[300]}
            />
          ))}
          <Text style={styles.ratingText}>{rating}/5</Text>
        </View>
      );
    }
    if (questionType === 'YES_NO') {
      return (
        <View style={styles.yesNoContainer}>
          <Ionicons
            name={answer === 'YES' ? 'checkmark-circle' : 'close-circle'}
            size={24}
            color={answer === 'YES' ? colors.status.success : colors.status.error}
          />
          <Text style={styles.yesNoText}>{answer}</Text>
        </View>
      );
    }
    return <Text style={styles.answerText}>{answer}</Text>;
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <Text style={styles.title}>{survey.template.name || survey.surveyType}</Text>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(survey.status) }]}>
            <Text style={styles.statusText}>{survey.status}</Text>
          </View>
        </View>
        {survey.template.description && (
          <Text style={styles.description}>{survey.template.description}</Text>
        )}
        
        {/* Action Buttons */}
        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.actionButton, styles.editButton]}
            onPress={() => router.push(`/(tabs)/surveys/${id}/edit`)}
          >
            <Ionicons name="create-outline" size={18} color={colors.primary.DEFAULT} />
            <Text style={styles.actionButtonText}>Edit</Text>
          </TouchableOpacity>
          
          {survey.status !== 'SENT' && (
            <TouchableOpacity
              style={[styles.actionButton, styles.sendButton]}
              onPress={handleSendSurvey}
              disabled={sendMutation.isPending}
            >
              <Ionicons name="send" size={18} color="#fff" />
              <Text style={[styles.actionButtonText, styles.sendButtonText]}>
                {sendMutation.isPending ? 'Sending...' : 'Send'}
              </Text>
            </TouchableOpacity>
          )}
          
          {survey.responses && survey.responses.length > 0 && (
            <>
              <TouchableOpacity
                style={[styles.actionButton, styles.analyticsButton]}
                onPress={() => router.push(`/(tabs)/surveys/${id}/analytics`)}
              >
                <Ionicons name="stats-chart" size={18} color={colors.secondary.DEFAULT} />
                <Text style={[styles.actionButtonText, styles.analyticsButtonText]}>Analytics</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.actionButton, styles.exportButton]}
                onPress={() => {
                  Alert.alert(
                    'Export Responses',
                    'Choose export format',
                    [
                      { text: 'CSV', onPress: () => handleExportResponses('csv') },
                      { text: 'Excel', onPress: () => handleExportResponses('excel') },
                      { text: 'PDF', onPress: () => handleExportResponses('pdf') },
                      { text: 'Cancel', style: 'cancel' },
                    ]
                  );
                }}
                disabled={exporting}
              >
                <Ionicons name="download" size={18} color={colors.status.success} />
                <Text style={[styles.actionButtonText, styles.exportButtonText]}>
                  {exporting ? 'Exporting...' : 'Export'}
                </Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </View>

      {/* Survey Information */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Survey Information</Text>
        <View style={styles.infoRow}>
          <Ionicons name="document-text" size={20} color={colors.text.secondary} />
          <Text style={styles.infoLabel}>Type:</Text>
          <Text style={styles.infoValue}>{survey.surveyType}</Text>
        </View>
        {survey.case && (
          <>
            <View style={styles.infoRow}>
              <Ionicons name="folder" size={20} color={colors.text.secondary} />
              <Text style={styles.infoLabel}>Case:</Text>
              <Text style={styles.infoValue}>{survey.case.treatmentType}</Text>
            </View>
            <View style={styles.infoRow}>
              <Ionicons name="person" size={20} color={colors.text.secondary} />
              <Text style={styles.infoLabel}>Patient:</Text>
              <Text style={styles.infoValue}>{survey.case.patient.name}</Text>
            </View>
          </>
        )}
        <View style={styles.infoRow}>
          <Ionicons name="calendar" size={20} color={colors.text.secondary} />
          <Text style={styles.infoLabel}>Created:</Text>
          <Text style={styles.infoValue}>
            {new Date(survey.createdAt).toLocaleDateString()}
          </Text>
        </View>
        {survey.sentAt && (
          <View style={styles.infoRow}>
            <Ionicons name="send" size={20} color={colors.text.secondary} />
            <Text style={styles.infoLabel}>Sent:</Text>
            <Text style={styles.infoValue}>
              {new Date(survey.sentAt).toLocaleDateString()}
            </Text>
          </View>
        )}
        {survey.expiresAt && (
          <View style={styles.infoRow}>
            <Ionicons name="time-outline" size={20} color={colors.text.secondary} />
            <Text style={styles.infoLabel}>Expires:</Text>
            <Text style={styles.infoValue}>
              {new Date(survey.expiresAt).toLocaleDateString()}
            </Text>
          </View>
        )}
      </View>

      {/* Responses */}
      {survey.responses && survey.responses.length > 0 ? (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Responses ({survey.responses.length})
          </Text>
          {survey.responses.map((response, index) => (
            <View key={response.id} style={styles.responseCard}>
              <View style={styles.responseHeader}>
                <Text style={styles.questionNumber}>Q{index + 1}</Text>
                <Text style={styles.questionText}>{response.questionText}</Text>
              </View>
              <View style={styles.answerContainer}>
                {renderAnswer(response.answer, response.questionType)}
                {response.ratingScore !== null && (
                  <Text style={styles.ratingScore}>Rating: {response.ratingScore}/5</Text>
                )}
                {response.npsScore !== null && (
                  <Text style={styles.npsScore}>NPS: {response.npsScore}</Text>
                )}
              </View>
              <Text style={styles.responseDate}>
                {new Date(response.createdAt).toLocaleDateString()}
              </Text>
            </View>
          ))}
        </View>
      ) : (
        <View style={styles.section}>
          <View style={styles.emptyState}>
            <Ionicons name="clipboard-outline" size={64} color={colors.gray[300]} />
            <Text style={styles.emptyText}>No responses yet</Text>
            <Text style={styles.emptySubtext}>
              This survey has not been completed by the patient
            </Text>
          </View>
        </View>
      )}

      {/* Questions Preview */}
      {survey.questions && survey.questions.length > 0 && survey.responses.length === 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Questions ({survey.questions.length})</Text>
          {survey.questions.map((question: any, index: number) => (
            <View key={index} style={styles.questionPreview}>
              <Text style={styles.questionPreviewText}>
                {index + 1}. {question.text || question.questionText}
              </Text>
              <Text style={styles.questionTypeText}>
                Type: {question.type || question.questionType}
              </Text>
            </View>
          ))}
        </View>
      )}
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
  loading: {
    fontSize: typography.fontSize.md,
    color: colors.text.secondary,
  },
  error: {
    fontSize: typography.fontSize.md,
    color: colors.status.error,
  },
  header: {
    backgroundColor: colors.background.primary,
    padding: spacing.base,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  title: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    flex: 1,
    marginRight: spacing.sm,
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
  description: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginTop: spacing.xs,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.base,
    flexWrap: 'wrap',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border.light,
    backgroundColor: colors.background.secondary,
  },
  editButton: {
    borderColor: colors.primary.DEFAULT,
  },
  sendButton: {
    backgroundColor: colors.primary.DEFAULT,
    borderColor: colors.primary.DEFAULT,
  },
  analyticsButton: {
    borderColor: colors.secondary.DEFAULT,
  },
  exportButton: {
    borderColor: colors.status.success,
  },
  actionButtonText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
    color: colors.primary.DEFAULT,
  },
  sendButtonText: {
    color: '#fff',
  },
  analyticsButtonText: {
    color: colors.secondary.DEFAULT,
  },
  exportButtonText: {
    color: colors.status.success,
  },
  section: {
    backgroundColor: colors.background.primary,
    marginTop: spacing.base,
    padding: spacing.base,
  },
  sectionTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    marginBottom: spacing.base,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
    gap: spacing.sm,
  },
  infoLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    fontWeight: typography.fontWeight.medium,
    minWidth: 80,
  },
  infoValue: {
    fontSize: typography.fontSize.sm,
    color: colors.text.primary,
    flex: 1,
  },
  responseCard: {
    backgroundColor: colors.background.secondary,
    padding: spacing.base,
    borderRadius: 12,
    marginBottom: spacing.base,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  responseHeader: {
    marginBottom: spacing.sm,
  },
  questionNumber: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary.DEFAULT,
    marginBottom: spacing.xs,
  },
  questionText: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.primary,
  },
  answerContainer: {
    marginTop: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  answerText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.primary,
    lineHeight: 20,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  ratingText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginLeft: spacing.xs,
  },
  ratingScore: {
    fontSize: typography.fontSize.xs,
    color: colors.text.tertiary,
    marginTop: spacing.xs,
  },
  npsScore: {
    fontSize: typography.fontSize.xs,
    color: colors.text.tertiary,
    marginTop: spacing.xs,
  },
  yesNoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  yesNoText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.primary,
    fontWeight: typography.fontWeight.medium,
  },
  responseDate: {
    fontSize: typography.fontSize.xs,
    color: colors.text.tertiary,
    marginTop: spacing.sm,
    fontStyle: 'italic',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing['3xl'],
  },
  emptyText: {
    fontSize: typography.fontSize.md,
    color: colors.text.secondary,
    marginTop: spacing.base,
    fontWeight: typography.fontWeight.medium,
  },
  emptySubtext: {
    fontSize: typography.fontSize.sm,
    color: colors.text.tertiary,
    marginTop: spacing.xs,
    textAlign: 'center',
  },
  questionPreview: {
    backgroundColor: colors.background.secondary,
    padding: spacing.base,
    borderRadius: 8,
    marginBottom: spacing.sm,
  },
  questionPreviewText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  questionTypeText: {
    fontSize: typography.fontSize.xs,
    color: colors.text.tertiary,
  },
});
