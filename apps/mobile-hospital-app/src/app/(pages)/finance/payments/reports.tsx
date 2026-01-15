/**
 * Hospital App - Financial Reports Screen
 */

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Modal,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useMutation } from '@tanstack/react-query';
import { paymentsService } from '../../../../services/api/payments';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { colors, spacing, typography, shadows } from '../../../../theme';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';

const REPORT_TYPES = [
  { id: 'summary', label: 'Summary Report', icon: 'bar-chart-outline', description: 'Overall financial summary' },
  { id: 'payments', label: 'Payments Report', icon: 'cash-outline', description: 'Detailed payments breakdown' },
  { id: 'revenue', label: 'Revenue Report', icon: 'trending-up-outline', description: 'Revenue analysis' },
  { id: 'outstanding', label: 'Outstanding Report', icon: 'time-outline', description: 'Pending and overdue payments' },
];

const REPORT_FORMATS = [
  { id: 'json', label: 'JSON', icon: 'code-outline' },
  { id: 'csv', label: 'CSV', icon: 'document-text-outline' },
  { id: 'excel', label: 'Excel', icon: 'table-outline' },
  { id: 'pdf', label: 'PDF', icon: 'document-outline' },
];

export default function FinancialReportsScreen() {
  const router = useRouter();
  const [selectedReportType, setSelectedReportType] = useState<string>('summary');
  const [selectedFormat, setSelectedFormat] = useState<string>('json');
  const [startDate, setStartDate] = useState<string>(
    new Date(new Date().setMonth(new Date().getMonth() - 1)).toISOString().split('T')[0]
  );
  const [endDate, setEndDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [showFormatModal, setShowFormatModal] = useState(false);
  const [generating, setGenerating] = useState(false);

  const generateReportMutation = useMutation({
    mutationFn: (params: any) => paymentsService.generateReport(params),
    onSuccess: async (data) => {
      setGenerating(false);
      if (selectedFormat === 'json') {
        // For JSON, show the data
        Alert.alert('Report Generated', 'Report generated successfully', [
          { text: 'OK' },
          {
            text: 'View Data',
            onPress: () => {
              console.log('Report Data:', JSON.stringify(data.reportData, null, 2));
              Alert.alert('Report Data', JSON.stringify(data.reportData, null, 2).substring(0, 500) + '...');
            },
          },
        ]);
      } else {
        // For other formats, try to download
        try {
          const filename = `financial-report-${selectedReportType}-${Date.now()}.${selectedFormat}`;
          const fileUri = `${FileSystem.documentDirectory}${filename}`;
          
          // In a real implementation, you would download the file from the server
          // For now, we'll show a success message
          Alert.alert('Success', `Report generated in ${selectedFormat.toUpperCase()} format`, [
            { text: 'OK' },
            {
              text: 'Download',
              onPress: async () => {
                if (await Sharing.isAvailableAsync()) {
                  // In production, download the actual file from the server
                  Alert.alert('Info', 'File download would be implemented here');
                }
              },
            },
          ]);
        } catch (error: any) {
          Alert.alert('Error', error.message || 'Failed to save report');
        }
      }
    },
    onError: (error: any) => {
      setGenerating(false);
      Alert.alert('Error', error.response?.data?.error || 'Failed to generate report');
    },
  });

  const handleGenerateReport = () => {
    setGenerating(true);
    generateReportMutation.mutate({
      reportType: selectedReportType,
      startDate,
      endDate,
      format: selectedFormat,
    });
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Financial Reports</Text>
        <Text style={styles.description}>
          Generate detailed financial reports for your hospital
        </Text>

        {/* Date Range Selection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Date Range</Text>
          <View style={styles.dateRow}>
            <View style={styles.dateInput}>
              <Text style={styles.dateLabel}>Start Date</Text>
              <Text style={styles.dateValue}>{formatDate(startDate)}</Text>
            </View>
            <View style={styles.dateInput}>
              <Text style={styles.dateLabel}>End Date</Text>
              <Text style={styles.dateValue}>{formatDate(endDate)}</Text>
            </View>
          </View>
        </View>

        {/* Report Type Selection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Report Type</Text>
          {REPORT_TYPES.map((type) => (
            <TouchableOpacity
              key={type.id}
              style={[
                styles.reportTypeCard,
                selectedReportType === type.id && styles.reportTypeCardActive,
              ]}
              onPress={() => setSelectedReportType(type.id)}
            >
              <View style={styles.reportTypeContent}>
                <Ionicons
                  name={type.icon as any}
                  size={24}
                  color={selectedReportType === type.id ? colors.primary.DEFAULT : colors.text.secondary}
                />
                <View style={styles.reportTypeInfo}>
                  <Text
                    style={[
                      styles.reportTypeLabel,
                      selectedReportType === type.id && styles.reportTypeLabelActive,
                    ]}
                  >
                    {type.label}
                  </Text>
                  <Text style={styles.reportTypeDescription}>{type.description}</Text>
                </View>
              </View>
              {selectedReportType === type.id && (
                <Ionicons name="checkmark-circle" size={24} color={colors.primary.DEFAULT} />
              )}
            </TouchableOpacity>
          ))}
        </View>

        {/* Format Selection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Export Format</Text>
          <View style={styles.formatContainer}>
            {REPORT_FORMATS.map((format) => (
              <TouchableOpacity
                key={format.id}
                style={[
                  styles.formatButton,
                  selectedFormat === format.id && styles.formatButtonActive,
                ]}
                onPress={() => setSelectedFormat(format.id)}
              >
                <Ionicons
                  name={format.icon as any}
                  size={20}
                  color={selectedFormat === format.id ? '#fff' : colors.text.secondary}
                />
                <Text
                  style={[
                    styles.formatButtonText,
                    selectedFormat === format.id && styles.formatButtonTextActive,
                  ]}
                >
                  {format.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Generate Button */}
        <TouchableOpacity
          style={styles.generateButton}
          onPress={handleGenerateReport}
          disabled={generating || generateReportMutation.isPending}
        >
          {generating || generateReportMutation.isPending ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <>
              <Ionicons name="download-outline" size={24} color="#fff" />
              <Text style={styles.generateButtonText}>Generate Report</Text>
            </>
          )}
        </TouchableOpacity>

        {/* Report Info */}
        <View style={styles.infoCard}>
          <Ionicons name="information-circle-outline" size={24} color={colors.primary.DEFAULT} />
          <Text style={styles.infoText}>
            Reports are generated based on your hospital's payment data for the selected date range.
            Choose the format that best suits your needs.
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.secondary,
  },
  content: {
    padding: spacing.xl,
  },
  title: {
    fontSize: typography.fontSize['3xl'],
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.sm,
  },
  description: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
    marginBottom: spacing.xl,
  },
  section: {
    backgroundColor: colors.background.primary,
    padding: spacing.xl,
    borderRadius: 16,
    marginBottom: spacing.base,
    ...shadows.md,
  },
  sectionTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.base,
  },
  dateRow: {
    flexDirection: 'row',
    gap: spacing.base,
  },
  dateInput: {
    flex: 1,
    padding: spacing.base,
    backgroundColor: colors.background.secondary,
    borderRadius: 8,
  },
  dateLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  dateValue: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.primary,
  },
  reportTypeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.base,
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    marginBottom: spacing.sm,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  reportTypeCardActive: {
    borderColor: colors.primary.DEFAULT,
    backgroundColor: colors.primary.subtle,
  },
  reportTypeContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.base,
    flex: 1,
  },
  reportTypeInfo: {
    flex: 1,
  },
  reportTypeLabel: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  reportTypeLabelActive: {
    color: colors.primary.DEFAULT,
  },
  reportTypeDescription: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  formatContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  formatButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    backgroundColor: colors.background.secondary,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  formatButtonActive: {
    backgroundColor: colors.primary.DEFAULT,
    borderColor: colors.primary.DEFAULT,
  },
  formatButtonText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.secondary,
  },
  formatButtonTextActive: {
    color: '#fff',
  },
  generateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.primary.DEFAULT,
    padding: spacing.xl,
    borderRadius: 16,
    marginTop: spacing.base,
    marginBottom: spacing.base,
    ...shadows.md,
  },
  generateButtonText: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: '#fff',
  },
  infoCard: {
    flexDirection: 'row',
    gap: spacing.base,
    backgroundColor: colors.primary.subtle,
    padding: spacing.base,
    borderRadius: 12,
    marginTop: spacing.base,
  },
  infoText: {
    flex: 1,
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    lineHeight: 20,
  },
});
