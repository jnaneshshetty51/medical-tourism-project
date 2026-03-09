/**
 * Hospital App - Analytics Dashboard Screen
 */

import { View, Text, StyleSheet, ScrollView, RefreshControl, TouchableOpacity, Modal, Alert, Share, ActivityIndicator } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { analyticsService, TimePeriod } from '../../services/api/analytics';
import { Ionicons } from '@expo/vector-icons';
import { useState, useMemo } from 'react';
import { colors, spacing, typography, shadows } from '../../theme';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { BarChart, LineChart } from '../../components/charts';

// Loading Skeleton Component
const LoadingSkeleton = () => (
  <View style={styles.skeletonContainer}>
    <View style={styles.skeletonHeader} />
    <View style={styles.skeletonChart} />
    <View style={styles.skeletonMetrics}>
      <View style={styles.skeletonMetric} />
      <View style={styles.skeletonMetric} />
      <View style={styles.skeletonMetric} />
      <View style={styles.skeletonMetric} />
    </View>
  </View>
);

// Empty State Component
const EmptyState = ({ message, icon }: { message: string; icon?: string }) => (
  <View style={styles.emptyState}>
    <Ionicons
      name={icon as any || "bar-chart-outline"}
      size={64}
      color={colors.gray[300]}
    />
    <Text style={styles.emptyStateText}>{message}</Text>
  </View>
);

