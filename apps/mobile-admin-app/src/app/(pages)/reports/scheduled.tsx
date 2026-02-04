/**
 * Admin App - Scheduled Reports Screen
 */

import { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Modal, TextInput, Alert, RefreshControl, Switch } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { reportsService, ScheduledReport, ReportType, ExportFormat } from '@/services/api/reports';
import { colors, spacing, typography, shadows } from '@/theme';

const REPORT_TITLES: Record<ReportType, string> = {
  COUNTRY_WISE_CASES: 'Country-wise Cases',
  TREATMENT_WISE_DEMAND: 'Treatment-wise Demand',
  HOSPITAL_WISE_REVENUE: 'Hospital-wise Revenue',
  DOCTOR_RESPONSE_METRICS: 'Doctor Response Metrics',
  FUNNEL_DROP_OFFS: 'Funnel Drop-offs',
};

const FREQUENCY_LABELS: Record<ScheduledReport['frequency'], string> = {
  daily: 'Daily',
  weekly: 'Weekly',
  monthly: 'Monthly',
};

export default function ScheduledReportsScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [refreshing, setRefreshing] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newReport, setNewReport] = useState({
    reportType: 'COUNTRY_WISE_CASES' as ReportType,
    format: 'PDF' as ExportFormat,
    frequency: 'weekly' as ScheduledReport['frequency'],
    recipients: '',
    enabled: true,
  });

  const { data: scheduledReports, isLoading, refetch } = useQuery({
    queryKey: ['admin-scheduled-reports'],
    queryFn: () => reportsService.getScheduledReports(),
    initialData: [],
  });

  const createMutation = useMutation({
    mutationFn: () => reportsService.createScheduledReport({
      ...newReport,
      filters: { timePeriod: '30d' }, // Add default filters
      recipients: newReport.recipients.split(',').map(e => e.trim()).filter(Boolean) // Convert string to array
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-scheduled-reports'] });
      setShowCreateModal(false);
      setNewReport({
        reportType: 'COUNTRY_WISE_CASES',
        format: 'PDF',
        frequency: 'weekly',
        recipients: '',
        enabled: true,
      });
      Alert.alert('Success', 'Scheduled report created');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: Partial<ScheduledReport> }) =>
      reportsService.updateScheduledReport(id, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-scheduled-reports'] });
      Alert.alert('Success', 'Scheduled report updated');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => reportsService.deleteScheduledReport(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-scheduled-reports'] });
      Alert.alert('Success', 'Scheduled report deleted');
    },
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const handleToggle = (report: ScheduledReport) => {
    updateMutation.mutate({
      id: report.id,
      updates: { enabled: !report.enabled },
    });
  };

  const handleDelete = (report: ScheduledReport) => {
    Alert.alert(
      'Delete Scheduled Report',
      'Are you sure you want to delete this scheduled report?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deleteMutation.mutate(report.id),
        },
      ]
    );
  };

  const renderScheduledReport = ({ item }: { item: ScheduledReport }) => {
    return (
      <View style={styles.reportCard}>
        <View style={styles.reportHeader}>
          <View style={styles.reportInfo}>
            <Text style={styles.reportTitle}>{REPORT_TITLES[item.reportType]}</Text>
            <View style={styles.reportMeta}>
              <View style={styles.metaItem}>
                <Ionicons name="document" size={14} color={colors.text.secondary} />
                <Text style={styles.metaText}>{item.format}</Text>
              </View>
              <View style={styles.metaItem}>
                <Ionicons name="time" size={14} color={colors.text.secondary} />
                <Text style={styles.metaText}>{FREQUENCY_LABELS[item.frequency]}</Text>
              </View>
            </View>
          </View>
          <Switch
            value={item.enabled}
            onValueChange={() => handleToggle(item)}
            trackColor={{ false: colors.border.light, true: colors.primary.DEFAULT }}
          />
        </View>

        <View style={styles.reportDetails}>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Recipients:</Text>
            <Text style={styles.detailValue}>{item.recipients.length} email(s)</Text>
          </View>
          {item.lastRun && (
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Last Run:</Text>
              <Text style={styles.detailValue}>
                {new Date(item.lastRun).toLocaleDateString()}
              </Text>
            </View>
          )}
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Next Run:</Text>
            <Text style={styles.detailValue}>
              {new Date(item.nextRun).toLocaleDateString()}
            </Text>
          </View>
        </View>

        <View style={styles.reportActions}>
          <TouchableOpacity
            style={[styles.actionButton, styles.deleteButton]}
            onPress={() => handleDelete(item)}
          >
            <Ionicons name="trash" size={16} color={colors.text.inverse} />
            <Text style={styles.actionButtonText}>Delete</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={scheduledReports || []}
        renderItem={renderScheduledReport}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Scheduled Reports</Text>
            <Text style={styles.headerSubtitle}>Automated report generation and delivery</Text>
            <TouchableOpacity
              style={styles.createButton}
              onPress={() => setShowCreateModal(true)}
            >
              <Ionicons name="add" size={20} color={colors.text.inverse} />
              <Text style={styles.createButtonText}>Schedule Report</Text>
            </TouchableOpacity>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="calendar-outline" size={64} color={colors.text.tertiary} />
            <Text style={styles.emptyText}>No scheduled reports</Text>
            <TouchableOpacity
              style={styles.createButton}
              onPress={() => setShowCreateModal(true)}
            >
              <Text style={styles.createButtonText}>Create First Scheduled Report</Text>
            </TouchableOpacity>
          </View>
        }
      />

      {/* Create Modal */}
      <Modal visible={showCreateModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Schedule Report</Text>
              <TouchableOpacity onPress={() => setShowCreateModal(false)}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalLabel}>Report Type:</Text>
            <View style={styles.optionsRow}>
              {(Object.keys(REPORT_TITLES) as ReportType[]).map((type) => (
                <TouchableOpacity
                  key={type}
                  style={[
                    styles.optionButton,
                    newReport.reportType === type && styles.optionButtonSelected,
                  ]}
                  onPress={() => setNewReport({ ...newReport, reportType: type })}
                >
                  <Text
                    style={[
                      styles.optionButtonText,
                      newReport.reportType === type && styles.optionButtonTextSelected,
                    ]}
                  >
                    {REPORT_TITLES[type].substring(0, 15)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.modalLabel}>Format:</Text>
            <View style={styles.optionsRow}>
              {(['PDF', 'CSV', 'XLSX'] as ExportFormat[]).map((format) => (
                <TouchableOpacity
                  key={format}
                  style={[
                    styles.optionButton,
                    newReport.format === format && styles.optionButtonSelected,
                  ]}
                  onPress={() => setNewReport({ ...newReport, format })}
                >
                  <Text
                    style={[
                      styles.optionButtonText,
                      newReport.format === format && styles.optionButtonTextSelected,
                    ]}
                  >
                    {format}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.modalLabel}>Frequency:</Text>
            <View style={styles.optionsRow}>
              {(['daily', 'weekly', 'monthly'] as ScheduledReport['frequency'][]).map((freq) => (
                <TouchableOpacity
                  key={freq}
                  style={[
                    styles.optionButton,
                    newReport.frequency === freq && styles.optionButtonSelected,
                  ]}
                  onPress={() => setNewReport({ ...newReport, frequency: freq })}
                >
                  <Text
                    style={[
                      styles.optionButtonText,
                      newReport.frequency === freq && styles.optionButtonTextSelected,
                    ]}
                  >
                    {FREQUENCY_LABELS[freq]}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.modalLabel}>Recipients (comma-separated emails):</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="email1@example.com, email2@example.com"
              placeholderTextColor={colors.text.tertiary}
              value={newReport.recipients}
              onChangeText={(text) => setNewReport({ ...newReport, recipients: text })}
              multiline
            />

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonSecondary]}
                onPress={() => setShowCreateModal(false)}
              >
                <Text style={styles.modalButtonTextSecondary}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonPrimary]}
                onPress={() => {
                  if (newReport.recipients.trim()) {
                    createMutation.mutate();
                  } else {
                    Alert.alert('Error', 'Please enter at least one recipient email');
                  }
                }}
                disabled={createMutation.isPending || !newReport.recipients.trim()}
              >
                <Text style={styles.modalButtonTextPrimary}>
                  {createMutation.isPending ? 'Creating...' : 'Create'}
                </Text>
              </TouchableOpacity>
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
    backgroundColor: colors.background.primary,
  },
  header: {
    padding: spacing.m,
  },
  headerTitle: {
    fontSize: typography.fontSize['2xl'],
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  headerSubtitle: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
    marginBottom: spacing.m,
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary.DEFAULT,
    paddingHorizontal: spacing.m,
    paddingVertical: spacing.s,
    borderRadius: 8,
    gap: spacing.xs,
    alignSelf: 'flex-start',
  },
  createButtonText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.inverse,
  },
  list: {
    padding: spacing.m,
  },
  reportCard: {
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    padding: spacing.m,
    marginBottom: spacing.m,
    ...shadows.md,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  reportHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.m,
  },
  reportInfo: {
    flex: 1,
  },
  reportTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  reportMeta: {
    flexDirection: 'row',
    gap: spacing.m,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  metaText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  reportDetails: {
    gap: spacing.xs,
    marginBottom: spacing.m,
    paddingTop: spacing.m,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  detailLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  detailValue: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.primary,
  },
  reportActions: {
    flexDirection: 'row',
    gap: spacing.s,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.m,
    paddingVertical: spacing.s,
    borderRadius: 8,
    gap: spacing.xs,
  },
  deleteButton: {
    backgroundColor: colors.status.error,
  },
  actionButtonText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.inverse,
  },
  empty: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxl,
  },
  emptyText: {
    fontSize: typography.fontSize.base,
    color: colors.text.tertiary,
    marginTop: spacing.m,
    marginBottom: spacing.m,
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
  modalLabel: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.primary,
    marginBottom: spacing.s,
    marginTop: spacing.m,
  },
  optionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.s,
    marginBottom: spacing.m,
  },
  optionButton: {
    paddingHorizontal: spacing.m,
    paddingVertical: spacing.s,
    borderRadius: 8,
    backgroundColor: colors.background.primary,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  optionButtonSelected: {
    backgroundColor: colors.primary.DEFAULT,
    borderColor: colors.primary.DEFAULT,
  },
  optionButtonText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.primary,
  },
  optionButtonTextSelected: {
    color: colors.text.inverse,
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
    minHeight: 60,
    textAlignVertical: 'top',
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
