/**
 * Hospital App - Advanced Reports Screen
 * Customizable reporting with templates and scheduled reports
 */

import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal, Alert, ActivityIndicator, TextInput, Switch } from 'react-native';
import { useRouter } from 'expo-router';
import { useState, useEffect } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography, shadows } from '../../../theme';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import AsyncStorage from '@react-native-async-storage/async-storage';

const REPORT_TYPES = [
  { id: 'cases', label: 'Cases Report', icon: 'folder-outline', description: 'Case statistics and trends' },
  { id: 'revenue', label: 'Revenue Report', icon: 'cash-outline', description: 'Financial performance analysis' },
  { id: 'quality', label: 'Quality Report', icon: 'star-outline', description: 'Quality metrics and outcomes' },
  { id: 'team', label: 'Team Performance', icon: 'people-outline', description: 'Staff productivity and metrics' },
  { id: 'patients', label: 'Patient Analytics', icon: 'person-outline', description: 'Patient demographics and trends' },
  { id: 'custom', label: 'Custom Report', icon: 'build-outline', description: 'Build your own report' },
];

const REPORT_FORMATS = [
  { id: 'pdf', label: 'PDF', icon: 'document-outline', mimeType: 'application/pdf' },
  { id: 'csv', label: 'CSV', icon: 'document-text-outline', mimeType: 'text/csv' },
  { id: 'excel', label: 'Excel', icon: 'table-outline', mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' },
];

const SCHEDULE_OPTIONS = [
  { id: 'daily', label: 'Daily', icon: 'calendar-outline' },
  { id: 'weekly', label: 'Weekly', icon: 'calendar-outline' },
  { id: 'monthly', label: 'Monthly', icon: 'calendar-outline' },
  { id: 'custom', label: 'Custom', icon: 'time-outline' },
];

interface ReportTemplate {
  id: string;
  name: string;
  type: string;
  format: string;
  schedule?: string;
  enabled: boolean;
  lastGenerated?: string;
  nextRun?: string;
}

export default function ReportsScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [selectedReportType, setSelectedReportType] = useState<string>('');
  const [selectedFormat, setSelectedFormat] = useState<string>('pdf');
  const [reportName, setReportName] = useState('');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [includeCharts, setIncludeCharts] = useState(true);
  const [includeDetails, setIncludeDetails] = useState(true);
  const [scheduledReports, setScheduledReports] = useState<ReportTemplate[]>([]);
  const [exporting, setExporting] = useState(false);

  // Load saved report templates
  useEffect(() => {
    AsyncStorage.getItem('report_templates').then((saved) => {
      if (saved) {
        setScheduledReports(JSON.parse(saved));
      }
    });
  }, []);

  const handleGenerateReport = async (type: string, format: string) => {
    try {
      setExporting(true);
      setShowCreateModal(false);

      // Simulate report generation
      await new Promise(resolve => setTimeout(resolve, 2000));

      const reportData = generateMockReport(type);
      const fileName = `${type}_report_${new Date().toISOString().split('T')[0]}.${format === 'excel' ? 'xlsx' : format}`;
      const fileUri = `${FileSystem.documentDirectory}${fileName}`;

      // Generate file content based on format
      let fileContent: string;
      if (format === 'csv') {
        fileContent = generateCSV(reportData);
        await FileSystem.writeAsStringAsync(fileUri, fileContent, {
          encoding: FileSystem.EncodingType.UTF8,
        });
      } else {
        // For PDF/Excel, use base64 mock data
        const mockBase64 = 'mock_base64_content';
        await FileSystem.writeAsStringAsync(fileUri, mockBase64, {
          encoding: FileSystem.EncodingType.Base64,
        });
      }

      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(fileUri);
      } else {
        Alert.alert('Success', `Report generated: ${fileName}`);
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to generate report');
    } finally {
      setExporting(false);
    }
  };

  const generateMockReport = (type: string) => {
    return {
      type,
      generatedAt: new Date().toISOString(),
      data: {
        totalCases: 150,
        totalRevenue: 2500000,
        averageRating: 4.5,
        completionRate: 85,
      },
    };
  };

  const generateCSV = (reportData: any) => {
    const headers = ['Metric', 'Value'];
    const rows = [
      ['Total Cases', reportData.data.totalCases],
      ['Total Revenue', reportData.data.totalRevenue],
      ['Average Rating', reportData.data.averageRating],
      ['Completion Rate', reportData.data.completionRate],
    ];
    return [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
  };

  const saveReportTemplate = async () => {
    if (!reportName.trim() || !selectedReportType) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    const template: ReportTemplate = {
      id: Math.random().toString(36).substring(7),
      name: reportName,
      type: selectedReportType,
      format: selectedFormat,
      enabled: true,
      lastGenerated: new Date().toISOString(),
    };

    const updated = [...scheduledReports, template];
    setScheduledReports(updated);
    await AsyncStorage.setItem('report_templates', JSON.stringify(updated));
    setShowCreateModal(false);
    setReportName('');
    Alert.alert('Success', 'Report template saved');
  };

  const deleteTemplate = async (id: string) => {
    const updated = scheduledReports.filter(t => t.id !== id);
    setScheduledReports(updated);
    await AsyncStorage.setItem('report_templates', JSON.stringify(updated));
  };

  const toggleTemplate = async (id: string) => {
    const updated = scheduledReports.map(t =>
      t.id === id ? { ...t, enabled: !t.enabled } : t
    );
    setScheduledReports(updated);
    await AsyncStorage.setItem('report_templates', JSON.stringify(updated));
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Advanced Reports</Text>
          <TouchableOpacity
            style={styles.createButton}
            onPress={() => setShowCreateModal(true)}
          >
            <Ionicons name="add" size={24} color="#fff" />
            <Text style={styles.createButtonText}>Create Report</Text>
          </TouchableOpacity>
        </View>

        {/* Report Types */}
        <Text style={styles.sectionTitle}>Report Types</Text>
        <View style={styles.reportTypesGrid}>
          {REPORT_TYPES.map((type) => (
            <TouchableOpacity
              key={type.id}
              style={styles.reportTypeCard}
              onPress={() => {
                setSelectedReportType(type.id);
                setShowCreateModal(true);
              }}
            >
              <View style={styles.reportTypeIcon}>
                <Ionicons name={type.icon as any} size={32} color={colors.primary.DEFAULT} />
              </View>
              <Text style={styles.reportTypeLabel}>{type.label}</Text>
              <Text style={styles.reportTypeDescription}>{type.description}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Scheduled Reports */}
        {scheduledReports.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Scheduled Reports</Text>
            {scheduledReports.map((template) => (
              <View key={template.id} style={styles.templateCard}>
                <View style={styles.templateHeader}>
                  <View style={styles.templateInfo}>
                    <Text style={styles.templateName}>{template.name}</Text>
                    <Text style={styles.templateMeta}>
                      {REPORT_TYPES.find(t => t.id === template.type)?.label} • {template.format.toUpperCase()}
                    </Text>
                  </View>
                  <Switch
                    value={template.enabled}
                    onValueChange={() => toggleTemplate(template.id)}
                  />
                </View>
                {template.lastGenerated && (
                  <Text style={styles.templateDate}>
                    Last generated: {new Date(template.lastGenerated).toLocaleDateString()}
                  </Text>
                )}
                <View style={styles.templateActions}>
                  <TouchableOpacity
                    style={styles.templateActionButton}
                    onPress={() => handleGenerateReport(template.type, template.format)}
                  >
                    <Ionicons name="download-outline" size={18} color={colors.primary.DEFAULT} />
                    <Text style={styles.templateActionText}>Generate Now</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.templateActionButton}
                    onPress={() => {
                      Alert.alert(
                        'Delete Template',
                        `Delete "${template.name}"?`,
                        [
                          { text: 'Cancel', style: 'cancel' },
                          { text: 'Delete', style: 'destructive', onPress: () => deleteTemplate(template.id) },
                        ]
                      );
                    }}
                  >
                    <Ionicons name="trash-outline" size={18} color={colors.status.error} />
                    <Text style={[styles.templateActionText, { color: colors.status.error }]}>Delete</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </>
        )}

        {/* Quick Export Options */}
        <Text style={styles.sectionTitle}>Quick Export</Text>
        <View style={styles.quickExportGrid}>
          {REPORT_TYPES.slice(0, 3).map((type) => (
            <TouchableOpacity
              key={type.id}
              style={styles.quickExportCard}
              onPress={() => handleGenerateReport(type.id, 'pdf')}
            >
              <Ionicons name={type.icon as any} size={24} color={colors.primary.DEFAULT} />
              <Text style={styles.quickExportLabel}>{type.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      {/* Create Report Modal */}
      <Modal
        visible={showCreateModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowCreateModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Create Report</Text>
              <TouchableOpacity onPress={() => setShowCreateModal(false)}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Report Name</Text>
                <TextInput
                  style={styles.formInput}
                  placeholder="e.g., Monthly Cases Report"
                  value={reportName}
                  onChangeText={setReportName}
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Report Type</Text>
                <View style={styles.optionsGrid}>
                  {REPORT_TYPES.map((type) => (
                    <TouchableOpacity
                      key={type.id}
                      style={[
                        styles.optionCard,
                        selectedReportType === type.id && styles.optionCardActive,
                      ]}
                      onPress={() => setSelectedReportType(type.id)}
                    >
                      <Ionicons
                        name={type.icon as any}
                        size={20}
                        color={selectedReportType === type.id ? '#fff' : colors.primary.DEFAULT}
                      />
                      <Text
                        style={[
                          styles.optionText,
                          selectedReportType === type.id && styles.optionTextActive,
                        ]}
                      >
                        {type.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Export Format</Text>
                <View style={styles.formatOptions}>
                  {REPORT_FORMATS.map((format) => (
                    <TouchableOpacity
                      key={format.id}
                      style={[
                        styles.formatOption,
                        selectedFormat === format.id && styles.formatOptionActive,
                      ]}
                      onPress={() => setSelectedFormat(format.id)}
                    >
                      <Ionicons
                        name={format.icon as any}
                        size={20}
                        color={selectedFormat === format.id ? '#fff' : colors.primary.DEFAULT}
                      />
                      <Text
                        style={[
                          styles.formatText,
                          selectedFormat === format.id && styles.formatTextActive,
                        ]}
                      >
                        {format.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Date Range</Text>
                <View style={styles.dateRangeContainer}>
                  <TextInput
                    style={[styles.formInput, { flex: 1, marginRight: 8 }]}
                    placeholder="Start Date (YYYY-MM-DD)"
                    value={dateRange.start}
                    onChangeText={(text) => setDateRange({ ...dateRange, start: text })}
                  />
                  <TextInput
                    style={[styles.formInput, { flex: 1, marginLeft: 8 }]}
                    placeholder="End Date (YYYY-MM-DD)"
                    value={dateRange.end}
                    onChangeText={(text) => setDateRange({ ...dateRange, end: text })}
                  />
                </View>
              </View>

              <View style={styles.formGroup}>
                <View style={styles.switchRow}>
                  <View style={styles.switchInfo}>
                    <Text style={styles.switchLabel}>Include Charts</Text>
                    <Text style={styles.switchDescription}>Add visual charts to the report</Text>
                  </View>
                  <Switch value={includeCharts} onValueChange={setIncludeCharts} />
                </View>
              </View>

              <View style={styles.formGroup}>
                <View style={styles.switchRow}>
                  <View style={styles.switchInfo}>
                    <Text style={styles.switchLabel}>Include Details</Text>
                    <Text style={styles.switchDescription}>Add detailed breakdowns</Text>
                  </View>
                  <Switch value={includeDetails} onValueChange={setIncludeDetails} />
                </View>
              </View>
            </ScrollView>

            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={styles.modalButtonSecondary}
                onPress={() => setShowCreateModal(false)}
              >
                <Text style={styles.modalButtonTextSecondary}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalButtonPrimary}
                onPress={() => {
                  if (selectedReportType === 'custom') {
                    saveReportTemplate();
                  } else {
                    handleGenerateReport(selectedReportType, selectedFormat);
                  }
                }}
                disabled={exporting}
              >
                {exporting ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.modalButtonTextPrimary}>
                    {selectedReportType === 'custom' ? 'Save Template' : 'Generate Report'}
                  </Text>
                )}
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
    backgroundColor: colors.background.secondary,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.base,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  title: {
    fontSize: typography.fontSize.xxl,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary.DEFAULT,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    borderRadius: 12,
    gap: spacing.xs,
  },
  createButtonText: {
    color: '#fff',
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
  },
  sectionTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginTop: spacing.lg,
    marginBottom: spacing.base,
  },
  reportTypesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.base,
  },
  reportTypeCard: {
    width: '48%',
    backgroundColor: colors.background.primary,
    borderRadius: 12,
    padding: spacing.base,
    alignItems: 'center',
    ...shadows.sm,
  },
  reportTypeIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.primary.subtle,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  reportTypeLabel: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
    textAlign: 'center',
  },
  reportTypeDescription: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    textAlign: 'center',
  },
  templateCard: {
    backgroundColor: colors.background.primary,
    borderRadius: 12,
    padding: spacing.base,
    marginBottom: spacing.base,
    ...shadows.sm,
  },
  templateHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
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
  templateMeta: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  templateDate: {
    fontSize: typography.fontSize.xs,
    color: colors.text.secondary,
    marginBottom: spacing.sm,
  },
  templateActions: {
    flexDirection: 'row',
    gap: spacing.base,
  },
  templateActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.sm,
  },
  templateActionText: {
    fontSize: typography.fontSize.sm,
    color: colors.primary.DEFAULT,
    fontWeight: typography.fontWeight.medium,
  },
  quickExportGrid: {
    flexDirection: 'row',
    gap: spacing.base,
  },
  quickExportCard: {
    flex: 1,
    backgroundColor: colors.background.primary,
    borderRadius: 12,
    padding: spacing.base,
    alignItems: 'center',
    ...shadows.sm,
  },
  quickExportLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.text.primary,
    marginTop: spacing.xs,
    textAlign: 'center',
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
    maxHeight: 500,
  },
  formGroup: {
    marginBottom: spacing.lg,
  },
  formLabel: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    marginBottom: spacing.sm,
  },
  formInput: {
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    padding: spacing.md,
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    borderRadius: 20,
    backgroundColor: colors.background.secondary,
    borderWidth: 1,
    borderColor: colors.border.light,
    gap: spacing.xs,
  },
  optionCardActive: {
    backgroundColor: colors.primary.DEFAULT,
    borderColor: colors.primary.DEFAULT,
  },
  optionText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    fontWeight: typography.fontWeight.medium,
  },
  optionTextActive: {
    color: '#fff',
  },
  formatOptions: {
    flexDirection: 'row',
    gap: spacing.base,
  },
  formatOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.base,
    borderRadius: 12,
    backgroundColor: colors.background.secondary,
    borderWidth: 1,
    borderColor: colors.border.light,
    gap: spacing.xs,
  },
  formatOptionActive: {
    backgroundColor: colors.primary.DEFAULT,
    borderColor: colors.primary.DEFAULT,
  },
  formatText: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
    fontWeight: typography.fontWeight.medium,
  },
  formatTextActive: {
    color: '#fff',
  },
  dateRangeContainer: {
    flexDirection: 'row',
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  switchInfo: {
    flex: 1,
  },
  switchLabel: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  switchDescription: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  modalFooter: {
    flexDirection: 'row',
    gap: spacing.base,
    padding: spacing.base,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  modalButtonPrimary: {
    flex: 1,
    backgroundColor: colors.primary.DEFAULT,
    paddingVertical: spacing.md,
    borderRadius: 12,
    alignItems: 'center',
  },
  modalButtonSecondary: {
    flex: 1,
    backgroundColor: colors.background.secondary,
    paddingVertical: spacing.md,
    borderRadius: 12,
    alignItems: 'center',
  },
  modalButtonTextPrimary: {
    color: '#fff',
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
  },
  modalButtonTextSecondary: {
    color: colors.text.secondary,
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
  },
});