export default function AnalyticsScreen() {
  const [refreshing, setRefreshing] = useState(false);
  const [timePeriod, setTimePeriod] = useState<TimePeriod>('30d');
  const [showPeriodModal, setShowPeriodModal] = useState(false);
  const [exporting, setExporting] = useState(false);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['hospital-analytics', timePeriod],
    queryFn: () => analyticsService.getAnalytics({ period: timePeriod }),
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const handleExport = async (format: 'pdf' | 'csv' | 'excel' = 'pdf') => {
    try {
      setExporting(true);
      const blob = await analyticsService.exportReport({ period: timePeriod, format });

      // For mobile, we'll use the Share API
      const FS = FileSystem as any;
      const fileUri = `${FS.cacheDirectory ?? FS.documentDirectory ?? ''}analytics-report.${format === 'pdf' ? 'pdf' : format === 'csv' ? 'csv' : 'xlsx'}`;
      await FS.writeAsStringAsync(fileUri, blob as any, { encoding: FS.EncodingType?.Base64 ?? 'base64' });

      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(fileUri);
      } else {
        await Share.share({
          message: `Analytics Report - ${timePeriod}`,
          url: fileUri,
        });
      }
    } catch (error: any) {
      Alert.alert('Export Error', error.message || 'Failed to export report');
    } finally {
      setExporting(false);
    }
  };

  // Prepare chart data
  const revenueChartData = useMemo(() => {
    if (!data?.revenue?.monthly) return [];
    return data.revenue.monthly.slice(-12).map(item => ({
      label: item.month.substring(0, 3),
      value: item.value,
    }));
  }, [data?.revenue?.monthly]);

  const satisfactionTrendData = useMemo(() => {
    if (!data?.satisfaction?.trend) return [];
    return data.satisfaction.trend.slice(-12).map(item => ({
      label: item.date.substring(5, 10),
      value: item.rating,
    }));
  }, [data?.satisfaction?.trend]);

  const caseCompletionData = useMemo(() => {
    if (!data?.cases?.completionTrend) return [];
    return data.cases.completionTrend.slice(-12).map(item => ({
      label: item.date.substring(5, 10),
      value: item.completed,
    }));
  }, [data?.cases?.completionTrend]);

  const treatmentBreakdownData = useMemo(() => {
    if (!data?.demographics?.treatments) return [];
    return data.demographics.treatments.slice(0, 8).map(item => ({
      label: item.name.length > 10 ? item.name.substring(0, 10) + '...' : item.name,
      value: item.value,
    }));
  }, [data?.demographics?.treatments]);

  const countryBreakdownData = useMemo(() => {
    if (!data?.demographics?.countries) return [];
    return data.demographics.countries.slice(0, 5).map(item => ({
      label: item.name,
      value: item.value,
    }));
  }, [data?.demographics?.countries]);

  if (isLoading && !data) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <View style={styles.periodButton}>
            <ActivityIndicator size="small" color={colors.primary.DEFAULT} />
          </View>
        </View>
        <ScrollView>
          <LoadingSkeleton />
          <LoadingSkeleton />
          <LoadingSkeleton />
        </ScrollView>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.periodButton}
            onPress={() => setShowPeriodModal(true)}
          >
            <Ionicons name="calendar" size={18} color={colors.primary.DEFAULT} />
            <Text style={styles.periodText}>{timePeriod.toUpperCase()}</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.center}>
          <Ionicons name="alert-circle" size={64} color={colors.status.error} />
          <Text style={styles.error}>Error loading analytics</Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={() => refetch()}
          >
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header with Filters and Export */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.periodButton}
          onPress={() => setShowPeriodModal(true)}
        >
          <Ionicons name="calendar" size={18} color={colors.primary.DEFAULT} />
          <Text style={styles.periodText}>{timePeriod.toUpperCase()}</Text>
          <Ionicons name="chevron-down" size={16} color={colors.text.secondary} />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.exportButton}
          onPress={() => {
            Alert.alert(
              'Export Report',
              'Choose export format',
              [
                { text: 'PDF', onPress: () => handleExport('pdf') },
                { text: 'CSV', onPress: () => handleExport('csv') },
                { text: 'Excel', onPress: () => handleExport('excel') },
                { text: 'Cancel', style: 'cancel' },
              ]
            );
          }}
          disabled={exporting}
        >
          <Ionicons name="download" size={20} color={colors.primary.DEFAULT} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {data && (
          <>
            {/* Engagement & Responsiveness */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Engagement</Text>
              </View>
              <View style={styles.metricsGrid}>
                <View style={[styles.metricCard, { backgroundColor: colors.primary.subtle }]}>
                  <Ionicons name="chatbubbles" size={24} color={colors.primary.DEFAULT} />
                  <Text style={[styles.metricNumber, { color: colors.primary.DEFAULT }]}>
                    {data.averageResponseTime}h
                  </Text>
                  <Text style={styles.metricLabel}>Avg Response Time</Text>
                </View>
                <View style={styles.metricCard}>
                  <Ionicons name="people" size={24} color={colors.secondary.DEFAULT} />
                  <Text style={styles.metricNumber}>{data.demographics.countries.reduce((acc, curr) => acc + curr.value, 0)}</Text>
                  <Text style={styles.metricLabel}>Total Patients</Text>
                </View>
              </View>
            </View>
            {/* Revenue Section */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Revenue</Text>
                <View style={styles.revenueBadge}>
                  <Ionicons name="cash" size={16} color={colors.status.success} />
                  <Text style={styles.revenueTotal}>
                    ${data.revenue?.total?.toLocaleString() || 0}
                  </Text>
                </View>
              </View>

              {revenueChartData.length > 0 ? (
                <View style={styles.chartSection}>
                  <Text style={styles.chartTitle}>Monthly Revenue Trend</Text>
                  <BarChart data={revenueChartData} color={colors.status.success} showValues={true} />
                </View>
              ) : (
                <EmptyState message="No revenue data available" icon="cash-outline" />
              )}

              {data.revenue?.byTreatment && data.revenue.byTreatment.length > 0 && (
                <View style={styles.treatmentRevenue}>
                  <Text style={styles.subSectionTitle}>Revenue by Treatment</Text>
                  {data.revenue.byTreatment.slice(0, 5).map((item, index) => (
                    <View key={index} style={styles.revenueRow}>
                      <Text style={styles.revenueLabel}>{item.treatment}</Text>
                      <Text style={styles.revenueValue}>${item.value.toLocaleString()}</Text>
                    </View>
                  ))}
                </View>
              )}
            </View>

            {/* Case Completion Metrics */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Case Completion</Text>
                <View style={styles.metricBadge}>
                  <Text style={styles.metricValue}>
                    {data.cases?.completionRate?.toFixed(1) || 0}%
                  </Text>
                </View>
              </View>

              <View style={styles.metricsGrid}>
                <View style={styles.metricCard}>
                  <Ionicons name="checkmark-circle" size={24} color={colors.status.success} />
                  <Text style={styles.metricNumber}>{data.cases?.completed || 0}</Text>
                  <Text style={styles.metricLabel}>Completed</Text>
                </View>
                <View style={styles.metricCard}>
                  <Ionicons name="time" size={24} color={colors.secondary.DEFAULT} />
                  <Text style={styles.metricNumber}>{data.cases?.inProgress || 0}</Text>
                  <Text style={styles.metricLabel}>In Progress</Text>
                </View>
                <View style={styles.metricCard}>
                  <Ionicons name="hourglass" size={24} color={colors.status.warning} />
                  <Text style={styles.metricNumber}>{data.cases?.pending || 0}</Text>
                  <Text style={styles.metricLabel}>Pending</Text>
                </View>
                <View style={styles.metricCard}>
                  <Ionicons name="close-circle" size={24} color={colors.status.error} />
                  <Text style={styles.metricNumber}>{data.cases?.cancelled || 0}</Text>
                  <Text style={styles.metricLabel}>Cancelled</Text>
                </View>
              </View>

              {caseCompletionData.length > 0 ? (
                <View style={styles.chartSection}>
                  <Text style={styles.chartTitle}>Completion Trend</Text>
                  <LineChart data={caseCompletionData} color={colors.status.success} showValues={true} />
                </View>
              ) : (
                <EmptyState message="No completion data available" icon="checkmark-circle-outline" />
              )}

              {data.cases?.averageCompletionTime && (
                <View style={styles.infoCard}>
                  <Ionicons name="time-outline" size={20} color={colors.text.secondary} />
                  <Text style={styles.infoText}>
                    Average Completion Time: {data.cases.averageCompletionTime} days
                  </Text>
                </View>
              )}
            </View>

            {/* Patient Satisfaction Trends */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Patient Satisfaction</Text>
                <View style={styles.satisfactionBadge}>
                  <Ionicons name="star" size={16} color={colors.secondary.DEFAULT} />
                  <Text style={styles.satisfactionRating}>
                    {data.satisfaction?.average?.toFixed(1) || 0}/5.0
                  </Text>
                </View>
              </View>

              {satisfactionTrendData.length > 0 ? (
                <View style={styles.chartSection}>
                  <Text style={styles.chartTitle}>Satisfaction Trend</Text>
                  <LineChart data={satisfactionTrendData} color={colors.secondary.DEFAULT} showValues={true} />
                </View>
              ) : (
                <EmptyState message="No satisfaction data available" icon="star-outline" />
              )}

              {data.satisfaction?.byTreatment && data.satisfaction.byTreatment.length > 0 && (
                <View style={styles.treatmentSatisfaction}>
                  <Text style={styles.subSectionTitle}>Satisfaction by Treatment</Text>
                  {data.satisfaction.byTreatment.slice(0, 5).map((item, index) => (
                    <View key={index} style={styles.satisfactionRow}>
                      <Text style={styles.satisfactionLabel}>{item.treatment}</Text>
                      <View style={styles.ratingContainer}>
                        <Ionicons name="star" size={14} color={colors.secondary.DEFAULT} />
                        <Text style={styles.ratingText}>
                          {item.rating.toFixed(1)} ({item.count} reviews)
                        </Text>
                      </View>
                    </View>
                  ))}
                </View>
              )}
            </View>

            {/* Doctor Performance */}
            {data.doctorPerformance && data.doctorPerformance.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Doctor Performance</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  {data.doctorPerformance.slice(0, 10).map((doctor, index) => (
                    <View key={index} style={styles.doctorCard}>
                      <Text style={styles.doctorName} numberOfLines={1}>
                        {doctor.doctorName}
                      </Text>
                      <View style={styles.doctorMetrics}>
                        <View style={styles.doctorMetric}>
                          <Text style={styles.doctorMetricValue}>{doctor.totalCases}</Text>
                          <Text style={styles.doctorMetricLabel}>Cases</Text>
                        </View>
                        <View style={styles.doctorMetric}>
                          <Text style={styles.doctorMetricValue}>
                            {doctor.completionRate.toFixed(0)}%
                          </Text>
                          <Text style={styles.doctorMetricLabel}>Complete</Text>
                        </View>
                        <View style={styles.doctorMetric}>
                          <Ionicons name="star" size={14} color={colors.secondary.DEFAULT} />
                          <Text style={styles.doctorMetricValue}>
                            {doctor.averageRating.toFixed(1)}
                          </Text>
                        </View>
                      </View>
                    </View>
                  ))}
                </ScrollView>
              </View>
            )}

            {/* Treatment Type Breakdown */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Treatment Type Breakdown</Text>
              {treatmentBreakdownData.length > 0 ? (
                <View style={styles.chartSection}>
                  <BarChart data={treatmentBreakdownData} color={colors.primary.DEFAULT} showValues={true} />
                </View>
              ) : (
                <EmptyState message="No treatment data available" icon="medical-outline" />
              )}
              <View style={styles.treatmentList}>
                {data.demographics?.treatments?.slice(0, 10).map((item, index) => (
                  <View key={index} style={styles.treatmentItem}>
                    <Text style={styles.treatmentName}>{item.name}</Text>
                    <View style={styles.treatmentBar}>
                      <View
                        style={[
                          styles.treatmentBarFill,
                          {
                            width: `${(item.value / (data.demographics.treatments[0]?.value || 1)) * 100}%`,
                          },
                        ]}
                      />
                    </View>
                    <Text style={styles.treatmentValue}>{item.value}</Text>
                  </View>
                ))}
              </View>
            </View>

            {/* Quote Analytics */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Quote Analytics</Text>
              <View style={styles.metricsGrid}>
                <View style={styles.statCard}>
                  <Ionicons name="document-text" size={32} color={colors.primary.DEFAULT} />
                  <Text style={styles.statNumber}>{data.quotes?.total || 0}</Text>
                  <Text style={styles.statLabel}>Total Quotes</Text>
                </View>
                <View style={styles.statCard}>
                  <Ionicons name="checkmark-circle" size={32} color={colors.status.success} />
                  <Text style={styles.statNumber}>{data.quotes?.accepted || 0}</Text>
                  <Text style={styles.statLabel}>Accepted</Text>
                </View>
                <View style={styles.statCard}>
                  <Ionicons name="time" size={32} color={colors.status.warning} />
                  <Text style={styles.statNumber}>{data.quotes?.pending || 0}</Text>
                  <Text style={styles.statLabel}>Pending</Text>
                </View>
                <View style={styles.statCard}>
                  <Ionicons name="trending-up" size={32} color={colors.primary.DEFAULT} />
                  <Text style={styles.statNumber}>
                    {data.quotes?.conversionRate?.toFixed(1) || 0}%
                  </Text>
                  <Text style={styles.statLabel}>Conversion</Text>
                </View>
              </View>
            </View>
          </>
        )}
      </ScrollView>

      {/* Time Period Modal */}
      <Modal
        visible={showPeriodModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowPeriodModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Time Period</Text>
              <TouchableOpacity onPress={() => setShowPeriodModal(false)}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            <View style={styles.periodOptions}>
              {(['7d', '30d', '90d', 'all'] as TimePeriod[]).map((period) => (
                <TouchableOpacity
                  key={period}
                  style={[
                    styles.periodOption,
                    timePeriod === period && styles.periodOptionActive,
                  ]}
                  onPress={() => {
                    setTimePeriod(period);
                    setShowPeriodModal(false);
                  }}
                >
                  <Text
                    style={[
                      styles.periodOptionText,
                      timePeriod === period && styles.periodOptionTextActive,
                    ]}
                  >
                    {period === '7d' ? 'Last 7 Days' : period === '30d' ? 'Last 30 Days' : period === '90d' ? 'Last 90 Days' : 'All Time'}
                  </Text>
                  {timePeriod === period && (
                    <Ionicons name="checkmark" size={20} color="#fff" />
                  )}
                </TouchableOpacity>
              ))}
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
    marginTop: spacing.base,
    textAlign: 'center',
  },
  retryButton: {
    marginTop: spacing.base,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    backgroundColor: colors.primary.DEFAULT,
    borderRadius: 12,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
  },
  skeletonContainer: {
    backgroundColor: colors.background.primary,
    marginTop: spacing.md,
    padding: spacing.base,
    borderRadius: 16,
    marginHorizontal: spacing.base,
  },
  skeletonHeader: {
    height: 24,
    backgroundColor: colors.gray[200],
    borderRadius: 8,
    marginBottom: spacing.base,
  },
  skeletonChart: {
    height: 200,
    backgroundColor: colors.gray[200],
    borderRadius: 12,
    marginBottom: spacing.base,
  },
  skeletonMetrics: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  skeletonMetric: {
    flex: 1,
    minWidth: '45%',
    height: 80,
    backgroundColor: colors.gray[200],
    borderRadius: 12,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing['3xl'],
  },
  emptyStateText: {
    fontSize: typography.fontSize.base,
    color: colors.text.tertiary,
    marginTop: spacing.base,
    textAlign: 'center',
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
  periodButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    backgroundColor: colors.background.secondary,
    borderRadius: 20,
  },
  periodText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
    color: colors.primary.DEFAULT,
  },
  exportButton: {
    padding: spacing.sm,
  },
  scrollView: {
    flex: 1,
  },
  section: {
    backgroundColor: colors.background.primary,
    marginTop: spacing.md,
    padding: spacing.base,
    borderRadius: 16,
    marginHorizontal: spacing.base,
    ...shadows.sm,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.base,
  },
  sectionTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  subSectionTitle: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    marginTop: spacing.base,
    marginBottom: spacing.sm,
  },
  revenueBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    backgroundColor: colors.status.success + '20',
    borderRadius: 12,
  },
  revenueTotal: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.bold,
    color: colors.status.success,
  },
  metricBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    backgroundColor: colors.primary.subtle,
    borderRadius: 12,
  },
  metricValue: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary.DEFAULT,
  },
  satisfactionBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    backgroundColor: colors.secondary.subtle,
    borderRadius: 12,
  },
  satisfactionRating: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.bold,
    color: colors.secondary.DEFAULT,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.base,
  },
  metricCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: colors.background.secondary,
    padding: spacing.base,
    borderRadius: 12,
    alignItems: 'center',
    gap: spacing.xs,
  },
  metricNumber: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  metricLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    textAlign: 'center',
  },
  chartSection: {
    marginTop: spacing.base,
    marginBottom: spacing.sm,
  },
  chartTitle: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginBottom: spacing.sm,
  },
  chartContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
    height: 200,
    paddingVertical: spacing.sm,
  },
  barWrapper: {
    flex: 1,
    alignItems: 'center',
    gap: spacing.xs,
  },
  barContainer: {
    flex: 1,
    width: '80%',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  bar: {
    width: '100%',
    borderRadius: 4,
    minHeight: 4,
  },
  chartLabel: {
    fontSize: typography.fontSize.xs,
    color: colors.text.secondary,
    textAlign: 'center',
  },
  chartValue: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.primary,
  },
  lineChartContainer: {
    height: 200,
    marginVertical: spacing.sm,
  },
  lineChart: {
    position: 'relative',
    marginBottom: spacing.base,
  },
  lineChartPointContainer: {
    position: 'absolute',
    width: '100%',
    height: '100%',
  },
  lineSegment: {
    position: 'absolute',
    transformOrigin: 'left center',
  },
  linePoint: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginLeft: -4,
  },
  linePointValue: {
    marginLeft: -20,
    width: 40,
    alignItems: 'center',
  },
  linePointValueText: {
    fontSize: typography.fontSize.xs,
    color: colors.text.secondary,
    fontWeight: typography.fontWeight.medium,
  },
  lineChartLabels: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: spacing.xs,
  },
  lineChartLabel: {
    fontSize: typography.fontSize.xs,
    color: colors.text.secondary,
    flex: 1,
    textAlign: 'center',
  },
  treatmentRevenue: {
    marginTop: spacing.base,
  },
  revenueRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  revenueLabel: {
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
    flex: 1,
  },
  revenueValue: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.status.success,
  },
  treatmentSatisfaction: {
    marginTop: spacing.base,
  },
  satisfactionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  satisfactionLabel: {
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
    flex: 1,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  ratingText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.base,
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    marginTop: spacing.sm,
  },
  infoText: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
    flex: 1,
  },
  doctorCard: {
    width: 160,
    backgroundColor: colors.background.secondary,
    padding: spacing.base,
    borderRadius: 12,
    marginRight: spacing.sm,
    gap: spacing.sm,
  },
  doctorName: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
  },
  doctorMetrics: {
    gap: spacing.xs,
  },
  doctorMetric: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  doctorMetricValue: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.primary,
  },
  doctorMetricLabel: {
    fontSize: typography.fontSize.xs,
    color: colors.text.secondary,
  },
  treatmentList: {
    marginTop: spacing.base,
  },
  treatmentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    gap: spacing.sm,
  },
  treatmentName: {
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
    minWidth: 120,
  },
  treatmentBar: {
    flex: 1,
    height: 8,
    backgroundColor: colors.background.secondary,
    borderRadius: 4,
    overflow: 'hidden',
  },
  treatmentBarFill: {
    height: '100%',
    backgroundColor: colors.primary.DEFAULT,
    borderRadius: 4,
  },
  treatmentValue: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.primary,
    minWidth: 40,
    textAlign: 'right',
  },
  statCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: colors.background.secondary,
    padding: spacing.base,
    borderRadius: 12,
    alignItems: 'center',
    gap: spacing.xs,
  },
  statNumber: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary.DEFAULT,
    marginTop: spacing.xs,
  },
  statLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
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
    paddingBottom: spacing.xl,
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
  periodOptions: {
    padding: spacing.base,
  },
  periodOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.base,
    borderRadius: 12,
    marginBottom: spacing.sm,
    backgroundColor: colors.background.secondary,
  },
  periodOptionActive: {
    backgroundColor: colors.primary.DEFAULT,
  },
  periodOptionText: {
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
  },
  periodOptionTextActive: {
    color: '#fff',
    fontWeight: typography.fontWeight.semibold,
  },
});
