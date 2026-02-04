/**
 * Admin App - Super Admin Dashboard with Global KPIs and Real-Time Alerts
 */

import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl, Modal } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../store/authStore';
import { AdminRole } from '../../config/roles';
import { colors, spacing, typography, shadows } from '../../theme';
import { BarChart } from '../../components/charts';
import { dashboardService, Alert } from '../../services/api/dashboard';
import { useSocket } from '../../hooks/useSocket';

export default function DashboardScreen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const queryClient = useQueryClient();
  const role = user?.role || AdminRole.OPERATIONS_ADMIN;
  const [refreshing, setRefreshing] = useState(false);
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null);
  const { socket, isConnected } = useSocket();

  const { data: dashboardData, isLoading, refetch } = useQuery({
    queryKey: ['admin-dashboard', role],
    queryFn: () => dashboardService.getDashboardData(),
  });

  // Real-time dashboard updates via Socket.io
  useEffect(() => {
    if (!socket || !isConnected) return;

    const handleDashboardUpdate = (data: any) => {
      console.log('📊 Dashboard update received:', data);
      // Invalidate and refetch dashboard data
      queryClient.invalidateQueries({ queryKey: ['admin-dashboard'] });
    };

    const handleNewAlert = (data: { alert: Alert }) => {
      console.log('🚨 New alert received:', data);
      // Invalidate and refetch dashboard data to get new alerts
      queryClient.invalidateQueries({ queryKey: ['admin-dashboard'] });
    };

    const handleCaseUpdate = (data: any) => {
      console.log('📋 Case update received:', data);
      // Invalidate dashboard to refresh case metrics
      queryClient.invalidateQueries({ queryKey: ['admin-dashboard'] });
    };

    // Listen for dashboard updates
    socket.on('dashboard:update', handleDashboardUpdate);
    socket.on('alert:new', handleNewAlert);
    socket.on('case:updated', handleCaseUpdate);

    return () => {
      socket.off('dashboard:update', handleDashboardUpdate);
      socket.off('alert:new', handleNewAlert);
      socket.off('case:updated', handleCaseUpdate);
    };
  }, [socket, isConnected, queryClient]);

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const getAlertIcon = (type: Alert['type']) => {
    switch (type) {
      case 'SLA_VIOLATION':
        return 'time-outline';
      case 'COMPLICATION':
        return 'medical-outline';
      case 'PAYMENT_DISPUTE':
        return 'card-outline';
      case 'COMPLIANCE_RISK':
        return 'shield-checkmark-outline';
      default:
        return 'alert-circle-outline';
    }
  };

  const getAlertColor = (severity: Alert['severity']) => {
    switch (severity) {
      case 'CRITICAL':
        return colors.status.error;
      case 'HIGH':
        return colors.status.warning;
      case 'MEDIUM':
        return colors.status.info;
      case 'LOW':
        return colors.text.secondary;
      default:
        return colors.text.tertiary;
    }
  };

  // Only show Super Admin dashboard for Super Admin role
  if (role !== AdminRole.SUPER_ADMIN) {
    return (
      <ScrollView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.name}>{user?.name || 'Admin'}</Text>
          <Text style={styles.role}>{role.replace('_', ' ')} Dashboard</Text>
        </View>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Dashboard</Text>
          <Text style={styles.emptyText}>Role-specific dashboard coming soon</Text>
        </View>
      </ScrollView>
    );
  }

  const kpis = dashboardData?.kpis;
  const alerts = dashboardData?.alerts || [];

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Text style={styles.greeting}>Good {new Date().getHours() < 12 ? 'Morning' : new Date().getHours() < 18 ? 'Afternoon' : 'Evening'},</Text>
          <Text style={styles.name}>{user?.name?.split(' ')[0] || 'Admin'}</Text>
          <View style={[styles.statusBadge, { backgroundColor: isConnected ? colors.status.success + '15' : colors.text.tertiary + '15' }]}>
            <View style={[styles.statusDot, { backgroundColor: isConnected ? colors.status.success : colors.text.tertiary }]} />
            <Text style={[styles.statusText, { color: isConnected ? colors.status.success : colors.text.tertiary }]}>
              {isConnected ? 'System Online' : 'System Offline'}
            </Text>
          </View>
        </View>
        <TouchableOpacity
          style={styles.profileButton}
          onPress={() => router.push('/(pages)/profile')}
        >
          <View style={styles.avatarContainer}>
            <Ionicons name="person" size={24} color={colors.primary.DEFAULT} />
          </View>
        </TouchableOpacity>
      </View>

      {/* Real-Time Alerts */}
      {alerts.length > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Real-Time Alerts</Text>
            <TouchableOpacity onPress={() => router.push('/(pages)/alerts')}>
              <Text style={styles.viewAllText}>See All</Text>
            </TouchableOpacity>
          </View>
          {alerts.slice(0, 4).map((alert) => (
            <TouchableOpacity
              key={alert.id}
              style={styles.alertCard}
              onPress={() => setSelectedAlert(alert)}
            >
              <View style={[styles.alertIcon, { backgroundColor: getAlertColor(alert.severity) + '15' }]}>
                <Ionicons name={getAlertIcon(alert.type) as any} size={22} color={getAlertColor(alert.severity)} />
              </View>
              <View style={styles.alertContent}>
                <View style={styles.alertHeader}>
                  <Text style={styles.alertTitle} numberOfLines={1}>{alert.title}</Text>
                  <View style={[styles.severityPill, { backgroundColor: getAlertColor(alert.severity) + '15' }]}>
                    <Text style={[styles.severityText, { color: getAlertColor(alert.severity) }]}>
                      {alert.severity}
                    </Text>
                  </View>
                </View>
                <Text style={styles.alertMessage} numberOfLines={2}>{alert.message}</Text>
                <Text style={styles.alertTime}>
                  {new Date(alert.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {new Date(alert.timestamp).toLocaleDateString()}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Global KPIs */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Global KPIs</Text>

        {/* Active Cases by Stage */}
        <View style={styles.kpiCard}>
          <View style={styles.kpiHeader}>
            <Ionicons name="folder-open" size={20} color={colors.primary.DEFAULT} />
            <Text style={styles.kpiTitle}>Active Cases by Stage</Text>
          </View>
          {kpis?.activeCasesByStage && (
            <BarChart
              data={kpis.activeCasesByStage.map(item => ({
                label: item.stage,
                value: item.count,
              }))}
              height={180}
              color={colors.primary.DEFAULT}
            />
          )}
        </View>

        {/* Conversion Funnel */}
        <View style={styles.kpiCard}>
          <View style={styles.kpiHeader}>
            <Ionicons name="trending-up" size={20} color={colors.status.success} />
            <Text style={styles.kpiTitle}>Conversion Funnel (Lead → Treatment)</Text>
          </View>
          {kpis?.conversionFunnel && (
            <View style={styles.funnelContainer}>
              {kpis.conversionFunnel.map((stage, index) => (
                <View key={index} style={styles.funnelStage}>
                  <View style={styles.funnelBar}>
                    <View
                      style={[
                        styles.funnelFill,
                        {
                          width: `${stage.percentage}%`,
                          backgroundColor: colors.status.success,
                        },
                      ]}
                    />
                  </View>
                  <View style={styles.funnelInfo}>
                    <Text style={styles.funnelLabel}>{stage.stage}</Text>
                    <Text style={styles.funnelValue}>
                      {stage.count.toLocaleString()} ({stage.percentage}%)
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Country-wise Demand */}
        <View style={styles.kpiCard}>
          <View style={styles.kpiHeader}>
            <Ionicons name="globe" size={20} color={colors.status.info} />
            <Text style={styles.kpiTitle}>Country-wise Demand</Text>
          </View>
          {kpis?.countryDemand && (
            <BarChart
              data={kpis.countryDemand.map(item => ({
                label: item.country,
                value: item.count,
              }))}
              height={180}
              color={colors.status.info}
            />
          )}
        </View>

        {/* Treatment-wise Revenue */}
        <View style={styles.kpiCard}>
          <View style={styles.kpiHeader}>
            <Ionicons name="cash" size={20} color={colors.status.success} />
            <Text style={styles.kpiTitle}>Treatment-wise Revenue</Text>
          </View>
          {kpis?.treatmentRevenue && (
            <BarChart
              data={kpis.treatmentRevenue.map(item => ({
                label: item.treatment.substring(0, 10),
                value: item.revenue / 1000, // Convert to thousands
              }))}
              height={180}
              color={colors.status.success}
            />
          )}
          {kpis?.treatmentRevenue && (
            <View style={styles.revenueLabels}>
              {kpis.treatmentRevenue.map((item, index) => (
                <Text key={index} style={styles.revenueLabel}>
                  {item.treatment}: ${(item.revenue / 1000).toFixed(0)}K
                </Text>
              ))}
            </View>
          )}
        </View>

        {/* Hospital Performance Ranking */}
        <View style={styles.kpiCard}>
          <View style={styles.kpiHeader}>
            <Ionicons name="trophy" size={20} color={colors.secondary.DEFAULT} />
            <Text style={styles.kpiTitle}>Hospital Performance Ranking</Text>
          </View>
          {kpis?.hospitalRanking && (
            <View style={styles.rankingContainer}>
              {kpis.hospitalRanking.map((hospital, index) => (
                <View key={index} style={styles.rankingItem}>
                  <View style={styles.rankingPosition}>
                    <Text style={styles.rankingNumber}>{index + 1}</Text>
                  </View>
                  <View style={styles.rankingInfo}>
                    <Text style={styles.rankingName}>{hospital.hospital}</Text>
                    <View style={styles.rankingStats}>
                      <Text style={styles.rankingScore}>Score: {hospital.score}</Text>
                      <Text style={styles.rankingCases}>Cases: {hospital.cases}</Text>
                    </View>
                  </View>
                  <Ionicons name="star" size={20} color={colors.secondary.DEFAULT} />
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Key Metrics Grid */}
        <View style={styles.metricsGrid}>
          <View style={styles.metricCard}>
            <Ionicons name="alert-circle" size={24} color={colors.status.error} />
            <Text style={styles.metricValue}>{kpis?.slaBreaches || 0}</Text>
            <Text style={styles.metricLabel}>SLA Breaches</Text>
          </View>
          <View style={styles.metricCard}>
            <Ionicons name="warning" size={24} color={colors.status.warning} />
            <Text style={styles.metricValue}>{kpis?.openEscalations || 0}</Text>
            <Text style={styles.metricLabel}>Open Escalations</Text>
          </View>
        </View>

        {/* Financial Summary */}
        <View style={styles.kpiCard}>
          <View style={styles.kpiHeader}>
            <Ionicons name="wallet" size={20} color={colors.status.success} />
            <Text style={styles.kpiTitle}>Financial Summary</Text>
          </View>
          {kpis?.financialSummary && (
            <View style={styles.financialContainer}>
              <View style={styles.financialRow}>
                <Text style={styles.financialLabel}>Receivables:</Text>
                <Text style={[styles.financialValue, { color: colors.status.success }]}>
                  ${(kpis.financialSummary.receivables / 1000).toFixed(0)}K
                </Text>
              </View>
              <View style={styles.financialRow}>
                <Text style={styles.financialLabel}>Payables:</Text>
                <Text style={[styles.financialValue, { color: colors.status.error }]}>
                  ${(kpis.financialSummary.payables / 1000).toFixed(0)}K
                </Text>
              </View>
              <View style={[styles.financialRow, styles.financialRowTotal]}>
                <Text style={styles.financialLabel}>Net Position:</Text>
                <Text
                  style={[
                    styles.financialValue,
                    {
                      color:
                        kpis.financialSummary.netPosition >= 0
                          ? colors.status.success
                          : colors.status.error,
                    },
                  ]}
                >
                  ${(kpis.financialSummary.netPosition / 1000).toFixed(0)}K
                </Text>
              </View>
            </View>
          )}
        </View>
      </View>

      {/* Quick Actions */}
      {role === AdminRole.SUPER_ADMIN && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionsGrid}>
            <TouchableOpacity
              style={styles.actionCard}
              onPress={() => router.push('/(pages)/patients')}
            >
              <View style={[styles.actionIcon, { backgroundColor: colors.primary.DEFAULT + '20' }]}>
                <Ionicons name="people" size={28} color={colors.primary.DEFAULT} />
              </View>
              <Text style={styles.actionTitle}>Patient Management</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.actionCard}
              onPress={() => router.push('/(pages)/hospitals')}
            >
              <View style={[styles.actionIcon, { backgroundColor: colors.status.info + '20' }]}>
                <Ionicons name="medical" size={28} color={colors.status.info} />
              </View>
              <Text style={styles.actionTitle}>Hospital Management</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.actionCard}
              onPress={() => router.push('/(pages)/compliance/index')}
            >
              <View style={[styles.actionIcon, { backgroundColor: colors.status.warning + '20' }]}>
                <Ionicons name="shield-checkmark" size={28} color={colors.status.warning} />
              </View>
              <Text style={styles.actionTitle}>Compliance & Legal</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.actionCard}
              onPress={() => router.push('/(pages)/finance/overrides')}
            >
              <View style={[styles.actionIcon, { backgroundColor: colors.status.success + '20' }]}>
                <Ionicons name="cash" size={28} color={colors.status.success} />
              </View>
              <Text style={styles.actionTitle}>Financial Overrides</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.actionCard}
              onPress={() => router.push('/(pages)/content')}
            >
              <View style={[styles.actionIcon, { backgroundColor: colors.secondary.DEFAULT + '20' }]}>
                <Ionicons name="document-text" size={28} color={colors.secondary.DEFAULT} />
              </View>
              <Text style={styles.actionTitle}>Content Management</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.actionCard}
              onPress={() => router.push('/(pages)/partners/onboarding')}
            >
              <View style={[styles.actionIcon, { backgroundColor: colors.status.warning + '20' }]}>
                <Ionicons name="business" size={28} color={colors.status.warning} />
              </View>
              <Text style={styles.actionTitle}>Partner Onboarding</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Alert Detail Modal */}
      <Modal
        visible={selectedAlert !== null}
        transparent
        animationType="slide"
        onRequestClose={() => setSelectedAlert(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {selectedAlert && (
              <>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>{selectedAlert.title}</Text>
                  <TouchableOpacity onPress={() => setSelectedAlert(null)}>
                    <Ionicons name="close" size={24} color={colors.text.primary} />
                  </TouchableOpacity>
                </View>
                <View style={styles.modalBody}>
                  <Text style={styles.modalMessage}>{selectedAlert.message}</Text>
                  <View style={styles.modalMeta}>
                    <Text style={styles.modalMetaLabel}>Severity:</Text>
                    <Text style={[styles.modalMetaValue, { color: getAlertColor(selectedAlert.severity) }]}>
                      {selectedAlert.severity}
                    </Text>
                  </View>
                  <Text style={styles.modalTime}>
                    {new Date(selectedAlert.timestamp).toLocaleString()}
                  </Text>
                  {selectedAlert.caseId && (
                    <TouchableOpacity
                      style={styles.modalButton}
                      onPress={() => {
                        setSelectedAlert(null);
                        router.push(`/(pages)/cases/${selectedAlert.caseId}`);
                      }}
                    >
                      <Text style={styles.modalButtonText}>View Case</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: spacing.xl,
    paddingTop: spacing.xxl,
    backgroundColor: colors.background.secondary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  headerContent: {
    flex: 1,
  },
  greeting: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  name: {
    fontSize: typography.fontSize['3xl'],
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.s,
  },
  role: {
    display: 'none', // Hidden in new design
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: 100,
    alignSelf: 'flex-start',
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  statusText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.medium,
  },
  // Legacy styles kept for safety, but hidden or unused
  connectionStatus: { display: 'none' },
  connectionText: { display: 'none' },

  profileButton: {
    marginLeft: spacing.m,
  },
  avatarContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.primary.DEFAULT + '15',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.primary.DEFAULT + '30',
  },
  section: {
    padding: spacing.l,
    paddingTop: spacing.xl,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.m,
  },
  sectionTitle: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  viewAllText: {
    fontSize: typography.fontSize.sm,
    color: colors.primary.DEFAULT,
    fontWeight: typography.fontWeight.bold,
  },
  alertCard: {
    flexDirection: 'row',
    backgroundColor: colors.background.secondary,
    borderRadius: 16,
    padding: spacing.m,
    marginBottom: spacing.m,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 3,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  alertIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.m,
  },
  alertContent: {
    flex: 1,
    justifyContent: 'center',
  },
  alertHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  alertTitle: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    flex: 1,
    marginRight: spacing.s,
  },
  severityPill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  // Legacy severity styles
  severityBadge: { display: 'none' },

  severityText: {
    fontSize: 10,
    fontWeight: typography.fontWeight.bold,
    textTransform: 'uppercase',
  },
  alertMessage: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginBottom: 8,
    lineHeight: 20,
  },
  alertTime: {
    fontSize: typography.fontSize.xs,
    color: colors.text.tertiary,
    fontWeight: typography.fontWeight.medium,
  },
  kpiCard: {
    backgroundColor: colors.background.secondary,
    borderRadius: 16,
    padding: spacing.l,
    marginBottom: spacing.l,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 3,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  kpiHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.l,
    paddingBottom: spacing.m,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  kpiTitle: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginLeft: spacing.s,
  },
  funnelContainer: {
    gap: spacing.s,
  },
  funnelStage: {
    marginBottom: spacing.s,
  },
  funnelBar: {
    height: 24,
    backgroundColor: colors.background.primary,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: spacing.xs,
  },
  funnelFill: {
    height: '100%',
    borderRadius: 12,
  },
  funnelInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  funnelLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  funnelValue: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.primary,
  },
  revenueLabels: {
    marginTop: spacing.s,
    gap: spacing.xs,
  },
  revenueLabel: {
    fontSize: typography.fontSize.xs,
    color: colors.text.secondary,
  },
  rankingContainer: {
    gap: spacing.s,
  },
  rankingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.primary,
    borderRadius: 8,
    padding: spacing.s,
  },
  rankingPosition: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.primary.DEFAULT,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.m,
  },
  rankingNumber: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.inverse,
  },
  rankingInfo: {
    flex: 1,
  },
  rankingName: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  rankingStats: {
    flexDirection: 'row',
    gap: spacing.m,
  },
  rankingScore: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  rankingCases: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  metricsGrid: {
    flexDirection: 'row',
    gap: spacing.m,
    marginBottom: spacing.m,
  },
  metricCard: {
    flex: 1,
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    padding: spacing.m,
    alignItems: 'center',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 3,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  metricValue: {
    fontSize: typography.fontSize['2xl'],
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginTop: spacing.s,
  },
  metricLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginTop: spacing.xs,
    textAlign: 'center',
  },
  financialContainer: {
    gap: spacing.m,
  },
  financialRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.s,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  financialRowTotal: {
    borderBottomWidth: 0,
    borderTopWidth: 2,
    borderTopColor: colors.border.DEFAULT,
    paddingTop: spacing.m,
    marginTop: spacing.xs,
  },
  financialLabel: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
  },
  financialValue: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
  },
  emptyText: {
    fontSize: typography.fontSize.base,
    color: colors.text.tertiary,
    textAlign: 'center',
    padding: spacing.xl,
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.m,
  },
  actionCard: {
    width: '47%',
    backgroundColor: colors.background.secondary,
    borderRadius: 16,
    padding: spacing.l,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  actionIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.s,
  },
  actionTitle: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.primary,
    textAlign: 'center',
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
    flex: 1,
  },
  modalBody: {
    gap: spacing.m,
  },
  modalMessage: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
    lineHeight: 24,
  },
  modalMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s,
  },
  modalMetaLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  modalMetaValue: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.bold,
    textTransform: 'uppercase',
  },
  modalTime: {
    fontSize: typography.fontSize.sm,
    color: colors.text.tertiary,
  },
  modalButton: {
    backgroundColor: colors.primary.DEFAULT,
    borderRadius: 8,
    padding: spacing.m,
    alignItems: 'center',
    marginTop: spacing.s,
  },
  modalButtonText: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.inverse,
  },
});
