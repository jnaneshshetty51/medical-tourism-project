/**
 * Doctor App - Analytics Screen
 * Displays user behavior, engagement metrics, and app usage analytics
 */

import { View, Text, StyleSheet, ScrollView, RefreshControl, Dimensions } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAnalytics } from '../../hooks/useAnalytics';
import { Ionicons } from '@expo/vector-icons';
import { LineChart } from 'react-native-chart-kit';
import { Skeleton } from '../../components/SkeletonLoader';

const screenWidth = Dimensions.get('window').width;

export default function AnalyticsScreen() {
  const { t } = useTranslation();
  const analytics = useAnalytics();
  const [refreshing, setRefreshing] = useState(false);

  const { data: engagement, isLoading: engagementLoading, refetch: refetchEngagement } = useQuery({
    queryKey: ['analytics-engagement'],
    queryFn: () => analytics.getEngagementMetrics(),
  });

  const { data: screenAnalytics, isLoading: screenLoading, refetch: refetchScreens } = useQuery({
    queryKey: ['analytics-screens'],
    queryFn: () => analytics.getScreenAnalytics(),
  });

  const { data: actionAnalytics, isLoading: actionLoading, refetch: refetchActions } = useQuery({
    queryKey: ['analytics-actions'],
    queryFn: () => analytics.getActionAnalytics(),
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([refetchEngagement(), refetchScreens(), refetchActions()]);
    setRefreshing(false);
  };

  const isLoading = engagementLoading || screenLoading || actionLoading;

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      {/* Engagement Metrics */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('analytics.engagement')}</Text>
        
        {isLoading ? (
          <Skeleton height={100} />
        ) : engagement ? (
          <View style={styles.metricsGrid}>
            <View style={styles.metricCard}>
              <Ionicons name="calendar" size={24} color="#007AFF" />
              <Text style={styles.metricValue}>{engagement.dailyActive}</Text>
              <Text style={styles.metricLabel}>{t('analytics.dailyActive')}</Text>
            </View>
            <View style={styles.metricCard}>
              <Ionicons name="calendar-outline" size={24} color="#34C759" />
              <Text style={styles.metricValue}>{engagement.weeklyActive}</Text>
              <Text style={styles.metricLabel}>{t('analytics.weeklyActive')}</Text>
            </View>
            <View style={styles.metricCard}>
              <Ionicons name="calendar-number" size={24} color="#FF9500" />
              <Text style={styles.metricValue}>{engagement.monthlyActive}</Text>
              <Text style={styles.metricLabel}>{t('analytics.monthlyActive')}</Text>
            </View>
            <View style={styles.metricCard}>
              <Ionicons name="time" size={24} color="#AF52DE" />
              <Text style={styles.metricValue}>
                {Math.round(engagement.averageSessionDuration / 1000 / 60)}m
              </Text>
              <Text style={styles.metricLabel}>Avg Session</Text>
            </View>
          </View>
        ) : null}
      </View>

      {/* Screen Analytics */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('analytics.screenViews')}</Text>
        
        {isLoading ? (
          <Skeleton height={200} />
        ) : screenAnalytics && screenAnalytics.length > 0 ? (
          <View style={styles.list}>
            {screenAnalytics.slice(0, 10).map((screen, index) => (
              <View key={index} style={styles.listItem}>
                <View style={styles.listItemContent}>
                  <Ionicons name="phone-portrait" size={20} color="#007AFF" />
                  <View style={styles.listItemText}>
                    <Text style={styles.listItemTitle}>{screen.screen}</Text>
                    <Text style={styles.listItemSubtitle}>
                      {screen.viewCount} views • {Math.round(screen.averageTimeSpent / 1000)}s avg
                    </Text>
                  </View>
                </View>
              </View>
            ))}
          </View>
        ) : (
          <Text style={styles.emptyText}>No screen analytics available</Text>
        )}
      </View>

      {/* Action Analytics */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('analytics.actions')}</Text>
        
        {isLoading ? (
          <Skeleton height={200} />
        ) : actionAnalytics && actionAnalytics.length > 0 ? (
          <View style={styles.list}>
            {actionAnalytics.slice(0, 10).map((action, index) => (
              <View key={index} style={styles.listItem}>
                <View style={styles.listItemContent}>
                  <Ionicons name="flash" size={20} color="#FF9500" />
                  <View style={styles.listItemText}>
                    <Text style={styles.listItemTitle}>{action.action}</Text>
                    <Text style={styles.listItemSubtitle}>
                      {action.count} times
                    </Text>
                  </View>
                </View>
              </View>
            ))}
          </View>
        ) : (
          <Text style={styles.emptyText}>No action analytics available</Text>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  section: {
    backgroundColor: '#fff',
    marginTop: 12,
    padding: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  metricCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    gap: 8,
  },
  metricValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  metricLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  list: {
    gap: 8,
  },
  listItem: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 12,
  },
  listItemContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  listItemText: {
    flex: 1,
  },
  listItemTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginBottom: 4,
  },
  listItemSubtitle: {
    fontSize: 14,
    color: '#666',
  },
  emptyText: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    padding: 20,
  },
});
