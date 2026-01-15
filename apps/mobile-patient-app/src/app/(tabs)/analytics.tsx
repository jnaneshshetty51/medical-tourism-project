/**
 * Patient App - Analytics Dashboard Screen
 */

import { View, Text, StyleSheet, ScrollView, RefreshControl, TouchableOpacity, Dimensions } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { analyticsService } from '@services/api/analytics';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { LineChart, BarChart, PieChart } from 'react-native-chart-kit';
import { theme } from '@theme';

const screenWidth = Dimensions.get('window').width;

export default function AnalyticsScreen() {
  const [refreshing, setRefreshing] = useState(false);
  const [range, setRange] = useState<'7d' | '30d' | '90d' | 'all'>('30d');

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['patient-analytics', range],
    queryFn: () => analyticsService.getAnalytics({ range }),
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  if (isLoading && !data) {
    return (
      <View style={styles.center}>
        <Text>Loading analytics...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>Error loading analytics</Text>
        <TouchableOpacity style={styles.retryButton} onPress={() => refetch()}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const rangeOptions = [
    { label: '7 Days', value: '7d' as const },
    { label: '30 Days', value: '30d' as const },
    { label: '90 Days', value: '90d' as const },
    { label: 'All Time', value: 'all' as const },
  ];

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      {/* Range Selector */}
      <View style={styles.rangeSelector}>
        {rangeOptions.map((option) => (
          <TouchableOpacity
            key={option.value}
            style={[styles.rangeButton, range === option.value && styles.rangeButtonActive]}
            onPress={() => setRange(option.value)}
          >
            <Text
              style={[styles.rangeText, range === option.value && styles.rangeTextActive]}
            >
              {option.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {data && (
        <>
          {/* Overview Stats */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Overview</Text>
            <View style={styles.statsGrid}>
              <View style={styles.statCard}>
                <Ionicons name="folder" size={32} color="#007AFF" />
                <Text style={styles.statNumber}>{data.overview.totalCases}</Text>
                <Text style={styles.statLabel}>Total Cases</Text>
              </View>
              <View style={styles.statCard}>
                <Ionicons name="pulse" size={32} color="#34C759" />
                <Text style={styles.statNumber}>{data.overview.activeCases}</Text>
                <Text style={styles.statLabel}>Active Cases</Text>
              </View>
              <View style={styles.statCard}>
                <Ionicons name="cash" size={32} color="#FF9500" />
                <Text style={styles.statNumber}>
                  ${data.overview.totalSpent.toLocaleString()}
                </Text>
                <Text style={styles.statLabel}>Total Spent</Text>
              </View>
              <View style={styles.statCard}>
                <Ionicons name="chatbubbles" size={32} color="#AF52DE" />
                <Text style={styles.statNumber}>{data.overview.totalMessages}</Text>
                <Text style={styles.statLabel}>Messages</Text>
              </View>
              <View style={styles.statCard}>
                <Ionicons name="document-text" size={32} color="#5856D6" />
                <Text style={styles.statNumber}>{data.overview.totalDocuments}</Text>
                <Text style={styles.statLabel}>Documents</Text>
              </View>
              <View style={styles.statCard}>
                <Ionicons name="calendar" size={32} color="#FF3B30" />
                <Text style={styles.statNumber}>{data.overview.totalAppointments}</Text>
                <Text style={styles.statLabel}>Appointments</Text>
              </View>
            </View>
          </View>

          {/* Case Status Distribution */}
          {data.caseStatusDistribution.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Case Status</Text>
              {data.caseStatusDistribution.map((item, index) => (
                <View key={index} style={styles.statusRow}>
                  <Text style={styles.statusLabel}>{item.status}</Text>
                  <View style={styles.statusBarContainer}>
                    <View
                      style={[
                        styles.statusBar,
                        {
                          width: `${
                            (item.count / data.overview.totalCases) * 100
                          }%`,
                        },
                      ]}
                    />
                  </View>
                  <Text style={styles.statusValue}>{item.count}</Text>
                </View>
              ))}
            </View>
          )}

          {/* Treatment Types */}
          {data.treatmentTypes.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Treatment Types</Text>
              {data.treatmentTypes.slice(0, 5).map((item, index) => (
                <View key={index} style={styles.treatmentRow}>
                  <Text style={styles.treatmentLabel}>{item.type}</Text>
                  <View style={styles.treatmentBarContainer}>
                    <View
                      style={[
                        styles.treatmentBar,
                        {
                          width: `${
                            (item.count / data.treatmentTypes[0].count) * 100
                          }%`,
                        },
                      ]}
                    />
                  </View>
                  <Text style={styles.treatmentValue}>{item.count}</Text>
                </View>
              ))}
            </View>
          )}

          {/* Payment History */}
          {data.paymentHistory.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Payment History</Text>
              {data.paymentHistory.map((item, index) => (
                <View key={index} style={styles.paymentRow}>
                  <View style={styles.paymentInfo}>
                    <Text style={styles.paymentMonth}>{item.month}</Text>
                    <Text style={styles.paymentCount}>{item.count} payment{item.count !== 1 ? 's' : ''}</Text>
                  </View>
                  <Text style={styles.paymentAmount}>
                    ${item.amount.toLocaleString()}
                  </Text>
                </View>
              ))}
            </View>
          )}

          {/* Trends Section */}
          {data.trends && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Trends</Text>
              <View style={styles.trendsGrid}>
                <View style={styles.trendCard}>
                  <Ionicons name={data.trends.caseGrowth >= 0 ? "trending-up" : "trending-down"} 
                    size={24} color={data.trends.caseGrowth >= 0 ? "#34C759" : "#FF3B30"} />
                  <Text style={styles.trendValue}>
                    {data.trends.caseGrowth >= 0 ? '+' : ''}{data.trends.caseGrowth.toFixed(1)}%
                  </Text>
                  <Text style={styles.trendLabel}>Case Growth</Text>
                </View>
                <View style={styles.trendCard}>
                  <Ionicons name={data.trends.spendingTrend >= 0 ? "trending-up" : "trending-down"} 
                    size={24} color={data.trends.spendingTrend >= 0 ? "#34C759" : "#FF3B30"} />
                  <Text style={styles.trendValue}>
                    {data.trends.spendingTrend >= 0 ? '+' : ''}{data.trends.spendingTrend.toFixed(1)}%
                  </Text>
                  <Text style={styles.trendLabel}>Spending Trend</Text>
                </View>
                <View style={styles.trendCard}>
                  <Ionicons name={data.trends.engagementTrend >= 0 ? "trending-up" : "trending-down"} 
                    size={24} color={data.trends.engagementTrend >= 0 ? "#34C759" : "#FF3B30"} />
                  <Text style={styles.trendValue}>
                    {data.trends.engagementTrend >= 0 ? '+' : ''}{data.trends.engagementTrend.toFixed(1)}%
                  </Text>
                  <Text style={styles.trendLabel}>Engagement</Text>
                </View>
              </View>
            </View>
          )}

          {/* Predictions Section */}
          {data.predictions && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Predictions & Insights</Text>
              <View style={styles.predictionCard}>
                <Ionicons name="analytics" size={24} color="#007AFF" />
                <View style={styles.predictionContent}>
                  <Text style={styles.predictionLabel}>Projected Spending</Text>
                  <Text style={styles.predictionValue}>
                    ${data.predictions.projectedSpending.toLocaleString()}
                  </Text>
                  <Text style={styles.predictionSubtext}>Next period estimate</Text>
                </View>
              </View>
              {data.predictions.nextMilestone && (
                <View style={styles.predictionCard}>
                  <Ionicons name="flag" size={24} color="#FF9500" />
                  <View style={styles.predictionContent}>
                    <Text style={styles.predictionLabel}>Next Milestone</Text>
                    <Text style={styles.predictionValue}>{data.predictions.nextMilestone.type}</Text>
                    <Text style={styles.predictionSubtext}>
                      Estimated: {new Date(data.predictions.nextMilestone.estimatedDate).toLocaleDateString()}
                    </Text>
                  </View>
                </View>
              )}
            </View>
          )}

          {/* Engagement Metrics */}
          {data.engagementMetrics && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Engagement Metrics</Text>
              <View style={styles.metricsGrid}>
                <View style={styles.metricCard}>
                  <Text style={styles.metricValue}>
                    {data.engagementMetrics.averageResponseTime.toFixed(1)}h
                  </Text>
                  <Text style={styles.metricLabel}>Avg Response Time</Text>
                </View>
                <View style={styles.metricCard}>
                  <Text style={styles.metricValue}>
                    {data.engagementMetrics.messageFrequency.toFixed(1)}
                  </Text>
                  <Text style={styles.metricLabel}>Messages/Week</Text>
                </View>
                <View style={styles.metricCard}>
                  <Text style={styles.metricValue}>
                    {data.engagementMetrics.appointmentAttendanceRate.toFixed(0)}%
                  </Text>
                  <Text style={styles.metricLabel}>Attendance Rate</Text>
                </View>
                <View style={styles.metricCard}>
                  <Text style={styles.metricValue}>
                    {data.engagementMetrics.documentUploadRate.toFixed(1)}
                  </Text>
                  <Text style={styles.metricLabel}>Docs/Case</Text>
                </View>
              </View>
            </View>
          )}

          {/* Activity Timeline */}
          {data.activityTimeline && data.activityTimeline.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Recent Activity</Text>
              {data.activityTimeline.slice(0, 10).map((activity, index) => (
                <View key={index} style={styles.activityRow}>
                  <View style={[styles.activityIcon, {
                    backgroundColor: getActivityColor(activity.type)
                  }]}>
                    <Ionicons name={getActivityIcon(activity.type)} size={16} color="#fff" />
                  </View>
                  <View style={styles.activityContent}>
                    <Text style={styles.activityDescription}>{activity.description}</Text>
                    <Text style={styles.activityDate}>
                      {new Date(activity.date).toLocaleDateString()}
                    </Text>
                  </View>
                  {activity.value && (
                    <Text style={styles.activityValue}>
                      ${activity.value.toLocaleString()}
                    </Text>
                  )}
                </View>
              ))}
            </View>
          )}
        </>
      )}
    </ScrollView>
  );
}

