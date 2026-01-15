/**
 * Hospital App - Survey Response Analytics Screen
 */

import { View, Text, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { surveysService } from '../../../../services/api/surveys';
import { Ionicons } from '@expo/vector-icons';
import { useState, useMemo } from 'react';
import { colors, spacing, typography, shadows } from '../../../../theme';
import { BarChart, LineChart } from '../../../../components/charts';

export default function SurveyAnalyticsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [refreshing, setRefreshing] = useState(false);

  const { data: surveyData } = useQuery({
    queryKey: ['hospital-survey', id],
    queryFn: () => surveysService.getById(id!),
  });

  const { data: analyticsData, isLoading, error, refetch } = useQuery({
    queryKey: ['survey-analytics', id],
    queryFn: () => surveysService.getAnalytics(id!),
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  // Prepare chart data
  const responseTrendData = useMemo(() => {
    if (!analyticsData?.responseTrend) return [];
    return analyticsData.responseTrend.slice(-12).map(item => ({
      label: item.date.substring(5, 10),
      value: item.responses,
    }));
  }, [analyticsData?.responseTrend]);

  const ratingDistributionData = useMemo(() => {
    if (!analyticsData?.ratingDistribution) return [];
    return analyticsData.ratingDistribution.map(item => ({
      label: `${item.rating}★`,
      value: item.count,
    }));
  }, [analyticsData?.ratingDistribution]);

  if (isLoading && !analyticsData) {
    return (
      <View style={styles.center}>
        <Text style={styles.loading}>Loading analytics...</Text>
      </View>
    );
  }

  if (error || !analyticsData) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>Error loading analytics</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>
          {surveyData?.survey?.template?.name || 'Survey'} Analytics
        </Text>
      </View>

      {/* Summary Cards */}
      <View style={styles.summaryGrid}>
        <View style={styles.summaryCard}>
          <Ionicons name="document-text" size={24} color={colors.primary.DEFAULT} />
          <Text style={styles.summaryValue}>{analyticsData.totalSent}</Text>
          <Text style={styles.summaryLabel}>Sent</Text>
        </View>
        <View style={styles.summaryCard}>
          <Ionicons name="checkmark-circle" size={24} color={colors.status.success} />
          <Text style={styles.summaryValue}>{analyticsData.totalResponses}</Text>
          <Text style={styles.summaryLabel}>Responses</Text>
        </View>
        <View style={styles.summaryCard}>
          <Ionicons name="trending-up" size={24} color={colors.secondary.DEFAULT} />
          <Text style={styles.summaryValue}>{analyticsData.responseRate.toFixed(1)}%</Text>
          <Text style={styles.summaryLabel}>Response Rate</Text>
        </View>
        <View style={styles.summaryCard}>
          <Ionicons name="star" size={24} color={colors.secondary.DEFAULT} />
          <Text style={styles.summaryValue}>
            {analyticsData.averageRating?.toFixed(1) || 'N/A'}
          </Text>
          <Text style={styles.summaryLabel}>Avg Rating</Text>
        </View>
      </View>

      {/* Response Trend */}
      {responseTrendData.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Response Trend</Text>
          <LineChart data={responseTrendData} color={colors.primary.DEFAULT} />
        </View>
      )}

      {/* Rating Distribution */}
      {ratingDistributionData.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Rating Distribution</Text>
          <BarChart data={ratingDistributionData} color={colors.secondary.DEFAULT} />
        </View>
      )}

      {/* NPS Score */}
      {analyticsData.averageNPS !== null && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Net Promoter Score (NPS)</Text>
          <View style={styles.npsCard}>
            <Text style={styles.npsValue}>{analyticsData.averageNPS.toFixed(1)}</Text>
            <Text style={styles.npsLabel}>Average NPS</Text>
            <View style={styles.npsBar}>
              <View
                style={[
                  styles.npsBarFill,
                  {
                    width: `${Math.max(0, Math.min(100, ((analyticsData.averageNPS + 100) / 200) * 100))}%`,
                    backgroundColor: analyticsData.averageNPS >= 50 
                      ? colors.status.success 
                      : analyticsData.averageNPS >= 0 
                      ? colors.status.warning 
                      : colors.status.error,
                  },
                ]}
              />
            </View>
          </View>
        </View>
      )}

      {/* By Type */}
      {analyticsData.byType && analyticsData.byType.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>By Survey Type</Text>
          {analyticsData.byType.map((item, index) => (
            <View key={index} style={styles.typeRow}>
              <Text style={styles.typeLabel}>{item.type}</Text>
              <View style={styles.typeMetrics}>
                <Text style={styles.typeValue}>{item.count} surveys</Text>
                <Text style={styles.typeRate}>{item.responseRate.toFixed(1)}% response</Text>
              </View>
            </View>
          ))}
        </View>
      )}

      {/* By Status */}
      {analyticsData.byStatus && analyticsData.byStatus.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>By Status</Text>
          {analyticsData.byStatus.map((item, index) => (
            <View key={index} style={styles.statusRow}>
              <Text style={styles.statusLabel}>{item.status}</Text>
              <Text style={styles.statusValue}>{item.count}</Text>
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
  title: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: spacing.base,
    gap: spacing.sm,
  },
  summaryCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: colors.background.primary,
    padding: spacing.base,
    borderRadius: 12,
    alignItems: 'center',
    gap: spacing.xs,
    ...shadows.sm,
  },
  summaryValue: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  summaryLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  section: {
    backgroundColor: colors.background.primary,
    marginTop: spacing.base,
    padding: spacing.base,
    borderRadius: 16,
    marginHorizontal: spacing.base,
    ...shadows.sm,
  },
  sectionTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    marginBottom: spacing.base,
  },
  npsCard: {
    alignItems: 'center',
    padding: spacing.base,
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
  },
  npsValue: {
    fontSize: typography.fontSize['3xl'],
    fontWeight: typography.fontWeight.bold,
    color: colors.primary.DEFAULT,
    marginBottom: spacing.xs,
  },
  npsLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginBottom: spacing.base,
  },
  npsBar: {
    width: '100%',
    height: 8,
    backgroundColor: colors.gray[200],
    borderRadius: 4,
    overflow: 'hidden',
  },
  npsBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  typeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  typeLabel: {
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
    flex: 1,
  },
  typeMetrics: {
    alignItems: 'flex-end',
  },
  typeValue: {
    fontSize: typography.fontSize.sm,
    color: colors.text.primary,
    fontWeight: typography.fontWeight.medium,
  },
  typeRate: {
    fontSize: typography.fontSize.xs,
    color: colors.text.secondary,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  statusLabel: {
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
  },
  statusValue: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.primary.DEFAULT,
  },
});
