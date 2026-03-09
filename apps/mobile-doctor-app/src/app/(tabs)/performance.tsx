/**
 * Doctor App - Performance Screen
 * Displays app performance metrics, network latency, API response times, and crash reports
 */

import { View, Text, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { usePerformance } from '../../hooks/usePerformance';
import { Ionicons } from '@expo/vector-icons';
import { Skeleton } from '../../components/SkeletonLoader';

export default function PerformanceScreen() {
  const { t } = useTranslation();
  const performance = usePerformance();
  const [refreshing, setRefreshing] = useState(false);

  const { data: networkMetrics, isLoading: networkLoading, refetch: refetchNetwork } = useQuery({
    queryKey: ['performance-network'],
    queryFn: () => performance.getNetworkMetrics(),
  });

  const { data: screenLoadMetrics, isLoading: screenLoading, refetch: refetchScreens } = useQuery({
    queryKey: ['performance-screens'],
    queryFn: () => performance.getScreenLoadMetrics(),
  });

  const { data: crashReports, isLoading: crashLoading, refetch: refetchCrashes } = useQuery({
    queryKey: ['performance-crashes'],
    queryFn: () => performance.getCrashReports(),
  });

  const { data: errorRate, isLoading: errorLoading, refetch: refetchError } = useQuery({
    queryKey: ['performance-error-rate'],
    queryFn: () => performance.getErrorRate(),
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([refetchNetwork(), refetchScreens(), refetchCrashes(), refetchError()]);
    setRefreshing(false);
  };

  const isLoading = networkLoading || screenLoading || crashLoading || errorLoading;

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      {/* Network Performance */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('performance.networkLatency')}</Text>
        
        {isLoading ? (
          <Skeleton height={100} />
        ) : networkMetrics ? (
          <View style={styles.metricsGrid}>
            <View style={styles.metricCard}>
              <Ionicons name="speedometer" size={24} color="#007AFF" />
              <Text style={styles.metricValue}>
                {Math.round(networkMetrics.averageResponseTime)}ms
              </Text>
              <Text style={styles.metricLabel}>Avg Response</Text>
            </View>
            <View style={styles.metricCard}>
              <Ionicons name="warning" size={24} color="#FF3B30" />
              <Text style={styles.metricValue}>
                {(networkMetrics.errorRate * 100).toFixed(1)}%
              </Text>
              <Text style={styles.metricLabel}>Error Rate</Text>
            </View>
          </View>
        ) : null}
      </View>

      {/* Screen Load Performance */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('performance.screenLoadTime')}</Text>
        
        {isLoading ? (
          <Skeleton height={200} />
        ) : screenLoadMetrics && Object.keys(screenLoadMetrics.screens).length > 0 ? (
          <View style={styles.list}>
            {Object.entries(screenLoadMetrics.screens)
              .sort(([, a], [, b]) => b.avgLoadTime - a.avgLoadTime)
              .slice(0, 10)
              .map(([screen, metrics], index) => (
                <View key={index} style={styles.listItem}>
                  <View style={styles.listItemContent}>
                    <Ionicons name="phone-portrait" size={20} color="#34C759" />
                    <View style={styles.listItemText}>
                      <Text style={styles.listItemTitle}>{screen}</Text>
                      <Text style={styles.listItemSubtitle}>
                        {Math.round(metrics.avgLoadTime)}ms avg • {metrics.count} loads
                      </Text>
                    </View>
                  </View>
                </View>
              ))}
          </View>
        ) : (
          <Text style={styles.emptyText}>No screen load metrics available</Text>
        )}
      </View>

      {/* API Endpoints Performance */}
      {networkMetrics?.requestsByEndpoint && Object.keys(networkMetrics.requestsByEndpoint).length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('performance.apiResponseTime')}</Text>
          <View style={styles.list}>
            {Object.entries(networkMetrics.requestsByEndpoint)
              .sort(([, a], [, b]) => b.avgTime - a.avgTime)
              .slice(0, 10)
              .map(([endpoint, metrics], index) => (
                <View key={index} style={styles.listItem}>
                  <View style={styles.listItemContent}>
                    <Ionicons name="server" size={20} color="#AF52DE" />
                    <View style={styles.listItemText}>
                      <Text style={styles.listItemTitle}>{endpoint}</Text>
                      <Text style={styles.listItemSubtitle}>
                        {Math.round(metrics.avgTime)}ms avg • {metrics.count} requests
                      </Text>
                    </View>
                  </View>
                </View>
              ))}
          </View>
        </View>
      )}

      {/* Crash Reports */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('performance.crashReports')}</Text>
        
        {isLoading ? (
          <Skeleton height={100} />
        ) : crashReports && crashReports.length > 0 ? (
          <View style={styles.list}>
            {crashReports.slice(0, 5).map((crash, index) => (
              <View key={index} style={[styles.listItem, styles.crashItem]}>
                <View style={styles.listItemContent}>
                  <Ionicons name="bug" size={20} color="#FF3B30" />
                  <View style={styles.listItemText}>
                    <Text style={styles.listItemTitle}>{crash.error}</Text>
                    <Text style={styles.listItemSubtitle}>
                      {new Date(crash.timestamp).toLocaleString()}
                    </Text>
                  </View>
                </View>
              </View>
            ))}
          </View>
        ) : (
          <Text style={styles.emptyText}>No crash reports</Text>
        )}
      </View>

      {/* Error Rate */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('performance.errorRate')}</Text>
        {isLoading ? (
          <Skeleton height={50} />
        ) : (
          <View style={styles.metricCard}>
            <Ionicons name="alert-circle" size={24} color="#FF9500" />
            <Text style={styles.metricValue}>
              {((errorRate ?? 0) * 100).toFixed(2)}%
            </Text>
            <Text style={styles.metricLabel}>Overall Error Rate</Text>
          </View>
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
  crashItem: {
    borderLeftWidth: 3,
    borderLeftColor: '#FF3B30',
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