function getActivityIcon(type: string): any {
  const icons: Record<string, any> = {
    case: 'folder',
    payment: 'cash',
    appointment: 'calendar',
    message: 'chatbubble',
    document: 'document-text',
  };
  return icons[type] || 'ellipse';
}

function getActivityColor(type: string): string {
  const colors: Record<string, string> = {
    case: '#007AFF',
    payment: '#34C759',
    appointment: '#FF9500',
    message: '#AF52DE',
    document: '#5856D6',
  };
  return colors[type] || '#8E8E93';
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  rangeSelector: {
    flexDirection: 'row',
    padding: 16,
    gap: 8,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  rangeButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: '#f5f5f5',
    alignItems: 'center',
  },
  rangeButtonActive: {
    backgroundColor: '#007AFF',
  },
  rangeText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  rangeTextActive: {
    color: '#fff',
  },
  section: {
    backgroundColor: '#fff',
    marginTop: 12,
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
    color: '#333',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  statCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: '#f8f8f8',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#007AFF',
    marginTop: 8,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  statusLabel: {
    fontSize: 14,
    color: '#666',
    minWidth: 100,
  },
  statusBarContainer: {
    flex: 1,
    height: 8,
    backgroundColor: '#f0f0f0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  statusBar: {
    height: '100%',
    backgroundColor: '#007AFF',
    borderRadius: 4,
  },
  statusValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    minWidth: 40,
    textAlign: 'right',
  },
  treatmentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  treatmentLabel: {
    fontSize: 14,
    color: '#666',
    minWidth: 120,
  },
  treatmentBarContainer: {
    flex: 1,
    height: 8,
    backgroundColor: '#f0f0f0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  treatmentBar: {
    height: '100%',
    backgroundColor: '#34C759',
    borderRadius: 4,
  },
  treatmentValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    minWidth: 40,
    textAlign: 'right',
  },
  paymentRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  paymentInfo: {
    flex: 1,
  },
  paymentMonth: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  paymentCount: {
    fontSize: 12,
    color: '#666',
  },
  paymentAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#34C759',
  },
  error: {
    color: '#ff3b30',
    marginBottom: 16,
  },
  retryButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  trendsGrid: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  trendCard: {
    flex: 1,
    backgroundColor: '#f8f8f8',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  trendValue: {
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 8,
    marginBottom: 4,
  },
  trendLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  predictionCard: {
    flexDirection: 'row',
    backgroundColor: '#f8f8f8',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    gap: 12,
    alignItems: 'center',
  },
  predictionContent: {
    flex: 1,
  },
  predictionLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  predictionValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  predictionSubtext: {
    fontSize: 11,
    color: '#999',
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 8,
  },
  metricCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: '#f8f8f8',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  metricValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#007AFF',
    marginBottom: 4,
  },
  metricLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  activityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    gap: 12,
  },
  activityIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  activityContent: {
    flex: 1,
  },
  activityDescription: {
    fontSize: 14,
    color: '#333',
    marginBottom: 4,
  },
  activityDate: {
    fontSize: 11,
    color: '#999',
  },
  activityValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#34C759',
  },
});
