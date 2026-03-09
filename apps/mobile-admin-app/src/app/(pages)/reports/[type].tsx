/**
 * Admin App - Report Detail Screen (Dynamic for all report types)
 */

import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal, Alert, RefreshControl } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import {
  reportsService,
  ReportType,
  ExportFormat,
  TimePeriod,
  ReportFilters,
  CountryWiseCasesReport,
  TreatmentWiseDemandReport,
  HospitalWiseRevenueReport,
  DoctorResponseMetricsReport,
  FunnelDropOffReport,
} from '@/services/api/reports';
import { colors, spacing, typography, shadows } from '@/theme';
import { BarChart } from '@/components/charts';

const REPORT_TITLES: Record<ReportType, string> = {
  COUNTRY_WISE_CASES: 'Country-wise Cases',
  TREATMENT_WISE_DEMAND: 'Treatment-wise Demand',
  HOSPITAL_WISE_REVENUE: 'Hospital-wise Revenue',
  DOCTOR_RESPONSE_METRICS: 'Doctor Response Metrics',
  FUNNEL_DROP_OFFS: 'Funnel Drop-offs',
};

export default function ReportDetailScreen() {
  const { type } = useLocalSearchParams<{ type: ReportType }>();
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);
  const [timePeriod, setTimePeriod] = useState<TimePeriod>('30d');
  const [showExportModal, setShowExportModal] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [selectedFormat, setSelectedFormat] = useState<ExportFormat>('PDF');

  const filters: ReportFilters = {
    timePeriod,
  };

  const { data: rawData, isLoading, refetch } = useQuery<any>({
    queryKey: ['admin-report', type, filters],
    queryFn: () => {
      switch (type) {
        case 'COUNTRY_WISE_CASES':
          return reportsService.getCountryWiseCases(filters);
        case 'TREATMENT_WISE_DEMAND':
          return reportsService.getTreatmentWiseDemand(filters);
        case 'HOSPITAL_WISE_REVENUE':
          return reportsService.getHospitalWiseRevenue(filters);
        case 'DOCTOR_RESPONSE_METRICS':
          return reportsService.getDoctorResponseMetrics(filters);
        case 'FUNNEL_DROP_OFFS':
          return reportsService.getFunnelDropOffs(filters);
        default:
          throw new Error('Invalid report type');
      }
    },
    enabled: !!type,
  });
  const data = rawData as any;

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const handleExport = async (format: ExportFormat) => {
    try {
      setExporting(true);
      const base64Data = await reportsService.exportReport(type!, format, filters);

      const extension = format === 'PDF' ? 'pdf' : format === 'CSV' ? 'csv' : 'xlsx';
      const filename = `${type}-${Date.now()}.${extension}`;
      const FS = FileSystem as any;
      const cacheDir = FS.cacheDirectory ?? FS.documentDirectory ?? '';
      const fileUri = `${cacheDir}${filename}`;

      // Clean base64 data (remove data URI prefix if present)
      const cleanBase64 = base64Data.includes(',')
        ? base64Data.split(',')[1]
        : base64Data;

      await FS.writeAsStringAsync(fileUri, cleanBase64, {
        encoding: (FS.EncodingType?.Base64 ?? 'base64'),
      });

      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(fileUri);
        Alert.alert('Success', 'Report exported successfully');
      } else {
        Alert.alert('Success', `Report saved: ${filename}`);
      }
    } catch (error: any) {
      Alert.alert('Export Error', error.message || 'Failed to export report');
    } finally {
      setExporting(false);
      setShowExportModal(false);
    }
  };

  if (isLoading && !data) {
    return (
      <View style={styles.center}>
        <Text style={styles.loadingText}>Loading report...</Text>
      </View>
    );
  }

  if (!data || !type) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>Report not found</Text>
      </View>
    );
  }

  const renderReportContent = () => {
    switch (type) {
      case 'COUNTRY_WISE_CASES':
        return renderCountryWiseCases(data as any);
      case 'TREATMENT_WISE_DEMAND':
        return renderTreatmentWiseDemand(data as any);
      case 'HOSPITAL_WISE_REVENUE':
        return renderHospitalWiseRevenue(data as any);
      case 'DOCTOR_RESPONSE_METRICS':
        return renderDoctorResponseMetrics(data as any);
      case 'FUNNEL_DROP_OFFS':
        return renderFunnelDropOffs(data as any);
      default:
        return null;
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>{REPORT_TITLES[type]}</Text>
            <Text style={styles.subtitle}>
              Period: {data.summary.period} • Generated: {new Date(data.summary.generatedAt).toLocaleDateString()}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.exportButton}
            onPress={() => setShowExportModal(true)}
            disabled={exporting}
          >
            <Ionicons name="download" size={20} color={colors.text.inverse} />
            <Text style={styles.exportButtonText}>Export</Text>
          </TouchableOpacity>
        </View>

        {/* Time Period Selector */}
        <View style={styles.periodSelector}>
          {(['7d', '30d', '90d', '1y'] as TimePeriod[]).map((period) => (
            <TouchableOpacity
              key={period}
              style={[
                styles.periodButton,
                timePeriod === period && styles.periodButtonActive,
              ]}
              onPress={() => setTimePeriod(period)}
            >
              <Text
                style={[
                  styles.periodButtonText,
                  timePeriod === period && styles.periodButtonTextActive,
                ]}
              >
                {period === '7d' ? '7D' : period === '30d' ? '30D' : period === '90d' ? '90D' : '1Y'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Summary Card */}
        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Summary</Text>
          <Text style={styles.summaryValue}>{data.summary.total.toLocaleString()}</Text>
          <Text style={styles.summaryLabel}>Total Records</Text>
        </View>

        {/* Report Content */}
        {renderReportContent()}
      </ScrollView>

      {/* Export Modal */}
      <Modal visible={showExportModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Export Report</Text>
              <TouchableOpacity onPress={() => setShowExportModal(false)}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            <Text style={styles.modalLabel}>Select Format:</Text>
            <View style={styles.formatOptions}>
              {(['PDF', 'CSV', 'XLSX'] as ExportFormat[]).map((format) => (
                <TouchableOpacity
                  key={format}
                  style={[
                    styles.formatOption,
                    selectedFormat === format && styles.formatOptionSelected,
                  ]}
                  onPress={() => setSelectedFormat(format)}
                >
                  <Ionicons
                    name={format === 'PDF' ? 'document' : 'document-text'}
                    size={24}
                    color={selectedFormat === format ? colors.text.inverse : colors.text.primary}
                  />
                  <Text
                    style={[
                      styles.formatOptionText,
                      selectedFormat === format && styles.formatOptionTextSelected,
                    ]}
                  >
                    {format}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonSecondary]}
                onPress={() => setShowExportModal(false)}
              >
                <Text style={styles.modalButtonTextSecondary}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonPrimary]}
                onPress={() => handleExport(selectedFormat)}
                disabled={exporting}
              >
                <Text style={styles.modalButtonTextPrimary}>
                  {exporting ? 'Exporting...' : 'Export'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

// Render functions for each report type
const renderCountryWiseCases = (data: { report: CountryWiseCasesReport[]; summary: any }) => {
  const chartData = data.report.slice(0, 10).map((item) => ({
    label: item.country.substring(0, 3).toUpperCase(),
    value: item.totalCases,
  }));

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Country-wise Cases</Text>
      {chartData.length > 0 && (
        <View style={styles.chartCard}>
          <BarChart data={chartData} height={200} color={colors.primary.DEFAULT} />
        </View>
      )}
      <View style={styles.table}>
        {data.report.map((item, index) => (
          <View key={index} style={styles.tableRow}>
            <View style={styles.tableCell}>
              <Text style={styles.tableCellLabel}>{item.country}</Text>
            </View>
            <View style={styles.tableCell}>
              <Text style={styles.tableCellValue}>{item.totalCases}</Text>
              <Text style={styles.tableCellSubtext}>Cases</Text>
            </View>
            <View style={styles.tableCell}>
              <Text style={styles.tableCellValue}>${(item.revenue / 1000).toFixed(0)}K</Text>
              <Text style={styles.tableCellSubtext}>Revenue</Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
};

const renderTreatmentWiseDemand = (data: { report: TreatmentWiseDemandReport[]; summary: any }) => {
  const chartData = data.report.slice(0, 10).map((item) => ({
    label: item.treatmentType.substring(0, 8),
    value: item.totalRequests,
  }));

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Treatment-wise Demand</Text>
      {chartData.length > 0 && (
        <View style={styles.chartCard}>
          <BarChart data={chartData} height={200} color={colors.status.info} />
        </View>
      )}
      <View style={styles.table}>
        {data.report.map((item, index) => (
          <View key={index} style={styles.tableRow}>
            <View style={[styles.tableCell, { flex: 2 }]}>
              <Text style={styles.tableCellLabel}>{item.treatmentType}</Text>
              <View style={styles.trendBadge}>
                <Ionicons
                  name={item.trend === 'up' ? 'trending-up' : item.trend === 'down' ? 'trending-down' : 'remove'}
                  size={12}
                  color={item.trend === 'up' ? colors.status.success : item.trend === 'down' ? colors.status.error : colors.text.secondary}
                />
                <Text style={[styles.trendText, {
                  color: item.trend === 'up' ? colors.status.success : item.trend === 'down' ? colors.status.error : colors.text.secondary
                }]}>
                  {item.percentageChange > 0 ? '+' : ''}{item.percentageChange.toFixed(1)}%
                </Text>
              </View>
            </View>
            <View style={styles.tableCell}>
              <Text style={styles.tableCellValue}>{item.conversionRate.toFixed(1)}%</Text>
              <Text style={styles.tableCellSubtext}>Conversion</Text>
            </View>
            <View style={styles.tableCell}>
              <Text style={styles.tableCellValue}>${(item.totalRevenue / 1000).toFixed(0)}K</Text>
              <Text style={styles.tableCellSubtext}>Revenue</Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
};

const renderHospitalWiseRevenue = (data: { report: HospitalWiseRevenueReport[]; summary: any }) => {
  const chartData = data.report.slice(0, 10).map((item) => ({
    label: item.hospitalName.substring(0, 6),
    value: item.totalRevenue,
  }));

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Hospital-wise Revenue</Text>
      {chartData.length > 0 && (
        <View style={styles.chartCard}>
          <BarChart data={chartData} height={200} color={colors.status.success} />
        </View>
      )}
      <View style={styles.table}>
        {data.report.map((item, index) => (
          <View key={index} style={styles.reportCard}>
            <View style={styles.reportCardHeader}>
              <Text style={styles.reportCardTitle}>{item.hospitalName}</Text>
              <View style={[styles.growthBadge, {
                backgroundColor: item.revenueGrowth >= 0 ? colors.status.success + '20' : colors.status.error + '20'
              }]}>
                <Text style={[styles.growthText, {
                  color: item.revenueGrowth >= 0 ? colors.status.success : colors.status.error
                }]}>
                  {item.revenueGrowth >= 0 ? '+' : ''}{item.revenueGrowth.toFixed(1)}%
                </Text>
              </View>
            </View>
            <View style={styles.reportCardStats}>
              <View style={styles.reportCardStat}>
                <Text style={styles.reportCardStatValue}>${(item.totalRevenue / 1000).toFixed(0)}K</Text>
                <Text style={styles.reportCardStatLabel}>Revenue</Text>
              </View>
              <View style={styles.reportCardStat}>
                <Text style={styles.reportCardStatValue}>{item.totalCases}</Text>
                <Text style={styles.reportCardStatLabel}>Cases</Text>
              </View>
              <View style={styles.reportCardStat}>
                <Text style={styles.reportCardStatValue}>${(item.avgCaseValue / 1000).toFixed(0)}K</Text>
                <Text style={styles.reportCardStatLabel}>Avg Case</Text>
              </View>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
};

const renderDoctorResponseMetrics = (data: { report: DoctorResponseMetricsReport[]; summary: any }) => {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Doctor Response Metrics</Text>
      <View style={styles.table}>
        {data.report.map((item, index) => (
          <View key={index} style={styles.reportCard}>
            <View style={styles.reportCardHeader}>
              <View>
                <Text style={styles.reportCardTitle}>{item.doctorName}</Text>
                <Text style={styles.reportCardSubtitle}>{item.specialization} • {item.hospitalName}</Text>
              </View>
            </View>
            <View style={styles.reportCardStats}>
              <View style={styles.reportCardStat}>
                <Text style={styles.reportCardStatValue}>{item.avgResponseTime.toFixed(1)}h</Text>
                <Text style={styles.reportCardStatLabel}>Avg Response</Text>
              </View>
              <View style={styles.reportCardStat}>
                <Text style={styles.reportCardStatValue}>{item.revisionRate.toFixed(1)}%</Text>
                <Text style={styles.reportCardStatLabel}>Revision Rate</Text>
              </View>
              <View style={styles.reportCardStat}>
                <Text style={styles.reportCardStatValue}>{item.onTimeRate.toFixed(1)}%</Text>
                <Text style={styles.reportCardStatLabel}>On Time</Text>
              </View>
              <View style={styles.reportCardStat}>
                <Ionicons name="star" size={16} color={colors.secondary.DEFAULT} />
                <Text style={styles.reportCardStatValue}>{item.averageRating.toFixed(1)}</Text>
                <Text style={styles.reportCardStatLabel}>Rating</Text>
              </View>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
};

const renderFunnelDropOffs = (data: { report: FunnelDropOffReport[]; summary: any }) => {
  const chartData = data.report.map((item) => ({
    label: item.stage.substring(0, 6),
    value: item.dropOffRate,
  }));

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Funnel Drop-offs</Text>
      {chartData.length > 0 && (
        <View style={styles.chartCard}>
          <BarChart data={chartData} height={200} color={colors.status.warning} />
        </View>
      )}
      <View style={styles.table}>
        {data.report.map((item, index) => (
          <View key={index} style={styles.reportCard}>
            <View style={styles.reportCardHeader}>
              <Text style={styles.reportCardTitle}>{item.stage}</Text>
              <View style={[styles.dropOffBadge, {
                backgroundColor: item.dropOffRate > 20 ? colors.status.error + '20' :
                  item.dropOffRate > 10 ? colors.status.warning + '20' :
                    colors.status.success + '20'
              }]}>
                <Text style={[styles.dropOffText, {
                  color: item.dropOffRate > 20 ? colors.status.error :
                    item.dropOffRate > 10 ? colors.status.warning :
                      colors.status.success
                }]}>
                  {item.dropOffRate.toFixed(1)}%
                </Text>
              </View>
            </View>
            <View style={styles.reportCardStats}>
              <View style={styles.reportCardStat}>
                <Text style={styles.reportCardStatValue}>{item.entered}</Text>
                <Text style={styles.reportCardStatLabel}>Entered</Text>
              </View>
              <View style={styles.reportCardStat}>
                <Text style={styles.reportCardStatValue}>{item.completed}</Text>
                <Text style={styles.reportCardStatLabel}>Completed</Text>
              </View>
              <View style={styles.reportCardStat}>
                <Text style={styles.reportCardStatValue}>{item.dropped}</Text>
                <Text style={styles.reportCardStatLabel}>Dropped</Text>
              </View>
              <View style={styles.reportCardStat}>
                <Text style={styles.reportCardStatValue}>{item.avgTimeInStage.toFixed(1)}h</Text>
                <Text style={styles.reportCardStatLabel}>Avg Time</Text>
              </View>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  scrollView: {
    flex: 1,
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.m,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  title: {
    fontSize: typography.fontSize['2xl'],
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  exportButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary.DEFAULT,
    paddingHorizontal: spacing.m,
    paddingVertical: spacing.s,
    borderRadius: 8,
    gap: spacing.xs,
  },
  exportButtonText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.inverse,
  },
  periodSelector: {
    flexDirection: 'row',
    padding: spacing.m,
    gap: spacing.s,
  },
  periodButton: {
    flex: 1,
    paddingVertical: spacing.s,
    paddingHorizontal: spacing.m,
    borderRadius: 8,
    backgroundColor: colors.background.secondary,
    borderWidth: 1,
    borderColor: colors.border.light,
    alignItems: 'center',
  },
  periodButtonActive: {
    backgroundColor: colors.primary.DEFAULT,
    borderColor: colors.primary.DEFAULT,
  },
  periodButtonText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.secondary,
  },
  periodButtonTextActive: {
    color: colors.text.inverse,
  },
  summaryCard: {
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    padding: spacing.m,
    margin: spacing.m,
    alignItems: 'center',
    ...shadows.md,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  summaryTitle: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  summaryValue: {
    fontSize: typography.fontSize['3xl'],
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  summaryLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.text.tertiary,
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
  chartCard: {
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    padding: spacing.m,
    marginBottom: spacing.m,
    ...shadows.md,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  table: {
    gap: spacing.m,
  },
  tableRow: {
    flexDirection: 'row',
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    padding: spacing.m,
    ...shadows.md,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  tableCell: {
    flex: 1,
  },
  tableCellLabel: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  tableCellValue: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  tableCellSubtext: {
    fontSize: typography.fontSize.xs,
    color: colors.text.tertiary,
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
  reportCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.m,
  },
  reportCardTitle: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  reportCardSubtitle: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginTop: spacing.xs,
  },
  reportCardStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: spacing.m,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  reportCardStat: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  reportCardStatValue: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  reportCardStatLabel: {
    fontSize: typography.fontSize.xs,
    color: colors.text.tertiary,
  },
  trendBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  trendText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.medium,
  },
  growthBadge: {
    paddingHorizontal: spacing.s,
    paddingVertical: spacing.xs,
    borderRadius: 8,
  },
  growthText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.bold,
  },
  dropOffBadge: {
    paddingHorizontal: spacing.s,
    paddingVertical: spacing.xs,
    borderRadius: 8,
  },
  dropOffText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.bold,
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
    marginBottom: spacing.m,
  },
  formatOptions: {
    flexDirection: 'row',
    gap: spacing.m,
    marginBottom: spacing.m,
  },
  formatOption: {
    flex: 1,
    alignItems: 'center',
    padding: spacing.m,
    borderRadius: 12,
    backgroundColor: colors.background.primary,
    borderWidth: 2,
    borderColor: colors.border.light,
    gap: spacing.s,
  },
  formatOptionSelected: {
    backgroundColor: colors.primary.DEFAULT,
    borderColor: colors.primary.DEFAULT,
  },
  formatOptionText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.primary,
  },
  formatOptionTextSelected: {
    color: colors.text.inverse,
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
