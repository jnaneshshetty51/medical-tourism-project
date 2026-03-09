/**
 * Hospital App - Quality Metrics Screen
 */

import { View, Text, StyleSheet, FlatList, RefreshControl, TouchableOpacity, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { qualityService } from '@/services/api/quality';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { colors, spacing, typography, shadows } from '@/theme';
import { Button } from '@medical-tourism-project/mobile-shared';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';

type ViewMode = 'overview' | 'trends' | 'benchmarks';

export default function QualityMetricsScreen() {
  const [refreshing, setRefreshing] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>('overview');
  const [exporting, setExporting] = useState(false);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['hospital-quality-metrics'],
    queryFn: async () => {
      const [metrics, incidents] = await Promise.all([
        qualityService.getMetrics({ includeTrends: true, includeBenchmarks: true }),
        qualityService.getIncidents(),
      ]);
      return { ...metrics, incidents };
    },
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const handleExport = async (format: 'pdf' | 'csv' | 'excel' = 'pdf') => {
    try {
      setExporting(true);
      const blob = await qualityService.exportReport({ format });

      // Convert blob to base64 for React Native
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64data = reader.result as string;
        const filename = `quality-metrics-${new Date().toISOString().split('T')[0]}.${format === 'excel' ? 'xlsx' : format}`;
        const FS = FileSystem as any;
        const fileUri = `${FS.documentDirectory ?? FS.cacheDirectory ?? ''}${filename}`;

        await FS.writeAsStringAsync(fileUri, base64data.split(',')[1], {
          encoding: FS.EncodingType?.Base64 ?? 'base64',
        });

        if (await Sharing.isAvailableAsync()) {
          await Sharing.shareAsync(fileUri);
        } else {
          Alert.alert('Success', `Report exported to ${filename}`);
        }
        setExporting(false);
      };
      reader.readAsDataURL(blob);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to export report');
      setExporting(false);
    }
  };

  // Chart component for bar charts
  const BarChart = ({ data, maxValue, color }: { data: Array<{ label: string; value: number }>; maxValue: number; color: string }) => {
    return (
      <View style={styles.chartContainer}>
        {data.map((item, index) => {
          const height = maxValue > 0 ? (item.value / maxValue) * 100 : 0;
          return (
            <View key={index} style={styles.chartBar}>
              <View style={styles.chartBarContainer}>
                <View style={[styles.chartBarFill, { height: `${height}%`, backgroundColor: color }]} />
              </View>
              <Text style={styles.chartLabel} numberOfLines={1}>{item.label}</Text>
              <Text style={styles.chartValue}>{item.value.toFixed(1)}</Text>
            </View>
          );
        })}
      </View>
    );
  };

  // Line chart component for trends
  const LineChart = ({ data, maxValue, color }: { data: Array<{ period: string; value: number }>; maxValue: number; color: string }) => {
    const points = data.map((item, index) => {
      const x = (index / (data.length - 1 || 1)) * 100;
      const y = maxValue > 0 ? 100 - (item.value / maxValue) * 100 : 50;
      return { x, y };
    });

    return (
      <View style={styles.lineChartContainer}>
        <View style={styles.lineChart}>
          {points.map((point, index) => (
            <View
              key={index}
              style={[
                styles.linePoint,
                { left: `${point.x}%`, top: `${point.y}%`, backgroundColor: color },
              ]}
            />
          ))}
          {points.map((point, index) => {
            if (index < points.length - 1) {
              const nextPoint = points[index + 1];
              const dx = nextPoint.x - point.x;
              const dy = nextPoint.y - point.y;
              const length = Math.sqrt(dx * dx + dy * dy);
              const angle = Math.atan2(dy, dx) * (180 / Math.PI);
              return (
                <View
                  key={`line-${index}`}
                  style={[
                    styles.lineSegment,
                    {
                      left: `${point.x}%`,
                      top: `${point.y}%`,
                      width: `${length}%`,
                      transform: [{ rotate: `${angle}deg` }],
                      backgroundColor: color,
                    },
                  ]}
                />
              );
            }
            return null;
          })}
        </View>
        <View style={styles.lineChartLabels}>
          {data.map((item, index) => (
            <Text key={index} style={styles.lineChartLabel} numberOfLines={1}>
              {new Date(item.period).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            </Text>
          ))}
        </View>
      </View>
    );
  };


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
        <Text style={styles.error}>Error loading quality metrics</Text>
      </View>
    );
  }

  // Prepare chart data
  const treatmentChartData = data?.metrics.map((m) => ({
    label: m.treatmentType.substring(0, 10),
    value: m.successRate,
  })) || [];

  const maxSuccessRate = Math.max(...(data?.metrics.map((m) => m.successRate) || [0]), 100);

  return (
    <View style={styles.container}>
      {/* Header with View Mode Tabs and Export */}
      <View style={styles.header}>
        <View style={styles.viewModeTabs}>
          <TouchableOpacity
            style={[styles.viewModeTab, viewMode === 'overview' && styles.viewModeTabActive]}
            onPress={() => setViewMode('overview')}
          >
            <Text style={[styles.viewModeTabText, viewMode === 'overview' && styles.viewModeTabTextActive]}>
              Overview
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.viewModeTab, viewMode === 'trends' && styles.viewModeTabActive]}
            onPress={() => setViewMode('trends')}
          >
            <Text style={[styles.viewModeTabText, viewMode === 'trends' && styles.viewModeTabTextActive]}>
              Trends
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.viewModeTab, viewMode === 'benchmarks' && styles.viewModeTabActive]}
            onPress={() => setViewMode('benchmarks')}
          >
            <Text style={[styles.viewModeTabText, viewMode === 'benchmarks' && styles.viewModeTabTextActive]}>
              Benchmarks
            </Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity
          style={styles.exportButton}
          onPress={() => {
            Alert.alert(
              'Export Report',
              'Choose export format',
              [
                { text: 'Cancel', style: 'cancel' },
                { text: 'PDF', onPress: () => handleExport('pdf') },
                { text: 'CSV', onPress: () => handleExport('csv') },
                { text: 'Excel', onPress: () => handleExport('excel') },
              ]
            );
          }}
          disabled={exporting}
        >
          <Ionicons name="download-outline" size={20} color={colors.primary.DEFAULT} />
          <Text style={styles.exportButtonText}>{exporting ? 'Exporting...' : 'Export'}</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Overview Mode */}
        {viewMode === 'overview' && (
          <>
            {data?.overall && (
              <View style={styles.overall}>
                <Text style={styles.overallTitle}>Overall Metrics</Text>
                <View style={styles.overallStats}>
                  <View style={styles.overallStat}>
                    <Text style={styles.overallValue}>{data.overall.overallSuccessRate.toFixed(1)}%</Text>
                    <Text style={styles.overallLabel}>Success Rate</Text>
                  </View>
                  <View style={styles.overallStat}>
                    <Text style={styles.overallValue}>{data.overall.averageSatisfaction.toFixed(1)}</Text>
                    <Text style={styles.overallLabel}>Avg Satisfaction</Text>
                  </View>
                  <View style={styles.overallStat}>
                    <Text style={styles.overallValue}>{data.overall.totalCases}</Text>
                    <Text style={styles.overallLabel}>Total Cases</Text>
                  </View>
                </View>
              </View>
            )}

            {/* Success Rate Chart */}
            {treatmentChartData.length > 0 && (
              <View style={styles.chartSection}>
                <Text style={styles.chartTitle}>Success Rate by Treatment Type</Text>
                <BarChart data={treatmentChartData} maxValue={maxSuccessRate} color={colors.status.success} />
              </View>
            )}

            {/* Satisfaction Chart */}
            {data?.metrics && data.metrics.length > 0 && (
              <View style={styles.chartSection}>
                <Text style={styles.chartTitle}>Satisfaction Score by Treatment</Text>
                <BarChart
                  data={data.metrics.map((m) => ({
                    label: m.treatmentType.substring(0, 10),
                    value: m.satisfactionScore,
                  }))}
                  maxValue={5}
                  color={colors.secondary.DEFAULT}
                />
              </View>
            )}

            {/* Metrics List */}
            {data?.metrics && data.metrics.length > 0 && (
              <>
                <View style={styles.metricsListHeader}>
                  <Text style={styles.sectionTitle}>Detailed Metrics</Text>
                </View>
                {data.metrics.map((item) => (
                  <View key={item.id} style={styles.metricCard}>
                    <View style={styles.metricHeader}>
                      <Text style={styles.treatmentType}>{item.treatmentType}</Text>
                      <Text style={styles.period}>
                        {new Date(item.periodStart).toLocaleDateString()} - {new Date(item.periodEnd).toLocaleDateString()}
                      </Text>
                    </View>
                    <View style={styles.metricStats}>
                      <View style={styles.statItem}>
                        <Ionicons name="checkmark-circle" size={20} color={colors.status.success} />
                        <Text style={styles.statLabel}>Success Rate</Text>
                        <Text style={styles.statValue}>{item.successRate.toFixed(1)}%</Text>
                      </View>
                      <View style={styles.statItem}>
                        <Ionicons name="happy" size={20} color={colors.secondary.DEFAULT} />
                        <Text style={styles.statLabel}>Satisfaction</Text>
                        <Text style={styles.statValue}>{item.satisfactionScore.toFixed(1)}</Text>
                      </View>
                      <View style={styles.statItem}>
                        <Ionicons name="medical" size={20} color={colors.primary.DEFAULT} />
                        <Text style={styles.statLabel}>Cases</Text>
                        <Text style={styles.statValue}>{item.totalCases}</Text>
                      </View>
                      {item.complicationCount > 0 && (
                        <View style={styles.statItem}>
                          <Ionicons name="warning" size={20} color={colors.status.warning} />
                          <Text style={styles.statLabel}>Complications</Text>
                          <Text style={styles.statValue}>{item.complicationCount}</Text>
                        </View>
                      )}
                    </View>
                  </View>
                ))}
              </>
            )}
          </>
        )}

        {/* Trends Mode */}
        {viewMode === 'trends' && (
          <>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Trend Analysis</Text>
              <Text style={styles.description}>
                Track your quality metrics over time to identify patterns and improvements
              </Text>
            </View>

            {data?.trends?.successRate && data.trends.successRate.length > 0 && (
              <View style={styles.chartSection}>
                <Text style={styles.chartTitle}>Success Rate Trend</Text>
                <LineChart
                  data={data.trends.successRate}
                  maxValue={100}
                  color={colors.status.success}
                />
                <View style={styles.trendSummary}>
                  <Text style={styles.trendLabel}>Current: {data.trends.successRate[data.trends.successRate.length - 1]?.value.toFixed(1)}%</Text>
                  {data.trends.successRate.length > 1 && (
                    <Text style={styles.trendLabel}>
                      Change: {(
                        data.trends.successRate[data.trends.successRate.length - 1]?.value -
                        data.trends.successRate[0]?.value
                      ).toFixed(1)}%
                    </Text>
                  )}
                </View>
              </View>
            )}

            {data?.trends?.satisfaction && data.trends.satisfaction.length > 0 && (
              <View style={styles.chartSection}>
                <Text style={styles.chartTitle}>Satisfaction Score Trend</Text>
                <LineChart
                  data={data.trends.satisfaction}
                  maxValue={5}
                  color={colors.secondary.DEFAULT}
                />
                <View style={styles.trendSummary}>
                  <Text style={styles.trendLabel}>
                    Current: {data.trends.satisfaction[data.trends.satisfaction.length - 1]?.value.toFixed(1)}
                  </Text>
                  {data.trends.satisfaction.length > 1 && (
                    <Text style={styles.trendLabel}>
                      Change: {(
                        data.trends.satisfaction[data.trends.satisfaction.length - 1]?.value -
                        data.trends.satisfaction[0]?.value
                      ).toFixed(1)}
                    </Text>
                  )}
                </View>
              </View>
            )}

            {data?.trends?.complications && data.trends.complications.length > 0 && (
              <View style={styles.chartSection}>
                <Text style={styles.chartTitle}>Complication Rate Trend</Text>
                <LineChart
                  data={data.trends.complications}
                  maxValue={Math.max(...data.trends.complications.map((t) => t.value), 10)}
                  color={colors.status.warning}
                />
              </View>
            )}

            {(!data?.trends || Object.keys(data.trends).length === 0) && (
              <View style={styles.empty}>
                <Ionicons name="trending-up-outline" size={64} color={colors.gray[300]} />
                <Text style={styles.emptyText}>No trend data available</Text>
                <Text style={styles.emptySubtext}>Trend data requires multiple time periods</Text>
              </View>
            )}
          </>
        )}

        {/* Benchmarks Mode */}
        {viewMode === 'benchmarks' && (
          <>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Benchmark Comparison</Text>
              <Text style={styles.description}>
                Compare your metrics against industry benchmarks
              </Text>
            </View>

            {data?.benchmarks && data?.overall && (
              <>
                <View style={styles.benchmarkCard}>
                  <Text style={styles.benchmarkTitle}>Success Rate</Text>
                  <View style={styles.benchmarkComparison}>
                    <View style={styles.benchmarkItem}>
                      <Text style={styles.benchmarkLabel}>Your Rate</Text>
                      <Text style={styles.benchmarkValue}>{data.overall.overallSuccessRate.toFixed(1)}%</Text>
                    </View>
                    <View style={styles.benchmarkItem}>
                      <Text style={styles.benchmarkLabel}>Industry Benchmark</Text>
                      <Text style={styles.benchmarkValue}>{data.benchmarks.successRate.toFixed(1)}%</Text>
                    </View>
                  </View>
                  <View style={styles.benchmarkBar}>
                    <View
                      style={[
                        styles.benchmarkBarFill,
                        {
                          width: `${Math.min((data.overall.overallSuccessRate / data.benchmarks.successRate) * 100, 100)}%`,
                          backgroundColor:
                            data.overall.overallSuccessRate >= data.benchmarks.successRate
                              ? colors.status.success
                              : colors.status.warning,
                        },
                      ]}
                    />
                  </View>
                  <Text style={styles.benchmarkStatus}>
                    {data.overall.overallSuccessRate >= data.benchmarks.successRate
                      ? '✓ Above benchmark'
                      : '⚠ Below benchmark'}
                  </Text>
                </View>

                <View style={styles.benchmarkCard}>
                  <Text style={styles.benchmarkTitle}>Satisfaction Score</Text>
                  <View style={styles.benchmarkComparison}>
                    <View style={styles.benchmarkItem}>
                      <Text style={styles.benchmarkLabel}>Your Score</Text>
                      <Text style={styles.benchmarkValue}>{data.overall.averageSatisfaction.toFixed(1)}</Text>
                    </View>
                    <View style={styles.benchmarkItem}>
                      <Text style={styles.benchmarkLabel}>Industry Benchmark</Text>
                      <Text style={styles.benchmarkValue}>{data.benchmarks.satisfaction.toFixed(1)}</Text>
                    </View>
                  </View>
                  <View style={styles.benchmarkBar}>
                    <View
                      style={[
                        styles.benchmarkBarFill,
                        {
                          width: `${Math.min((data.overall.averageSatisfaction / data.benchmarks.satisfaction) * 100, 100)}%`,
                          backgroundColor:
                            data.overall.averageSatisfaction >= data.benchmarks.satisfaction
                              ? colors.status.success
                              : colors.status.warning,
                        },
                      ]}
                    />
                  </View>
                  <Text style={styles.benchmarkStatus}>
                    {data.overall.averageSatisfaction >= data.benchmarks.satisfaction
                      ? '✓ Above benchmark'
                      : '⚠ Below benchmark'}
                  </Text>
                </View>

                <View style={styles.benchmarkCard}>
                  <Text style={styles.benchmarkTitle}>Complication Rate</Text>
                  <View style={styles.benchmarkComparison}>
                    <View style={styles.benchmarkItem}>
                      <Text style={styles.benchmarkLabel}>Your Rate</Text>
                      <Text style={styles.benchmarkValue}>
                        {data.overall.totalCases > 0
                          ? ((data.overall.totalComplications / data.overall.totalCases) * 100).toFixed(1)
                          : '0.0'}
                        %
                      </Text>
                    </View>
                    <View style={styles.benchmarkItem}>
                      <Text style={styles.benchmarkLabel}>Industry Benchmark</Text>
                      <Text style={styles.benchmarkValue}>{data.benchmarks.complicationRate.toFixed(1)}%</Text>
                    </View>
                  </View>
                  <View style={styles.benchmarkBar}>
                    <View
                      style={[
                        styles.benchmarkBarFill,
                        {
                          width: `${Math.min(
                            ((data.overall.totalComplications / data.overall.totalCases) * 100) /
                            data.benchmarks.complicationRate,
                            100
                          )}%`,
                          backgroundColor:
                            (data.overall.totalComplications / data.overall.totalCases) * 100 <=
                              data.benchmarks.complicationRate
                              ? colors.status.success
                              : colors.status.warning,
                        },
                      ]}
                    />
                  </View>
                  <Text style={styles.benchmarkStatus}>
                    {(data.overall.totalComplications / data.overall.totalCases) * 100 <=
                      data.benchmarks.complicationRate
                      ? '✓ Below benchmark (better)'
                      : '⚠ Above benchmark'}
                  </Text>
                </View>
              </>
            )}

            {!data?.benchmarks && (
              <View style={styles.empty}>
                <Ionicons name="bar-chart-outline" size={64} color={colors.gray[300]} />
                <Text style={styles.emptyText}>No benchmark data available</Text>
              </View>
            )}
          </>
        )}

        {(!data || data.metrics.length === 0) && viewMode === 'overview' && (
          <View style={styles.empty}>
            <Ionicons name="stats-chart-outline" size={64} color={colors.gray[300]} />
            <Text style={styles.emptyText}>No quality metrics found</Text>
          </View>
        )}
      </ScrollView>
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
  overall: {
    backgroundColor: colors.background.primary,
    padding: spacing.xl,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
    ...shadows.sm,
  },
  overallTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    marginBottom: spacing.base,
  },
  overallStats: {
    flexDirection: 'row',
    gap: spacing.base,
  },
  overallStat: {
    flex: 1,
    alignItems: 'center',
    padding: spacing.base,
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
  },
  overallValue: {
    fontSize: typography.fontSize['2xl'],
    fontWeight: typography.fontWeight.bold,
    color: colors.primary.DEFAULT,
    marginBottom: spacing.xs,
  },
  overallLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  list: {
    padding: spacing.base,
  },
  metricCard: {
    backgroundColor: colors.background.primary,
    padding: spacing.base,
    borderRadius: 16,
    marginBottom: spacing.base,
    borderWidth: 1,
    borderColor: colors.border.light,
    ...shadows.md,
  },
  metricHeader: {
    marginBottom: spacing.base,
  },
  treatmentType: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  period: {
    fontSize: typography.fontSize.sm,
    color: colors.text.tertiary,
  },
  metricStats: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.base,
  },
  statItem: {
    flex: 1,
    minWidth: '45%',
    alignItems: 'center',
    padding: spacing.sm,
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
  },
  statLabel: {
    fontSize: typography.fontSize.xs,
    color: colors.text.secondary,
    marginTop: spacing.xs,
    marginBottom: 2,
  },
  statValue: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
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
  },
  header: {
    backgroundColor: colors.background.primary,
    padding: spacing.base,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  viewModeTabs: {
    flexDirection: 'row',
    gap: spacing.xs,
    flex: 1,
  },
  viewModeTab: {
    flex: 1,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.base,
    borderRadius: 8,
    backgroundColor: colors.background.secondary,
    alignItems: 'center',
  },
  viewModeTabActive: {
    backgroundColor: colors.primary.DEFAULT,
  },
  viewModeTabText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    fontWeight: typography.fontWeight.medium,
  },
  viewModeTabTextActive: {
    color: colors.text.inverse,
    fontWeight: typography.fontWeight.semibold,
  },
  exportButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    borderRadius: 8,
    backgroundColor: colors.background.secondary,
  },
  exportButtonText: {
    fontSize: typography.fontSize.sm,
    color: colors.primary.DEFAULT,
    fontWeight: typography.fontWeight.semibold,
  },
  scrollContent: {
    padding: spacing.base,
  },
  chartSection: {
    backgroundColor: colors.background.primary,
    padding: spacing.base,
    borderRadius: 16,
    marginBottom: spacing.base,
    ...shadows.md,
  },
  chartTitle: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    marginBottom: spacing.base,
  },
  chartContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    height: 200,
    marginBottom: spacing.base,
  },
  chartBar: {
    flex: 1,
    alignItems: 'center',
    marginHorizontal: spacing.xs,
  },
  chartBarContainer: {
    width: '100%',
    height: 150,
    justifyContent: 'flex-end',
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  chartBarFill: {
    width: '100%',
    minHeight: 4,
    borderRadius: 4,
  },
  chartLabel: {
    fontSize: typography.fontSize.xs,
    color: colors.text.secondary,
    marginTop: spacing.xs,
    textAlign: 'center',
  },
  chartValue: {
    fontSize: typography.fontSize.xs,
    color: colors.text.primary,
    fontWeight: typography.fontWeight.semibold,
    marginTop: 2,
  },
  lineChartContainer: {
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    padding: spacing.base,
    marginBottom: spacing.base,
  },
  lineChart: {
    height: 150,
    position: 'relative',
    marginBottom: spacing.sm,
  },
  linePoint: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderRadius: 4,
    transform: [{ translateX: -4 }, { translateY: -4 }],
  },
  lineSegment: {
    position: 'absolute',
    height: 2,
    transformOrigin: 'left center',
  },
  lineChartLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  lineChartLabel: {
    fontSize: typography.fontSize.xs,
    color: colors.text.tertiary,
    flex: 1,
    textAlign: 'center',
  },
  trendSummary: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  trendLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    fontWeight: typography.fontWeight.medium,
  },
  section: {
    backgroundColor: colors.background.primary,
    padding: spacing.base,
    borderRadius: 16,
    marginBottom: spacing.base,
    ...shadows.md,
  },
  sectionTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  description: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    lineHeight: 20,
  },
  metricsListHeader: {
    paddingVertical: spacing.base,
  },
  benchmarkCard: {
    backgroundColor: colors.background.primary,
    padding: spacing.base,
    borderRadius: 16,
    marginBottom: spacing.base,
    ...shadows.md,
  },
  benchmarkTitle: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    marginBottom: spacing.base,
  },
  benchmarkComparison: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.base,
  },
  benchmarkItem: {
    flex: 1,
  },
  benchmarkLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  benchmarkValue: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  benchmarkBar: {
    height: 8,
    backgroundColor: colors.background.secondary,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: spacing.sm,
  },
  benchmarkBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  benchmarkStatus: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    fontWeight: typography.fontWeight.medium,
  },
  emptySubtext: {
    fontSize: typography.fontSize.sm,
    color: colors.text.tertiary,
    marginTop: spacing.xs,
  },
});
