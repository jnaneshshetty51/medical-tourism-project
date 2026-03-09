/**
 * Admin App - Dashboard (Clean Minimal Redesign)
 */

import { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  RefreshControl, Modal, ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../store/authStore';
import { AdminRole } from '../../config/roles';
import { BarChart } from '../../components/charts';
import { dashboardService, Alert } from '../../services/api/dashboard';
import { useSocket } from '../../hooks/useSocket';

const C = {
  bg: '#F8FAFC',
  white: '#FFFFFF',
  primary: '#6366f1',
  success: '#10b981',
  warning: '#f59e0b',
  error: '#ef4444',
  info: '#3b82f6',
  purple: '#8b5cf6',
  text1: '#0F172A',
  text2: '#64748B',
  text3: '#94A3B8',
  border: '#E2E8F0',
};

const getGreeting = () => {
  const h = new Date().getHours();
  return h < 12 ? 'Good Morning' : h < 18 ? 'Good Afternoon' : 'Good Evening';
};

const alertColor = (severity: Alert['severity']) => {
  switch (severity) {
    case 'CRITICAL': return C.error;
    case 'HIGH': return C.warning;
    case 'MEDIUM': return C.info;
    default: return C.text3;
  }
};

const alertIcon = (type: Alert['type']): any => {
  switch (type) {
    case 'SLA_VIOLATION': return 'time-outline';
    case 'COMPLICATION': return 'medical-outline';
    case 'PAYMENT_DISPUTE': return 'card-outline';
    case 'COMPLIANCE_RISK': return 'shield-checkmark-outline';
    default: return 'alert-circle-outline';
  }
};

const quickActions = [
  { label: 'Patients', icon: 'people', color: C.primary, route: '/(pages)/patients' },
  { label: 'Hospitals', icon: 'medical', color: C.info, route: '/(pages)/hospitals' },
  { label: 'Compliance', icon: 'shield-checkmark', color: C.warning, route: '/(pages)/compliance/index' },
  { label: 'Finance', icon: 'cash', color: C.success, route: '/(pages)/finance/overrides' },
  { label: 'Content', icon: 'document-text', color: C.purple, route: '/(pages)/content' },
  { label: 'Partners', icon: 'business', color: C.warning, route: '/(pages)/partners/onboarding' },
];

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

  useEffect(() => {
    if (!socket || !isConnected) return;
    const invalidate = () => queryClient.invalidateQueries({ queryKey: ['admin-dashboard'] });
    socket.on('dashboard:update', invalidate);
    socket.on('alert:new', invalidate);
    socket.on('case:updated', invalidate);
    return () => {
      socket.off('dashboard:update', invalidate);
      socket.off('alert:new', invalidate);
      socket.off('case:updated', invalidate);
    };
  }, [socket, isConnected, queryClient]);

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  if (role !== AdminRole.SUPER_ADMIN) {
    return (
      <View style={s.center}>
        <Ionicons name="grid-outline" size={48} color={C.text3} />
        <Text style={s.emptyTitle}>Role Dashboard</Text>
        <Text style={s.emptyText}>{role.replace(/_/g, ' ')} view coming soon</Text>
      </View>
    );
  }

  const kpis = dashboardData?.kpis;
  const alerts = dashboardData?.alerts || [];

  return (
    <ScrollView
      style={s.root}
      contentContainerStyle={{ paddingBottom: 32 }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={C.primary} />}
    >
      {/* ── Header ─────────────────────────────── */}
      <View style={s.header}>
        <View style={{ flex: 1 }}>
          <Text style={s.greeting}>{getGreeting()}</Text>
          <Text style={s.name}>{user?.name?.split(' ')[0] || 'Admin'} 👋</Text>
          <View style={[s.badge, { backgroundColor: isConnected ? '#D1FAE5' : '#F1F5F9' }]}>
            <View style={[s.dot, { backgroundColor: isConnected ? C.success : C.text3 }]} />
            <Text style={[s.badgeText, { color: isConnected ? C.success : C.text3 }]}>
              {isConnected ? 'Live' : 'Offline'}
            </Text>
          </View>
        </View>
        <TouchableOpacity style={s.avatar} onPress={() => router.push('/(pages)/profile')}>
          <Text style={s.avatarText}>{(user?.name || 'A')[0].toUpperCase()}</Text>
        </TouchableOpacity>
      </View>

      {/* ── KPI Strip ─────────────────────────── */}
      {isLoading ? (
        <ActivityIndicator color={C.primary} style={{ marginVertical: 24 }} />
      ) : (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.kpiStrip}>
          {[
            { label: 'SLA Breaches', value: kpis?.slaBreaches ?? 0, color: C.error, icon: 'alert-circle' },
            { label: 'Escalations', value: kpis?.openEscalations ?? 0, color: C.warning, icon: 'warning' },
            { label: 'Active Cases', value: kpis?.activeCasesByStage?.reduce((a: number, b: any) => a + b.count, 0) ?? 0, color: C.primary, icon: 'folder-open' },
            { label: 'Net Position', value: `$${((kpis?.financialSummary?.netPosition ?? 0) / 1000).toFixed(0)}K`, color: C.success, icon: 'cash' },
          ].map((k, i) => (
            <View key={i} style={s.kpiCard}>
              <View style={[s.kpiIcon, { backgroundColor: k.color + '15' }]}>
                <Ionicons name={k.icon as any} size={20} color={k.color} />
              </View>
              <Text style={[s.kpiValue, { color: k.color }]}>{k.value}</Text>
              <Text style={s.kpiLabel}>{k.label}</Text>
            </View>
          ))}
        </ScrollView>
      )}

      {/* ── Alerts ────────────────────────────── */}
      {alerts.length > 0 && (
        <View style={s.section}>
          <View style={s.sectionRow}>
            <Text style={s.sectionTitle}>Alerts</Text>
            <View style={[s.alertCount, { backgroundColor: C.error + '15' }]}>
              <Text style={[s.alertCountText, { color: C.error }]}>{alerts.length}</Text>
            </View>
          </View>
          {alerts.slice(0, 4).map((alert) => {
            const ac = alertColor(alert.severity);
            return (
              <TouchableOpacity key={alert.id} style={[s.alertCard, { borderLeftColor: ac }]} onPress={() => setSelectedAlert(alert)}>
                <View style={[s.alertIconWrap, { backgroundColor: ac + '12' }]}>
                  <Ionicons name={alertIcon(alert.type)} size={18} color={ac} />
                </View>
                <View style={{ flex: 1 }}>
                  <View style={s.alertRow}>
                    <Text style={s.alertTitle} numberOfLines={1}>{alert.title}</Text>
                    <View style={[s.pill, { backgroundColor: ac + '15' }]}>
                      <Text style={[s.pillText, { color: ac }]}>{alert.severity}</Text>
                    </View>
                  </View>
                  <Text style={s.alertMsg} numberOfLines={1}>{alert.message}</Text>
                  <Text style={s.alertTime}>{new Date(alert.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      )}

      {/* ── Charts ────────────────────────────── */}
      <View style={s.section}>
        <Text style={s.sectionTitle}>Analytics</Text>

        {/* Cases by Stage */}
        {kpis?.activeCasesByStage && (
          <View style={s.chartCard}>
            <View style={s.chartHeader}>
              <Ionicons name="folder-open" size={18} color={C.primary} />
              <Text style={s.chartTitle}>Active Cases by Stage</Text>
            </View>
            <BarChart
              data={kpis.activeCasesByStage.map((i: any) => ({ label: i.stage, value: i.count }))}
              height={160}
              color={C.primary}
            />
          </View>
        )}

        {/* Conversion Funnel */}
        {kpis?.conversionFunnel && (
          <View style={s.chartCard}>
            <View style={s.chartHeader}>
              <Ionicons name="trending-up" size={18} color={C.success} />
              <Text style={s.chartTitle}>Conversion Funnel</Text>
            </View>
            {kpis.conversionFunnel.map((stage: any, idx: number) => (
              <View key={idx} style={{ marginBottom: 12 }}>
                <View style={s.funnelBarBg}>
                  <View style={[s.funnelBarFill, { width: `${stage.percentage}%`, backgroundColor: C.success }]} />
                </View>
                <View style={s.funnelMeta}>
                  <Text style={s.funnelLabel}>{stage.stage}</Text>
                  <Text style={s.funnelVal}>{stage.count.toLocaleString()} ({stage.percentage}%)</Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Country Demand */}
        {kpis?.countryDemand && (
          <View style={s.chartCard}>
            <View style={s.chartHeader}>
              <Ionicons name="globe" size={18} color={C.info} />
              <Text style={s.chartTitle}>Country-wise Demand</Text>
            </View>
            <BarChart
              data={kpis.countryDemand.map((i: any) => ({ label: i.country, value: i.count }))}
              height={160}
              color={C.info}
            />
          </View>
        )}

        {/* Treatment Revenue */}
        {kpis?.treatmentRevenue && (
          <View style={s.chartCard}>
            <View style={s.chartHeader}>
              <Ionicons name="cash" size={18} color={C.success} />
              <Text style={s.chartTitle}>Treatment Revenue ($K)</Text>
            </View>
            <BarChart
              data={kpis.treatmentRevenue.map((i: any) => ({ label: i.treatment.substring(0, 8), value: Math.round(i.revenue / 1000) }))}
              height={160}
              color={C.success}
            />
          </View>
        )}

        {/* Hospital Ranking */}
        {kpis?.hospitalRanking && (
          <View style={s.chartCard}>
            <View style={s.chartHeader}>
              <Ionicons name="trophy" size={18} color={C.warning} />
              <Text style={s.chartTitle}>Hospital Ranking</Text>
            </View>
            {kpis.hospitalRanking.map((h: any, idx: number) => (
              <View key={idx} style={s.rankRow}>
                <View style={[s.rankNum, { backgroundColor: idx === 0 ? C.warning : C.primary }]}>
                  <Text style={s.rankNumText}>{idx + 1}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={s.rankName}>{h.hospital}</Text>
                  <Text style={s.rankMeta}>Score {h.score} · {h.cases} cases</Text>
                </View>
                {idx === 0 && <Ionicons name="star" size={18} color={C.warning} />}
              </View>
            ))}
          </View>
        )}

        {/* Financial Summary */}
        {kpis?.financialSummary && (
          <View style={s.chartCard}>
            <View style={s.chartHeader}>
              <Ionicons name="wallet" size={18} color={C.success} />
              <Text style={s.chartTitle}>Financial Summary</Text>
            </View>
            {[
              { label: 'Receivables', value: kpis.financialSummary.receivables, color: C.success },
              { label: 'Payables', value: kpis.financialSummary.payables, color: C.error },
              { label: 'Net Position', value: kpis.financialSummary.netPosition, color: kpis.financialSummary.netPosition >= 0 ? C.success : C.error },
            ].map((row, i) => (
              <View key={i} style={[s.finRow, i === 2 && s.finRowTotal]}>
                <Text style={s.finLabel}>{row.label}</Text>
                <Text style={[s.finValue, { color: row.color }]}>${(row.value / 1000).toFixed(0)}K</Text>
              </View>
            ))}
          </View>
        )}
      </View>

      {/* ── Quick Actions ──────────────────────── */}
      <View style={s.section}>
        <Text style={s.sectionTitle}>Quick Actions</Text>
        <View style={s.actionsGrid}>
          {quickActions.map((a, i) => (
            <TouchableOpacity key={i} style={s.actionCard} onPress={() => router.push(a.route as any)} activeOpacity={0.8}>
              <View style={[s.actionIcon, { backgroundColor: a.color + '15' }]}>
                <Ionicons name={a.icon as any} size={24} color={a.color} />
              </View>
              <Text style={s.actionLabel}>{a.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* ── Alert Modal ───────────────────────── */}
      <Modal visible={selectedAlert !== null} transparent animationType="fade" onRequestClose={() => setSelectedAlert(null)}>
        <TouchableOpacity style={s.overlay} activeOpacity={1} onPress={() => setSelectedAlert(null)}>
          <View style={s.modal}>
            {selectedAlert && (
              <>
                <View style={s.modalTop}>
                  <View style={[s.modalIcon, { backgroundColor: alertColor(selectedAlert.severity) + '15' }]}>
                    <Ionicons name={alertIcon(selectedAlert.type)} size={22} color={alertColor(selectedAlert.severity)} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={s.modalTitle}>{selectedAlert.title}</Text>
                    <View style={[s.pill, { backgroundColor: alertColor(selectedAlert.severity) + '15', alignSelf: 'flex-start', marginTop: 4 }]}>
                      <Text style={[s.pillText, { color: alertColor(selectedAlert.severity) }]}>{selectedAlert.severity}</Text>
                    </View>
                  </View>
                  <TouchableOpacity onPress={() => setSelectedAlert(null)}>
                    <Ionicons name="close" size={22} color={C.text3} />
                  </TouchableOpacity>
                </View>
                <Text style={s.modalMsg}>{selectedAlert.message}</Text>
                <Text style={s.modalTime}>{new Date(selectedAlert.timestamp).toLocaleString()}</Text>
                {selectedAlert.caseId && (
                  <TouchableOpacity style={s.modalBtn} onPress={() => { setSelectedAlert(null); router.push(`/(pages)/cases/${selectedAlert.caseId}` as any); }}>
                    <Text style={s.modalBtnText}>View Case</Text>
                  </TouchableOpacity>
                )}
              </>
            )}
          </View>
        </TouchableOpacity>
      </Modal>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  center: { flex: 1, backgroundColor: C.bg, justifyContent: 'center', alignItems: 'center', gap: 8 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: C.text1, marginTop: 12 },
  emptyText: { fontSize: 14, color: C.text2 },

  // Header
  header: {
    flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between',
    backgroundColor: C.white, paddingHorizontal: 20, paddingTop: 20, paddingBottom: 20,
    borderBottomWidth: 1, borderBottomColor: C.border,
  },
  greeting: { fontSize: 13, color: C.text2, fontWeight: '500', marginBottom: 2 },
  name: { fontSize: 24, fontWeight: '800', color: C.text1, marginBottom: 8, letterSpacing: -0.5 },
  badge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 99, alignSelf: 'flex-start' },
  dot: { width: 6, height: 6, borderRadius: 3, marginRight: 6 },
  badgeText: { fontSize: 12, fontWeight: '600' },
  avatar: {
    width: 44, height: 44, borderRadius: 22, backgroundColor: C.primary,
    justifyContent: 'center', alignItems: 'center',
    shadowColor: C.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4,
  },
  avatarText: { color: '#FFF', fontSize: 18, fontWeight: '700' },

  // KPI strip
  kpiStrip: { paddingHorizontal: 20, paddingVertical: 16, gap: 12 },
  kpiCard: {
    backgroundColor: C.white, borderRadius: 16, padding: 16, minWidth: 120,
    alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 3,
  },
  kpiIcon: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginBottom: 8 },
  kpiValue: { fontSize: 22, fontWeight: '800', letterSpacing: -0.5, marginBottom: 2 },
  kpiLabel: { fontSize: 11, color: C.text2, fontWeight: '500', textAlign: 'center' },

  // Sections
  section: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 4 },
  sectionRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12, gap: 8 },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: C.text1, marginBottom: 12, letterSpacing: -0.3 },
  alertCount: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 99 },
  alertCountText: { fontSize: 12, fontWeight: '700' },

  // Alert cards
  alertCard: {
    flexDirection: 'row', alignItems: 'flex-start', backgroundColor: C.white,
    borderRadius: 14, padding: 14, marginBottom: 10,
    borderLeftWidth: 4,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 6, elevation: 2,
    gap: 12,
  },
  alertIconWrap: { width: 36, height: 36, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  alertRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2 },
  alertTitle: { fontSize: 14, fontWeight: '700', color: C.text1, flex: 1, marginRight: 8 },
  alertMsg: { fontSize: 13, color: C.text2, marginBottom: 4 },
  alertTime: { fontSize: 11, color: C.text3 },

  // Pills
  pill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 99 },
  pillText: { fontSize: 10, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.3 },

  // Charts
  chartCard: {
    backgroundColor: C.white, borderRadius: 16, padding: 16, marginBottom: 14,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 3,
  },
  chartHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 16, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: C.border },
  chartTitle: { fontSize: 15, fontWeight: '700', color: C.text1 },

  // Funnel
  funnelBarBg: { height: 20, backgroundColor: '#F1F5F9', borderRadius: 10, overflow: 'hidden', marginBottom: 4 },
  funnelBarFill: { height: '100%', borderRadius: 10 },
  funnelMeta: { flexDirection: 'row', justifyContent: 'space-between' },
  funnelLabel: { fontSize: 12, color: C.text2 },
  funnelVal: { fontSize: 12, fontWeight: '600', color: C.text1 },

  // Ranking
  rankRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: C.border },
  rankNum: { width: 30, height: 30, borderRadius: 15, justifyContent: 'center', alignItems: 'center' },
  rankNumText: { color: '#FFF', fontSize: 13, fontWeight: '700' },
  rankName: { fontSize: 14, fontWeight: '600', color: C.text1 },
  rankMeta: { fontSize: 12, color: C.text2, marginTop: 1 },

  // Financial
  finRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: C.border },
  finRowTotal: { borderBottomWidth: 0, borderTopWidth: 2, borderTopColor: '#E2E8F0', marginTop: 4, paddingTop: 14 },
  finLabel: { fontSize: 14, color: C.text2, fontWeight: '500' },
  finValue: { fontSize: 17, fontWeight: '800' },

  // Quick actions
  actionsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  actionCard: {
    width: '30%', backgroundColor: C.white, borderRadius: 14, padding: 14,
    alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 6, elevation: 2,
  },
  actionIcon: { width: 48, height: 48, borderRadius: 24, justifyContent: 'center', alignItems: 'center', marginBottom: 8 },
  actionLabel: { fontSize: 11, fontWeight: '600', color: C.text1, textAlign: 'center' },

  // Modal
  overlay: { flex: 1, backgroundColor: 'rgba(15,23,42,0.4)', justifyContent: 'center', alignItems: 'center' },
  modal: {
    backgroundColor: C.white, borderRadius: 20, padding: 24, width: '90%', maxWidth: 400,
    shadowColor: '#000', shadowOffset: { width: 0, height: 20 }, shadowOpacity: 0.15, shadowRadius: 40, elevation: 20,
  },
  modalTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginBottom: 16 },
  modalIcon: { width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  modalTitle: { fontSize: 16, fontWeight: '700', color: C.text1, flex: 1 },
  modalMsg: { fontSize: 14, color: C.text2, lineHeight: 22, marginBottom: 12 },
  modalTime: { fontSize: 12, color: C.text3, marginBottom: 16 },
  modalBtn: { backgroundColor: C.primary, borderRadius: 12, padding: 14, alignItems: 'center' },
  modalBtnText: { color: '#FFF', fontSize: 15, fontWeight: '700' },
});
