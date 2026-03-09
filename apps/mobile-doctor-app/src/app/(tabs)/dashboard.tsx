/**
 * Doctor App - Enhanced Premium Dashboard
 */

import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl, Dimensions, Image, Platform } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../../store/authStore';
import { dashboardService } from '../../services/api/dashboard';
import { Ionicons } from '@expo/vector-icons';
import { useState, useEffect } from 'react';
import { LineChart } from 'react-native-chart-kit';
import { isOnline, cacheData, getCachedData } from '../../lib/offline';
import { useSyncQueue } from '../../hooks/useOffline';
import { ErrorBoundary } from '../../components/ErrorBoundary';
import { Skeleton } from '../../components/SkeletonLoader';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '../../theme';
import { Surface, Badge } from 'react-native-paper';

const screenWidth = Dimensions.get('window').width;

export default function DoctorDashboard() {
  const { user } = useAuthStore();
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);
  const [isOnlineState, setIsOnlineState] = useState(true);

  useEffect(() => {
    checkOnlineStatus();
    const interval = setInterval(checkOnlineStatus, 5000);
    return () => clearInterval(interval);
  }, []);

  const checkOnlineStatus = async () => {
    const online = await isOnline();
    setIsOnlineState(online);
  };

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['doctor-dashboard'],
    queryFn: async () => {
      const dashboardData = await dashboardService.get();
      await cacheData('dashboard', dashboardData);
      return dashboardData;
    },
    staleTime: 5 * 60 * 1000,
    retry: 2,
  });

  useEffect(() => {
    if (!isOnlineState && !data) {
      loadCachedData();
    }
  }, [isOnlineState, data]);

  const loadCachedData = async () => {
    await getCachedData('dashboard');
  };

  const stats = data?.stats || {
    totalCases: 0,
    activeCases: 0,
    pendingOpinions: 0,
    completedCases: 0,
    patientCount: 0,
    todayAppointments: 0,
    averageRating: 0,
    newCasesPending: 0,
    casesUnderReview: 0,
    opinionsSubmitted: 0,
    revisionsRequested: 0,
    averageResponseTime: '--',
    totalCasesReviewed: 0,
  };

  const recentCases = data?.recentCases || [];
  const todayAppointments = data?.todayAppointments || [];

  const completionRate = stats.totalCases > 0
    ? Math.round((stats.completedCases / stats.totalCases) * 100)
    : 0;

  // Generate day labels for the last 7 days
  const getDayLabels = () => {
    const labels = [];
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      labels.push(days[date.getDay()]);
    }
    return labels;
  };

  // Use real weekly activity data from backend, or fallback to zeros
  const weeklyActivityData = data?.weeklyActivity || [0, 0, 0, 0, 0, 0, 0];

  const weeklyData = {
    labels: getDayLabels(),
    datasets: [
      {
        data: weeklyActivityData,
        color: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`, // White line
        strokeWidth: 3,
      },
    ],
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const handleViewCase = (caseId: string) => router.push(`/(tabs)/cases/${caseId}`);
  const handleViewAllCases = () => router.push('/(tabs)/cases');
  const handleViewAppointments = () => router.push('/(tabs)/appointments');

  if (error && !data) {
    return (
      <View style={[styles.mainContainer, { justifyContent: 'center', alignItems: 'center', padding: 24 }]}>
        <Ionicons name="alert-circle" size={48} color="#FF3B30" />
        <Text style={{ color: '#666', marginTop: 12, marginBottom: 16, textAlign: 'center' }}>Failed to load dashboard</Text>
        <TouchableOpacity onPress={() => refetch()} style={{ backgroundColor: '#007AFF', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 8 }}>
          <Text style={{ color: '#fff', fontWeight: '600' }}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ErrorBoundary>
      <View style={styles.mainContainer}>
        {!isOnlineState && (
          <View style={styles.offlineBanner}>
            <Ionicons name="cloud-offline" size={14} color="#fff" />
            <Text style={styles.offlineText}>Offline Mode</Text>
          </View>
        )}

        <ScrollView
          style={styles.container}
          contentContainerStyle={{ paddingBottom: 100 }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#fff" />}
          showsVerticalScrollIndicator={false}
        >
          {/* Detailed Header Gradient */}
          <LinearGradient
            colors={[theme.colors.primary, theme.colors.tertiary]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.headerGradient}
          >
            <View style={styles.headerContent}>
              <View>
                <Text style={styles.greetingText}>Good Morning,</Text>
                <Text style={styles.drNameText}>{user?.name ? `Dr. ${user.name.split(' ')[0]}` : 'Doctor'}</Text>
              </View>
              <Surface style={styles.avatarContainer} elevation={4}>
                <Ionicons name="person" size={24} color={theme.colors.primary} />
                <Badge size={14} style={styles.onlineBadge} visible={isOnlineState} />
              </Surface>
            </View>


          </LinearGradient>

          {/* Dashboard Widgets (4-Grid Layout) */}
          <View style={styles.widgetsContainer}>
            <Surface style={styles.widgetCard} elevation={2}>
              <View style={[styles.widgetIconBox, { backgroundColor: '#E3F2FD' }]}>
                <Ionicons name="document-text" size={24} color="#1565C0" />
              </View>
              <Text style={styles.widgetValue}>{stats.newCasesPending}</Text>
              <Text style={styles.widgetLabel}>New Cases Pending</Text>
            </Surface>

            <Surface style={styles.widgetCard} elevation={2}>
              <View style={[styles.widgetIconBox, { backgroundColor: '#FFF3E0' }]}>
                <Ionicons name="eye" size={24} color="#E65100" />
              </View>
              <Text style={styles.widgetValue}>{stats.casesUnderReview}</Text>
              <Text style={styles.widgetLabel}>Cases Under Review</Text>
            </Surface>

            <Surface style={styles.widgetCard} elevation={2}>
              <View style={[styles.widgetIconBox, { backgroundColor: '#E8F5E9' }]}>
                <Ionicons name="checkmark-done" size={24} color="#2E7D32" />
              </View>
              <Text style={styles.widgetValue}>{stats.opinionsSubmitted}</Text>
              <Text style={styles.widgetLabel}>Opinions Submitted</Text>
            </Surface>

            <Surface style={styles.widgetCard} elevation={2}>
              <View style={[styles.widgetIconBox, { backgroundColor: '#FFF8E1' }]}>
                <Ionicons name="refresh" size={24} color="#F57F17" />
              </View>
              <Text style={styles.widgetValue}>{stats.revisionsRequested}</Text>
              <Text style={styles.widgetLabel}>Revision Requested</Text>
            </Surface>
          </View>

          {/* KPI Section */}
          <View style={styles.kpiContainer}>
            <Text style={styles.kpiSectionTitle}>Performance Metrics</Text>
            <View style={styles.metricsGrid}>
              <View style={styles.metricCard}>
                <View style={styles.metricHeader}>
                  <Ionicons name="time-outline" size={20} color={theme.colors.primary} />
                  <Text style={styles.metricLabel}>Avg. Response Time</Text>
                </View>
                <Text style={styles.metricValue}>{stats.averageResponseTime}</Text>
                <View style={styles.metricTrend}>
                  <Ionicons name="trending-down" size={14} color="#4CAF50" />
                  <Text style={styles.metricTrendText}>12% faster</Text>
                </View>
              </View>
              <View style={styles.metricCard}>
                <View style={styles.metricHeader}>
                  <Ionicons name="checkmark-circle-outline" size={20} color={theme.colors.primary} />
                  <Text style={styles.metricLabel}>Completion Rate</Text>
                </View>
                <Text style={styles.metricValue}>{completionRate}%</Text>
                <View style={styles.metricTrend}>
                  <Ionicons name="trending-up" size={14} color="#4CAF50" />
                  <Text style={styles.metricTrendText}>+5% this month</Text>
                </View>
              </View>
              <View style={styles.metricCard}>
                <View style={styles.metricHeader}>
                  <Ionicons name="star-outline" size={20} color={theme.colors.primary} />
                  <Text style={styles.metricLabel}>Avg. Rating</Text>
                </View>
                <Text style={styles.metricValue}>{stats.averageRating.toFixed(1)}</Text>
                <View style={styles.metricTrend}>
                  <Ionicons name="star" size={14} color="#FFC107" />
                  <Text style={styles.metricTrendText}>Based on {stats.patientCount} reviews</Text>
                </View>
              </View>
              <View style={styles.metricCard}>
                <View style={styles.metricHeader}>
                  <Ionicons name="document-text-outline" size={20} color={theme.colors.primary} />
                  <Text style={styles.metricLabel}>Opinions Submitted</Text>
                </View>
                <Text style={styles.metricValue}>{stats.opinionsSubmitted}</Text>
                <View style={styles.metricTrend}>
                  <Ionicons name="trending-up" size={14} color="#4CAF50" />
                  <Text style={styles.metricTrendText}>This month</Text>
                </View>
              </View>
            </View>
            <View style={styles.kpiRow}>
              <Surface style={styles.kpiCard} elevation={1}>
                <View style={styles.kpiHeader}>
                  <Ionicons name="time-outline" size={20} color="#4A90E2" />
                  <Text style={styles.kpiLabel}>Avg. Response Time</Text>
                </View>
                <Text style={styles.kpiValue}>{stats.averageResponseTime}</Text>
              </Surface>

              <Surface style={styles.kpiCard} elevation={1}>
                <View style={styles.kpiHeader}>
                  <Ionicons name="analytics-outline" size={20} color="#66BB6A" />
                  <Text style={styles.kpiLabel}>Total Cases Reviewed</Text>
                </View>
                <Text style={styles.kpiValue}>{stats.totalCasesReviewed}</Text>
              </Surface>
            </View>
          </View>

          {/* Quick Actions */}
          <View style={styles.quickActionContainer}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.quickActionsScroll}>
              <TouchableOpacity style={styles.quickActionItem} onPress={handleViewAllCases}>
                <View style={[styles.quickActionIcon, { backgroundColor: '#E3F2FD' }]}>
                  <Ionicons name="folder-open" size={24} color="#1565C0" />
                </View>
                <Text style={styles.quickActionText}>Cases</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.quickActionItem} onPress={handleViewAppointments}>
                <View style={[styles.quickActionIcon, { backgroundColor: '#FFF3E0' }]}>
                  <Ionicons name="calendar" size={24} color="#E65100" />
                </View>
                <Text style={styles.quickActionText}>Schedule</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.quickActionItem} onPress={() => router.push('/(tabs)/notifications')}>
                <View style={[styles.quickActionIcon, { backgroundColor: '#E8F5E9' }]}>
                  <Ionicons name="notifications" size={24} color="#2E7D32" />
                </View>
                <Text style={styles.quickActionText}>Alerts</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.quickActionItem} onPress={() => router.push('/(tabs)/profile')}>
                <View style={[styles.quickActionIcon, { backgroundColor: '#F3E5F5' }]}>
                  <Ionicons name="person" size={24} color="#7B1FA2" />
                </View>
                <Text style={styles.quickActionText}>Profile</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>

          {/* Chart Section */}
          <Surface style={styles.chartCard} elevation={2}>
            <LinearGradient
              colors={['#4A90E2', '#357ABD']}
              style={styles.chartGradient}
            >
              <Text style={styles.chartTitle}>Weekly Activity</Text>
              <LineChart
                data={weeklyData}
                width={screenWidth - 70}
                height={160}
                chartConfig={{
                  backgroundColor: 'transparent',
                  backgroundGradientFrom: '#4A90E2',
                  backgroundGradientFromOpacity: 0,
                  backgroundGradientTo: '#357ABD',
                  backgroundGradientToOpacity: 0,
                  decimalPlaces: 0,
                  color: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
                  labelColor: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
                  style: { borderRadius: 16 },
                  propsForDots: { r: '4', strokeWidth: '2', stroke: '#fff' },
                }}
                bezier
                style={styles.chart}
                withInnerLines={false}
                withOuterLines={false}
              />
            </LinearGradient>
          </Surface>

          {/* Today's Appointments */}
          {todayAppointments.length > 0 && (
            <View style={styles.sectionContainer}>
              <Text style={styles.sectionHeaderTitle}>Today's Appointment</Text>
              {todayAppointments.slice(0, 3).map((apt, index) => (
                <Surface key={apt.id} style={styles.appointmentCard} elevation={1}>
                  <View style={styles.timeBadge}>
                    <Text style={styles.timeText}>
                      {new Date(apt.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </Text>
                  </View>
                  <View style={styles.appointmentDetails}>
                    <Text style={styles.appointmentTitle}>{apt.title}</Text>
                    <Text style={styles.appointmentSub}>Patient: {apt.patient}</Text>
                  </View>
                  <TouchableOpacity style={styles.videoButton} onPress={() => router.push(`/(tabs)/appointments`)}>
                    <Ionicons name="videocam" size={20} color="#fff" />
                  </TouchableOpacity>
                </Surface>
              ))}
            </View>
          )}

          {/* Recent Cases */}
          <View style={styles.sectionContainer}>
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionHeaderTitle}>Recent Cases</Text>
              <TouchableOpacity onPress={handleViewAllCases}>
                <Text style={styles.seeAllText}>See All</Text>
              </TouchableOpacity>
            </View>

            {isLoading && !data ? (
              <Skeleton width={screenWidth - 40} height={100} borderRadius={16} />
            ) : (
              recentCases.slice(0, 5).map((caseItem: any) => (
                <Surface key={caseItem.id} style={styles.caseCard} elevation={1}>
                  <TouchableOpacity onPress={() => handleViewCase(caseItem.id)}>
                    <View style={styles.caseHeaderRow}>
                      <View style={[styles.iconBox, { backgroundColor: '#E1F5FE' }]}>
                        <Ionicons name="medical" size={20} color="#0288D1" />
                      </View>
                      <View style={{ flex: 1, marginLeft: 12 }}>
                        <Text style={styles.caseTitle}>{caseItem.treatmentType || 'Medical Case'}</Text>
                        <Text style={styles.casePatient}>{caseItem.patient?.name || 'Unknown'}</Text>
                      </View>
                      <View style={[styles.statusTag, { backgroundColor: getStatusColor(caseItem.status) }]}>
                        <Text style={styles.statusTagText}>{caseItem.status}</Text>
                      </View>
                    </View>
                    <View style={styles.caseFooterRow}>
                      <View style={styles.caseDateRow}>
                        <Ionicons name="calendar-outline" size={14} color="#888" />
                        <Text style={styles.caseDateText}>{new Date(caseItem.assignedAt).toLocaleDateString()}</Text>
                      </View>
                      <Ionicons name="chevron-forward" size={16} color="#ccc" />
                    </View>
                  </TouchableOpacity>
                </Surface>
              ))
            )}
          </View>

        </ScrollView>
      </View>
    </ErrorBoundary>
  );
}

function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    NEW: '#29B6F6',
    IN_PROGRESS: '#FFA726',
    COMPLETED: '#66BB6A',
    CLOSED: '#BDBDBD',
    PENDING: '#FFCA28',
  };
  return colors[status] || '#BDBDBD';
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: '#F7F8FA', // Light Gray background
  },
  container: {
    flex: 1,
  },
  offlineBanner: {
    backgroundColor: '#FF5252',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
    gap: 6,
  },
  offlineText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  syncBanner: {
    backgroundColor: '#4CAF50',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
    gap: 6,
  },
  syncText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  headerGradient: {
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingHorizontal: 24,
    paddingBottom: 30,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  greetingText: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.85)',
    marginBottom: 2,
  },
  drNameText: {
    fontSize: 26,
    fontWeight: '700',
    color: '#fff',
  },
  avatarContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  onlineBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: '#4CAF50',
  },
  // Dashboard Widgets
  widgetsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    marginTop: 20,
    gap: 12,
  },
  widgetCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    width: (screenWidth - 44) / 2, // 2 columns with gap
    alignItems: 'center',
  },
  widgetIconBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  widgetValue: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1A1C1E',
    marginBottom: 4,
  },
  widgetLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    fontWeight: '500',
  },
  // KPI Section
  kpiContainer: {
    paddingHorizontal: 20,
    marginTop: 24,
    marginBottom: 20,
  },
  kpiSectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1A1C1E',
    marginBottom: 12,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 16,
  },
  metricCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
  },
  metricHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  metricLabel: {
    fontSize: 13,
    color: '#666',
    fontWeight: '500',
    flex: 1,
  },
  metricValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1A1C1E',
    marginBottom: 4,
  },
  metricTrend: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metricTrendText: {
    fontSize: 12,
    color: '#666',
  },
  kpiRow: {
    flexDirection: 'row',
    gap: 12,
  },
  kpiCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
  },
  kpiHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  kpiLabel: {
    fontSize: 13,
    color: '#666',
    fontWeight: '500',
  },
  kpiValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1A1C1E',
  },
  quickActionContainer: {
    marginTop: 0,
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  quickActionsScroll: {
    paddingHorizontal: 4,
    paddingBottom: 10, // Shadow room
  },
  quickActionItem: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    width: 100, // Fixed width cards
    marginRight: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  quickActionIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  quickActionText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#444',
  },
  chartCard: {
    marginHorizontal: 20,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: '#fff',
    marginBottom: 24,
  },
  chartGradient: {
    padding: 20,
    borderRadius: 24,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 10,
  },
  chart: {
    marginRight: 20, // Compensate padding
    borderRadius: 16,
  },
  sectionContainer: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionHeaderTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1A1C1E',
    marginBottom: 12,
  },
  seeAllText: {
    fontSize: 14,
    color: '#4A90E2',
    fontWeight: '600',
  },
  appointmentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  timeBadge: {
    backgroundColor: '#F5F7FA',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    marginRight: 12,
  },
  timeText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#555',
  },
  appointmentDetails: {
    flex: 1,
  },
  appointmentTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
  },
  appointmentSub: {
    fontSize: 13,
    color: '#888',
    marginTop: 2,
  },
  videoButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#4A90E2',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#4A90E2',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },
  caseCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  caseHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  caseTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  casePatient: {
    fontSize: 13,
    color: '#888',
    marginTop: 2,
  },
  statusTag: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusTagText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#fff',
  },
  caseFooterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#F0F2F5',
    paddingTop: 12,
  },
  caseDateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  caseDateText: {
    fontSize: 12,
    color: '#999',
  },
});

