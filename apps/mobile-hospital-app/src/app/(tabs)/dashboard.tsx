/**
 * Hospital App - Premium Dashboard Screen
 */

import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl, Dimensions, ImageBackground, Alert } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../../store/authStore';
import { dashboardService } from '../../services/api/dashboard';
import { notificationsService } from '../../services/api/notifications';
import { Ionicons } from '@expo/vector-icons';
import { useState, useCallback } from 'react';
import { theme, spacing, shadows } from '../../theme';
import { LinearGradient } from 'expo-linear-gradient';
import { Surface, ActivityIndicator, Avatar, Card } from 'react-native-paper';
import AdvancedCharts from '../../components/dashboard/AdvancedCharts';

const { width } = Dimensions.get('window');

// Placeholder for PremiumCard if not fully implemented in components
const PremiumCard = ({ children, style, onPress }: any) => (
  <Surface style={[styles.card, style]} elevation={2}>
    <TouchableOpacity onPress={onPress} disabled={!onPress}>
      {children}
    </TouchableOpacity>
  </Surface>
);

export default function HospitalDashboard() {
  const { user } = useAuthStore();
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['hospital-dashboard'],
    queryFn: () => dashboardService.getDashboard(),
  });

  const { data: nextActionsData } = useQuery({
    queryKey: ['hospital-next-actions'],
    queryFn: () => dashboardService.getNextActions(),
  });

  const { data: notificationsData } = useQuery({
    queryKey: ['hospital-notifications-summary'],
    queryFn: () => notificationsService.getAll({ read: false }),
  });

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([refetch()]);
    setRefreshing(false);
  }, [refetch]);

  // Calculate stats
  const completionRate = data?.stats?.cases?.total && data.stats.cases.total > 0
    ? Math.round((data.stats.cases.completed / data.stats.cases.total) * 100)
    : 0;

  const activeCases = data?.stats?.cases?.active || 0;
  const pendingQuotes = data?.stats?.quotes
    ? (data.stats.quotes.total - data.stats.quotes.accepted - data.stats.quotes.sent)
    : 0;
  const monthlyRevenue = data?.stats?.revenue?.received || 0;

  const weeklyData = (data?.weeklyInquiries || []).map(w => ({
    label: w.day.substring(0, 3),
    value: w.inquiries,
  }));
  const maxWeeklyValue = weeklyData.length > 0 ? Math.max(...weeklyData.map(d => d.value)) : 1;

  if (isLoading && !refreshing) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.colors.primary} />}
        showsVerticalScrollIndicator={false}
      >
        {/* Header Section with Gradient */}
        <LinearGradient
          colors={[theme.colors.primary, theme.colors.tertiary]} // AstraVeda Global Care Blue to Teal
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.headerGradient}
        >
          <View style={styles.headerContent}>
            <View>
              <Text style={styles.headerGreeting}>Good Morning,</Text>
              <Text style={styles.headerName}>{user?.name?.split(' ')[0] || 'Doctor'}</Text>
            </View>
            <TouchableOpacity onPress={() => router.push('/(pages)/profile')}>
              <Avatar.Text
                size={48}
                label={user?.name?.substring(0, 2).toUpperCase() || 'DR'}
                style={{ backgroundColor: 'rgba(255,255,255,0.2)' }}
                labelStyle={{ color: '#fff', fontWeight: 'bold' }}
              />
            </TouchableOpacity>
          </View>

          {/* Key Stats Overview in Header */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.statsScroll} contentContainerStyle={styles.statsScrollContent}>
            <Surface style={styles.miniStatCard} elevation={2}>
              <View style={[styles.statIcon, { backgroundColor: theme.colors.primary + '15' }]}>
                <Ionicons name="people" size={20} color={theme.colors.primary} />
              </View>
              <View>
                <Text style={styles.miniStatLabel}>Active Cases</Text>
                <Text style={styles.miniStatValue}>{activeCases}</Text>
              </View>
            </Surface>

            <Surface style={styles.miniStatCard} elevation={2}>
              <View style={[styles.statIcon, { backgroundColor: theme.colors.secondary + '15' }]}>
                <Ionicons name="document-text" size={20} color={theme.colors.secondary} />
              </View>
              <View>
                <Text style={styles.miniStatLabel}>Pending Quotes</Text>
                <Text style={styles.miniStatValue}>{pendingQuotes}</Text>
              </View>
            </Surface>

            <Surface style={styles.miniStatCard} elevation={2}>
              <View style={[styles.statIcon, { backgroundColor: '#4CAF50' + '15' }]}>
                <Ionicons name="cash" size={20} color="#4CAF50" />
              </View>
              <View>
                <Text style={styles.miniStatLabel}>Revenue</Text>
                <Text style={styles.miniStatValue}>${(monthlyRevenue / 1000).toFixed(1)}k</Text>
              </View>
            </Surface>
          </ScrollView>
        </LinearGradient>

        <View style={styles.mainContent}>
          {/* Notifications Alert */}
          {notificationsData && notificationsData.notifications.length > 0 && (
            <TouchableOpacity onPress={() => router.push('/(pages)/notifications')} style={styles.alertBanner}>
              <LinearGradient
                colors={[theme.colors.secondary, '#FF8A8A']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.alertGradient}
              >
                <Ionicons name="notifications" size={20} color="#fff" />
                <Text style={styles.alertText}>
                  {notificationsData.notifications.length} New Notification{notificationsData.notifications.length !== 1 ? 's' : ''}
                </Text>
                <Ionicons name="arrow-forward" size={16} color="#fff" style={{ marginLeft: 'auto' }} />
              </LinearGradient>
            </TouchableOpacity>
          )}

          {/* Quick Actions Grid */}
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionGrid}>
            <TouchableOpacity style={styles.actionButton} onPress={() => router.push('/(tabs)/cases')}>
              <Surface style={styles.actionIconSurface} elevation={1}>
                <Ionicons name="folder-open" size={24} color={theme.colors.primary} />
              </Surface>
              <Text style={styles.actionLabel}>Cases</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionButton} onPress={() => router.push('/(tabs)/quotes')}>
              <Surface style={styles.actionIconSurface} elevation={1}>
                <Ionicons name="receipt" size={24} color={theme.colors.secondary} />
              </Surface>
              <Text style={styles.actionLabel}>Quotes</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionButton} onPress={() => router.push('/(tabs)/schedule')}>
              <Surface style={styles.actionIconSurface} elevation={1}>
                <Ionicons name="calendar" size={24} color={theme.colors.tertiary} />
              </Surface>
              <Text style={styles.actionLabel}>Schedule</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionButton} onPress={() => router.push('/(pages)/messages')}>
              <Surface style={styles.actionIconSurface} elevation={1}>
                <Ionicons name="chatbubbles" size={24} color="#9C27B0" />
              </Surface>
              <Text style={styles.actionLabel}>Messages</Text>
            </TouchableOpacity>
          </View>

          {/* Pending Tasks / Next Actions */}
          {nextActionsData && nextActionsData.actions.length > 0 && (
            <>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Action Required</Text>
                <TouchableOpacity onPress={() => router.push('/(pages)/dashboard/next-actions')}>
                  <Text style={styles.viewAllText}>See All</Text>
                </TouchableOpacity>
              </View>

              {nextActionsData.actions.slice(0, 3).map((action: any) => (
                <Surface key={action.id} style={styles.taskCard} elevation={1}>
                  <TouchableOpacity
                    style={styles.taskCardInner}
                    onPress={() => {
                      if (action.caseId) router.push(`/(tabs)/cases/${action.caseId}`);
                      else if (action.type === 'COMPLETE_QUOTES') router.push('/(tabs)/quotes');
                    }}
                  >
                    <View style={[styles.taskIcon, { backgroundColor: action.type === 'URGENT' ? '#FFEBEE' : '#E3F2FD' }]}>
                      <Ionicons
                        name={action.type === 'COMPLETE_QUOTES' ? 'document-text' : 'alert-circle'}
                        size={20}
                        color={action.type === 'URGENT' ? theme.colors.error : theme.colors.primary}
                      />
                    </View>
                    <View style={styles.taskContent}>
                      <Text style={styles.taskTitle} numberOfLines={1}>{action.title}</Text>
                      <Text style={styles.taskDesc} numberOfLines={1}>{action.description}</Text>
                    </View>
                    <Ionicons name="chevron-forward" size={20} color="#ccc" />
                  </TouchableOpacity>
                </Surface>
              ))}
            </>
          )}

          {/* Stats Grid - Bed Occupancy & Patient Satisfaction */}
          <View style={styles.statsGrid}>
            <TouchableOpacity
              style={{ flex: 1 }}
              onPress={() => router.push('/(pages)/analytics')}
              activeOpacity={0.7}
            >
              <Surface style={[styles.statCardBig, { marginRight: spacing.sm }]} elevation={1}>
                <View style={styles.statHeader}>
                  <View style={[styles.statIconSmall, { backgroundColor: '#E3F2FD' }]}>
                    <Ionicons name="bed" size={18} color="#2196F3" />
                  </View>
                  <Text style={styles.statTitleSmall}>Bed Occupancy</Text>
                </View>
                <View style={styles.circularProgressContainer}>
                  <View style={styles.circularProgress}>
                    <Text style={styles.occupancyValue}>{Math.round(((data?.bedOccupancy?.occupied || 0) / (data?.bedOccupancy?.total || 1)) * 100)}%</Text>
                    <Text style={styles.occupancyLabel}>Occupied</Text>
                  </View>
                  <View style={styles.occupancyDetails}>
                    <Text style={styles.detailText}><Text style={{ fontWeight: '700', color: '#2196F3' }}>{data?.bedOccupancy?.occupied}</Text> / {data?.bedOccupancy?.total}</Text>
                    <Text style={styles.detailLabel}>Total Beds</Text>
                  </View>
                </View>
              </Surface>
            </TouchableOpacity>

            <TouchableOpacity
              style={{ flex: 1 }}
              onPress={() => router.push('/(pages)/quality/metrics')}
              activeOpacity={0.7}
            >
              <Surface style={[styles.statCardBig, { marginLeft: spacing.sm }]} elevation={1}>
                <View style={styles.statHeader}>
                  <View style={[styles.statIconSmall, { backgroundColor: '#FFF3E0' }]}>
                    <Ionicons name="star" size={18} color="#FF9800" />
                  </View>
                  <Text style={styles.statTitleSmall}>Patient Rating</Text>
                </View>
                <View style={styles.ratingContainer}>
                  <Text style={styles.ratingValue}>{data?.patientRating?.average}</Text>
                  <View style={styles.starsRow}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Ionicons
                        key={star}
                        name={star <= (data?.patientRating?.average || 0) ? "star" : (star - 0.5 <= (data?.patientRating?.average || 0) ? "star-half" : "star-outline")}
                        size={16}
                        color="#FFC107"
                      />
                    ))}
                  </View>
                  <Text style={styles.ratingCount}>Based on {data?.patientRating?.count} reviews</Text>
                  <View style={styles.trendBadge}>
                    <Ionicons name="trending-up" size={12} color="#4CAF50" />
                    <Text style={styles.trendText}>+{data?.patientRating?.trend} this month</Text>
                  </View>
                </View>
              </Surface>
            </TouchableOpacity>
          </View>

          {/* Department Performance */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Department Performance</Text>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.deptScroll} contentContainerStyle={styles.deptScrollContent}>
            {data?.departments?.map((dept: any, index: number) => (
              <TouchableOpacity
                key={index}
                onPress={() => router.push(`/(pages)/departments/${dept.id}`)}
                activeOpacity={0.8}
              >
                <Surface style={styles.deptCard} elevation={1}>
                  <View style={[styles.deptIcon, { backgroundColor: dept.color + '20' }]}>
                    <Ionicons name={dept.icon as any} size={24} color={dept.color} />
                  </View>
                  <Text style={styles.deptName}>{dept.name}</Text>
                  <View style={styles.deptStats}>
                    <Text style={styles.deptValue}>{dept.cases} Cases</Text>
                    <Text style={[styles.deptTrend, { color: dept.trend.startsWith('+') ? '#4CAF50' : '#F44336' }]}>
                      {dept.trend}
                    </Text>
                  </View>
                  <Text style={styles.deptRevenue}>${(dept.revenue / 1000).toFixed(0)}k</Text>
                  <View style={styles.deptArrow}>
                    <Ionicons name="chevron-forward" size={16} color="#999" />
                  </View>
                </Surface>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Recent Activity Feed */}
          <Text style={styles.sectionTitle}>Recent Activity</Text>
          <Surface style={styles.activityCard} elevation={1}>
            {data?.recentActivity?.map((activity: any, index: number) => (
              <View key={index} style={styles.activityItem}>
                <View style={styles.activityTimeline}>
                  <View style={[styles.activityDot, { backgroundColor: activity.type === 'quote' ? theme.colors.primary : activity.type === 'payment' ? '#4CAF50' : activity.type === 'message' ? '#9C27B0' : '#FF9800' }]} />
                  {index < (data?.recentActivity?.length || 0) - 1 && <View style={styles.activityLine} />}
                </View>
                <View style={styles.activityContent}>
                  <View style={styles.activityHeader}>
                    <Text style={styles.activityTitle}>{activity.title}</Text>
                    <Text style={styles.activityTime}>{activity.time}</Text>
                  </View>
                  <Text style={styles.activityDesc}>{activity.description}</Text>
                </View>
              </View>
            ))}
          </Surface>

          {/* Upcoming Appointments */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Today's Appointments</Text>
            <TouchableOpacity onPress={() => router.push('/(tabs)/schedule')}>
              <Text style={styles.viewAllText}>View All</Text>
            </TouchableOpacity>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.appointmentsScroll} contentContainerStyle={styles.appointmentsScrollContent}>
            {data?.upcomingAppointments?.map((apt: any) => (
              <Surface key={apt.id} style={styles.appointmentCard} elevation={1}>
                <View style={styles.appointmentHeader}>
                  <View style={[styles.appointmentStatus, {
                    backgroundColor: apt.status === 'checked-in' ? '#E8F5E9' : apt.status === 'confirmed' ? '#E3F2FD' : '#FFF3E0'
                  }]}>
                    <Text style={[styles.appointmentStatusText, {
                      color: apt.status === 'checked-in' ? '#4CAF50' : apt.status === 'confirmed' ? '#2196F3' : '#FF9800'
                    }]}>{apt.status.toUpperCase()}</Text>
                  </View>
                  <Text style={styles.appointmentTime}>{apt.time}</Text>
                </View>
                <Text style={styles.appointmentPatient}>{apt.patientName}</Text>
                <View style={styles.appointmentCountryRow}>
                  <Ionicons name="globe-outline" size={14} color="#666" />
                  <Text style={styles.appointmentCountry}>{apt.patientCountry}</Text>
                </View>
                <Text style={styles.appointmentTreatment} numberOfLines={1}>{apt.treatmentType}</Text>
                <View style={styles.appointmentDoctorRow}>
                  <Ionicons name="person" size={12} color={theme.colors.primary} />
                  <Text style={styles.appointmentDoctor}>{apt.doctorName}</Text>
                </View>
              </Surface>
            ))}
          </ScrollView>

          {/* Staff On Duty */}
          <Text style={styles.sectionTitle}>Staff On Duty</Text>
          <View style={styles.staffGrid}>
            {data?.staffOnDuty?.map((staff: any, index: number) => (
              <Surface key={index} style={styles.staffCard} elevation={1}>
                <View style={[styles.staffIcon, { backgroundColor: theme.colors.primary + '15' }]}>
                  <Ionicons name={staff.icon as any} size={20} color={theme.colors.primary} />
                </View>
                <Text style={styles.staffCategory}>{staff.category}</Text>
                <View style={styles.staffProgress}>
                  <View style={[styles.staffProgressBar, { width: `${(staff.available / staff.total) * 100}%` }]} />
                </View>
                <Text style={styles.staffCount}>
                  <Text style={styles.staffAvailable}>{staff.available}</Text>/{staff.total}
                </Text>
              </Surface>
            ))}
          </View>

          {/* International Patient Analytics */}
          <Text style={styles.sectionTitle}>International Patient Analytics</Text>
          <Surface style={styles.internationalCard} elevation={1}>
            <View style={styles.internationalStats}>
              <View style={styles.internationalStatItem}>
                <View style={[styles.internationalIcon, { backgroundColor: '#E3F2FD' }]}>
                  <Ionicons name="people" size={20} color="#2196F3" />
                </View>
                <Text style={styles.internationalValue}>{data?.internationalStats?.totalPatients || 0}</Text>
                <Text style={styles.internationalLabel}>Total Patients</Text>
              </View>
              <View style={styles.internationalStatItem}>
                <View style={[styles.internationalIcon, { backgroundColor: '#FFF3E0' }]}>
                  <Ionicons name="globe" size={20} color="#FF9800" />
                </View>
                <Text style={styles.internationalValue}>{data?.internationalStats?.countries || 0}</Text>
                <Text style={styles.internationalLabel}>Countries</Text>
              </View>
              <View style={styles.internationalStatItem}>
                <View style={[styles.internationalIcon, { backgroundColor: '#E8F5E9' }]}>
                  <Ionicons name="calendar" size={20} color="#4CAF50" />
                </View>
                <Text style={styles.internationalValue}>{data?.internationalStats?.averageStay || 0}d</Text>
                <Text style={styles.internationalLabel}>Avg. Stay</Text>
              </View>
              <View style={styles.internationalStatItem}>
                <View style={[styles.internationalIcon, { backgroundColor: '#FCE4EC' }]}>
                  <Ionicons name="refresh" size={20} color="#E91E63" />
                </View>
                <Text style={styles.internationalValue}>{data?.internationalStats?.repeatVisits || 0}%</Text>
                <Text style={styles.internationalLabel}>Repeat</Text>
              </View>
            </View>
            <View style={styles.divider} />
            <Text style={styles.topCountriesTitle}>Top Countries</Text>
            {data?.internationalStats?.topCountries?.map((country: any, index: number) => (
              <View key={index} style={styles.countryRow}>
                <Text style={styles.countryFlag}>{country.flag}</Text>
                <Text style={styles.countryName}>{country.country}</Text>
                <View style={styles.countryBar}>
                  <View style={[styles.countryBarFill, { width: `${country.percentage * 3}%` }]} />
                </View>
                <Text style={styles.countryCount}>{country.count}</Text>
              </View>
            ))}
          </Surface>

          {/* Treatment Specialties Performance */}
          <Text style={styles.sectionTitle}>Treatment Specialties</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.specialtiesScroll} contentContainerStyle={styles.specialtiesScrollContent}>
            {data?.treatmentSpecialties?.map((specialty: any) => (
              <Surface key={specialty.id} style={styles.specialtyCard} elevation={1}>
                <View style={[styles.specialtyIcon, { backgroundColor: specialty.color + '20' }]}>
                  <Ionicons name={specialty.icon as any} size={24} color={specialty.color} />
                </View>
                <Text style={styles.specialtyName}>{specialty.name}</Text>
                <View style={styles.successRateContainer}>
                  <Text style={styles.successRateValue}>{specialty.successRate}%</Text>
                  <Ionicons
                    name={specialty.trend === 'up' ? 'trending-up' : specialty.trend === 'down' ? 'trending-down' : 'remove'}
                    size={14}
                    color={specialty.trend === 'up' ? '#4CAF50' : specialty.trend === 'down' ? '#F44336' : '#999'}
                  />
                </View>
                <Text style={styles.successRateLabel}>Success Rate</Text>
                <View style={styles.proceduresRow}>
                  <Ionicons name="pulse" size={12} color="#666" />
                  <Text style={styles.proceduresText}>{specialty.proceduresThisMonth} this month</Text>
                </View>
              </Surface>
            ))}
          </ScrollView>

          {/* Advanced Charts with Date Range */}
          <Text style={styles.sectionTitle}>Analytics & Trends</Text>
          <AdvancedCharts
            onDateRangeChange={(_range, _startDate, _endDate) => {
              // Date range change handler - refetch dashboard data with date range in production
            }}
          />

          {/* Weekly Inquiry Trends */}
          <Text style={styles.sectionTitle}>Weekly Inquiry Trends</Text>
          <Surface style={styles.chartCard} elevation={1}>
            <View style={styles.chartLegend}>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: theme.colors.primary }]} />
                <Text style={styles.legendText}>Inquiries</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: theme.colors.secondary }]} />
                <Text style={styles.legendText}>Quotes</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: '#4CAF50' }]} />
                <Text style={styles.legendText}>Conversions</Text>
              </View>
            </View>
            <View style={styles.chartContainer}>
              {data?.weeklyInquiries?.map((day: any, index: number) => (
                <View key={index} style={styles.chartColumn}>
                  <View style={styles.barsContainer}>
                    <View style={[styles.bar, { height: day.inquiries * 2, backgroundColor: theme.colors.primary }]} />
                    <View style={[styles.bar, { height: day.quotes * 2, backgroundColor: theme.colors.secondary }]} />
                    <View style={[styles.bar, { height: day.conversions * 2, backgroundColor: '#4CAF50' }]} />
                  </View>
                  <Text style={styles.chartLabel}>{day.day}</Text>
                </View>
              ))}
            </View>
            <View style={styles.chartSummary}>
              <View style={styles.chartSummaryItem}>
                <Text style={styles.chartSummaryValue}>
                  {data?.weeklyInquiries?.reduce((sum: number, d: any) => sum + (d.inquiries || 0), 0) ?? 0}
                </Text>
                <Text style={styles.chartSummaryLabel}>Total Inquiries</Text>
              </View>
              <View style={styles.chartSummaryItem}>
                <Text style={styles.chartSummaryValue}>
                  {data?.weeklyInquiries?.reduce((sum: number, d: any) => sum + (d.quotes || 0), 0) ?? 0}
                </Text>
                <Text style={styles.chartSummaryLabel}>Quotes Sent</Text>
              </View>
              <View style={styles.chartSummaryItem}>
                <Text style={[styles.chartSummaryValue, { color: '#4CAF50' }]}>
                  {data?.weeklyInquiries?.reduce((sum: number, d: any) => sum + (d.conversions || 0), 0) ?? 0}
                </Text>
                <Text style={styles.chartSummaryLabel}>Conversions</Text>
              </View>
            </View>
          </Surface>

        </View>
        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    flexGrow: 1,
  },
  headerGradient: {
    paddingTop: 60,
    paddingBottom: spacing.xl,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.l,
    marginBottom: spacing.l,
  },
  headerGreeting: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.8)',
    fontWeight: '500',
  },
  headerName: {
    fontSize: 28,
    color: '#fff',
    fontWeight: '700',
  },
  statsScroll: {
    paddingLeft: spacing.l,
  },
  statsScrollContent: {
    paddingRight: spacing.l,
    gap: spacing.m,
    paddingBottom: spacing.m, // room for shadow
  },
  miniStatCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: spacing.m,
    minWidth: 140,
    marginRight: spacing.s,
  },
  statIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.s,
  },
  miniStatLabel: {
    fontSize: 12,
    color: '#666',
  },
  miniStatValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
  },
  mainContent: {
    padding: spacing.l,
    marginTop: -20, // Overlap slightly if desired, or standard spacing
  },
  alertBanner: {
    marginBottom: spacing.l,
    borderRadius: 12,
    overflow: 'hidden',
    ...shadows.md,
  },
  alertGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.m,
  },
  alertText: {
    color: '#fff',
    fontWeight: '600',
    marginLeft: spacing.s,
    flex: 1,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
    marginBottom: spacing.m,
    marginTop: spacing.s,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.m,
    marginTop: spacing.s,
  },
  viewAllText: {
    color: theme.colors.primary,
    fontWeight: '600',
    fontSize: 14,
  },
  actionGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.l,
  },
  actionButton: {
    alignItems: 'center',
    width: (width - spacing.l * 2) / 4,
  },
  actionIconSurface: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  actionLabel: {
    fontSize: 12,
    color: '#555',
    fontWeight: '500',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    marginBottom: spacing.m,
    overflow: 'hidden',
  },
  taskCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: spacing.s,
    overflow: 'hidden',
  },
  taskCardInner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.m,
  },
  taskIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.m,
  },
  taskContent: {
    flex: 1,
    marginRight: spacing.s,
  },
  taskTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  taskDesc: {
    fontSize: 13,
    color: '#777',
  },
  chartCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: spacing.m,
    marginBottom: spacing.l,
  },
  chartContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 150,
    paddingTop: spacing.m,
  },
  chartColumn: {
    alignItems: 'center',
    flex: 1,
  },
  barBackground: {
    width: 8,
    height: '100%',
    backgroundColor: '#f0f0f0',
    borderRadius: 4,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barFill: {
    width: '100%',
    borderRadius: 4,
  },
  chartLabel: {
    marginTop: spacing.xs,
    fontSize: 10,
    color: '#999',
  },
  // New Styles
  statsGrid: {
    flexDirection: 'row',
    marginBottom: spacing.l,
  },
  statCardBig: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: spacing.m,
  },
  statHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.m,
  },
  statIconSmall: {
    width: 32,
    height: 32,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.s,
  },
  statTitleSmall: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  circularProgressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  circularProgress: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 4,
    borderColor: '#E3F2FD',
    justifyContent: 'center',
    alignItems: 'center',
    borderTopColor: '#2196F3',
    borderRightColor: '#2196F3',
  },
  occupancyValue: {
    fontSize: 14,
    fontWeight: '700',
    color: '#333',
  },
  occupancyLabel: {
    fontSize: 8,
    color: '#666',
  },
  occupancyDetails: {
    alignItems: 'flex-end',
  },
  detailText: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  detailLabel: {
    fontSize: 12,
    color: '#999',
  },
  ratingContainer: {
    alignItems: 'center',
  },
  ratingValue: {
    fontSize: 32,
    fontWeight: '700',
    color: '#333',
    marginBottom: 4,
  },
  starsRow: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  ratingCount: {
    fontSize: 12,
    color: '#999',
    marginBottom: 8,
  },
  trendBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  trendText: {
    fontSize: 10,
    color: '#4CAF50',
    fontWeight: '600',
    marginLeft: 2,
  },
  deptScroll: {
    marginHorizontal: -spacing.l, // bleed to edges
    marginBottom: spacing.l,
  },
  deptScrollContent: {
    paddingHorizontal: spacing.l,
    gap: spacing.m,
  },
  deptCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: spacing.m,
    width: 140,
  },
  deptIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.m,
  },
  deptName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#333',
    marginBottom: 4,
  },
  deptStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  deptValue: {
    fontSize: 12,
    color: '#666',
  },
  deptTrend: {
    fontSize: 12,
    fontWeight: '600',
  },
  deptRevenue: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
  },
  deptArrow: {
    position: 'absolute',
    top: spacing.s,
    right: spacing.s,
  },
  activityCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: spacing.m,
    marginBottom: spacing.l,
  },
  activityItem: {
    flexDirection: 'row',
    marginBottom: 0,
    paddingBottom: 0,
    minHeight: 60,
  },
  activityTimeline: {
    alignItems: 'center',
    marginRight: spacing.m,
    width: 20,
  },
  activityDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginTop: 6,
  },
  activityLine: {
    width: 2,
    flex: 1,
    backgroundColor: '#f0f0f0',
    marginVertical: 4,
  },
  activityContent: {
    flex: 1,
    paddingBottom: spacing.m,
  },
  activityHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 2,
  },
  activityTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  activityTime: {
    fontSize: 12,
    color: '#999',
  },
  activityDesc: {
    fontSize: 13,
    color: '#666',
    lineHeight: 18,
  },
  // Upcoming Appointments Styles
  appointmentsScroll: {
    marginHorizontal: -spacing.l,
    marginBottom: spacing.l,
  },
  appointmentsScrollContent: {
    paddingHorizontal: spacing.l,
    gap: spacing.m,
  },
  appointmentCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: spacing.m,
    width: 180,
  },
  appointmentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.s,
  },
  appointmentStatus: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  appointmentStatusText: {
    fontSize: 9,
    fontWeight: '700',
  },
  appointmentTime: {
    fontSize: 12,
    color: '#666',
    fontWeight: '600',
  },
  appointmentPatient: {
    fontSize: 15,
    fontWeight: '700',
    color: '#333',
    marginBottom: 2,
  },
  appointmentCountryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  appointmentCountry: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
  },
  appointmentTreatment: {
    fontSize: 12,
    color: theme.colors.primary,
    fontWeight: '500',
    marginBottom: spacing.xs,
  },
  appointmentDoctorRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  appointmentDoctor: {
    fontSize: 11,
    color: '#666',
    marginLeft: 4,
  },
  // Staff On Duty Styles
  staffGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: spacing.l,
  },
  staffCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: spacing.m,
    width: (width - spacing.l * 2 - spacing.s) / 2,
    marginBottom: spacing.s,
  },
  staffIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.s,
  },
  staffCategory: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: spacing.xs,
  },
  staffProgress: {
    height: 4,
    backgroundColor: '#f0f0f0',
    borderRadius: 2,
    marginBottom: spacing.xs,
    overflow: 'hidden',
  },
  staffProgressBar: {
    height: '100%',
    backgroundColor: theme.colors.primary,
    borderRadius: 2,
  },
  staffCount: {
    fontSize: 12,
    color: '#666',
  },
  staffAvailable: {
    fontWeight: '700',
    color: theme.colors.primary,
  },
  // International Analytics Styles
  internationalCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: spacing.m,
    marginBottom: spacing.l,
  },
  internationalStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  internationalStatItem: {
    alignItems: 'center',
    flex: 1,
  },
  internationalIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  internationalValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
  },
  internationalLabel: {
    fontSize: 10,
    color: '#999',
    textAlign: 'center',
  },
  divider: {
    height: 1,
    backgroundColor: '#f0f0f0',
    marginVertical: spacing.m,
  },
  topCountriesTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: spacing.s,
  },
  countryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.s,
  },
  countryFlag: {
    fontSize: 16,
    marginRight: spacing.s,
  },
  countryName: {
    fontSize: 13,
    color: '#333',
    width: 100,
  },
  countryBar: {
    flex: 1,
    height: 6,
    backgroundColor: '#f0f0f0',
    borderRadius: 3,
    marginHorizontal: spacing.s,
    overflow: 'hidden',
  },
  countryBarFill: {
    height: '100%',
    backgroundColor: theme.colors.primary,
    borderRadius: 3,
  },
  countryCount: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
    width: 30,
    textAlign: 'right',
  },
  // Treatment Specialties Styles
  specialtiesScroll: {
    marginHorizontal: -spacing.l,
    marginBottom: spacing.l,
  },
  specialtiesScrollContent: {
    paddingHorizontal: spacing.l,
    gap: spacing.m,
  },
  specialtyCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: spacing.m,
    width: 140,
    alignItems: 'center',
  },
  specialtyIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.s,
  },
  specialtyName: {
    fontSize: 12,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  successRateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  successRateValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#333',
  },
  successRateLabel: {
    fontSize: 10,
    color: '#999',
    marginBottom: spacing.xs,
  },
  proceduresRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  proceduresText: {
    fontSize: 10,
    color: '#666',
    marginLeft: 4,
  },
  // Chart Styles for Weekly Inquiry Trends
  chartLegend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.l,
    marginBottom: spacing.m,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 4,
  },
  legendText: {
    fontSize: 11,
    color: '#666',
  },
  barsContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
    gap: 2,
    height: 100,
  },
  bar: {
    width: 8,
    borderRadius: 4,
    minHeight: 4,
  },
  chartSummary: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: spacing.m,
    paddingTop: spacing.m,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  chartSummaryItem: {
    alignItems: 'center',
  },
  chartSummaryValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
  },
  chartSummaryLabel: {
    fontSize: 11,
    color: '#999',
  },
});
