/**
 * Admin App - Analytics Screen
 */

import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl, ActivityIndicator } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { dashboardService } from '../../services/api/dashboard';

const C = {
  bg: '#F8FAFC', white: '#FFFFFF', primary: '#6366f1',
  text1: '#0F172A', text2: '#64748B', text3: '#94A3B8', border: '#E2E8F0',
  success: '#10b981', warning: '#f59e0b', error: '#ef4444', info: '#3b82f6',
  purple: '#8b5cf6',
};

const TIME_FILTERS = [
  { label: '7D', value: '7d' },
  { label: '30D', value: '30d' },
  { label: '90D', value: '90d' },
  { label: '1Y', value: '1y' },
];

export default function AnalyticsScreen() {
  const [timeFilter, setTimeFilter] = useState('30d');
  const [refreshing, setRefreshing] = useState(false);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['admin-analytics-dashboard', timeFilter],
    queryFn: () => dashboardService.getDashboardData(),
    staleTime: 120_000,
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  if (isLoading && !data) {
    return (
      <View style={s.center}>
        <ActivityIndicator size="large" color={C.primary} />
        <Text style={s.loadingText}>Loading analytics...</Text>
      </View>
    );
  }

  if (error && !data) {
    return (
      <View style={s.center}>
        <Ionicons name="analytics-outline" size={48} color={C.error} />
        <Text style={s.errorText}>Error loading analytics</Text>
        <TouchableOpacity style={s.retryBtn} onPress={() => refetch()}>
          <Text style={s.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const metrics = (data?.kpis ?? undefined) as any;
  const alerts = (data?.alerts || []) as any[];

  return (
    <ScrollView
      style={s.root}
      contentContainerStyle={{ paddingBottom: 40 }}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={C.primary} />}
    >
      {/* Time filter */}
      <View style={s.filterRow}>
        {TIME_FILTERS.map(f => (
          <TouchableOpacity
            key={f.value}
            style={[s.filterBtn, timeFilter === f.value && s.filterBtnActive]}
            onPress={() => setTimeFilter(f.value)}
          >
            <Text style={[s.filterText, timeFilter === f.value && s.filterTextActive]}>{f.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* KPI Grid */}
      <View style={s.section}>
        <Text style={s.sectionTitle}>Key Metrics</Text>
        <View style={s.kpiGrid}>
          <KpiCard label="Total Cases" value={metrics?.totalCases ?? '—'} icon="folder-open" color={C.primary} />
          <KpiCard label="Active Cases" value={metrics?.activeCases ?? '—'} icon="pulse" color={C.info} />
          <KpiCard label="Completed" value={metrics?.completedCases ?? '—'} icon="checkmark-circle" color={C.success} />
          <KpiCard label="Revenue" value={metrics?.totalRevenue ? `$${Math.round(metrics.totalRevenue / 1000)}K` : '—'} icon="cash" color={C.purple} />
        </View>
      </View>

      {/* Case Status Breakdown */}
      {metrics?.casesByStatus && (
        <View style={s.section}>
          <Text style={s.sectionTitle}>Case Status Breakdown</Text>
          <View style={s.card}>
            {Object.entries(metrics.casesByStatus).map(([status, count], i, arr) => {
              const total = (Object.values(metrics.casesByStatus) as number[]).reduce((a, b) => a + b, 0);
              const pct = total > 0 ? Math.round(((count as number) / total) * 100) : 0;
              return (
                <React.Fragment key={status}>
                  <View style={s.barRow}>
                    <Text style={s.barLabel}>{status.replace(/_/g, ' ')}</Text>
                    <View style={s.barTrack}>
                      <View style={[s.barFill, { width: `${pct}%`, backgroundColor: C.primary }]} />
                    </View>
                    <Text style={s.barCount}>{count as number}</Text>
                  </View>
                  {i < arr.length - 1 && <View style={s.rowDivider} />}
                </React.Fragment>
              );
            })}
          </View>
        </View>
      )}

      {/* Treatment Demand */}
      {metrics?.topTreatments && metrics.topTreatments.length > 0 && (
        <View style={s.section}>
          <Text style={s.sectionTitle}>Top Treatments</Text>
          <View style={s.card}>
            {metrics.topTreatments.slice(0, 5).map((t: any, i: number, arr: any[]) => (
              <React.Fragment key={t.treatmentType || i}>
                <View style={s.rankRow}>
                  <View style={s.rankNum}>
                    <Text style={s.rankNumText}>{i + 1}</Text>
                  </View>
                  <Text style={s.rankLabel} numberOfLines={1}>{t.treatmentType || t.name || '—'}</Text>
                  <Text style={s.rankCount}>{t.count ?? t.total ?? '—'}</Text>
                </View>
                {i < arr.length - 1 && <View style={s.rowDivider} />}
              </React.Fragment>
            ))}
          </View>
        </View>
      )}

      {/* Active Alerts */}
      {alerts.length > 0 && (
        <View style={s.section}>
          <Text style={s.sectionTitle}>Active Alerts</Text>
          {alerts.slice(0, 5).map((alert: any) => {
            const color = alert.severity === 'critical' ? C.error : alert.severity === 'warning' ? C.warning : C.info;
            return (
              <View key={alert.id} style={[s.alertCard, { borderLeftColor: color }]}>
                <Text style={[s.alertType, { color }]}>{alert.type?.replace(/_/g, ' ').toUpperCase()}</Text>
                <Text style={s.alertMsg} numberOfLines={2}>{alert.message}</Text>
              </View>
            );
          })}
        </View>
      )}

      {/* Hospital Performance */}
      {metrics?.hospitalPerformance && metrics.hospitalPerformance.length > 0 && (
        <View style={s.section}>
          <Text style={s.sectionTitle}>Top Hospitals</Text>
          <View style={s.card}>
            {metrics.hospitalPerformance.slice(0, 5).map((h: any, i: number, arr: any[]) => (
              <React.Fragment key={h.hospitalId || i}>
                <View style={s.hospitalRow}>
                  <View style={s.hospitalIcon}>
                    <Ionicons name="business" size={16} color={C.primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={s.hospitalName} numberOfLines={1}>{h.hospitalName || '—'}</Text>
                    <Text style={s.hospitalMeta}>{h.casesConverted ?? h.count ?? 0} cases · {h.conversionRate ? `${h.conversionRate.toFixed(0)}% conv.` : ''}</Text>
                  </View>
                  <Text style={s.hospitalRevenue}>
                    {h.revenueGenerated ? `$${Math.round(h.revenueGenerated / 1000)}K` : ''}
                  </Text>
                </View>
                {i < arr.length - 1 && <View style={s.rowDivider} />}
              </React.Fragment>
            ))}
          </View>
        </View>
      )}
    </ScrollView>
  );
}

function KpiCard({ label, value, icon, color }: { label: string; value: string | number; icon: any; color: string }) {
  return (
    <View style={s.kpiCard}>
      <View style={[s.kpiIcon, { backgroundColor: color + '15' }]}>
        <Ionicons name={icon} size={20} color={color} />
      </View>
      <Text style={s.kpiValue}>{value}</Text>
      <Text style={s.kpiLabel}>{label}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12, backgroundColor: C.bg },
  loadingText: { fontSize: 14, color: C.text2 },
  errorText: { fontSize: 14, color: C.error },
  retryBtn: { backgroundColor: C.primary, borderRadius: 8, paddingHorizontal: 20, paddingVertical: 10 },
  retryText: { color: C.white, fontWeight: '600' },
  filterRow: {
    flexDirection: 'row', gap: 8, padding: 16,
    backgroundColor: C.white, borderBottomWidth: 1, borderBottomColor: C.border,
  },
  filterBtn: { flex: 1, paddingVertical: 8, borderRadius: 10, borderWidth: 1, borderColor: C.border, backgroundColor: C.bg, alignItems: 'center' },
  filterBtnActive: { backgroundColor: C.primary, borderColor: C.primary },
  filterText: { fontSize: 13, fontWeight: '600', color: C.text2 },
  filterTextActive: { color: C.white },
  section: { paddingHorizontal: 16, marginTop: 20 },
  sectionTitle: { fontSize: 11, fontWeight: '700', color: C.text3, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 10, marginLeft: 4 },
  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  kpiCard: {
    width: '47.5%', backgroundColor: C.white, borderRadius: 16, padding: 14,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
  },
  kpiIcon: { width: 36, height: 36, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginBottom: 10 },
  kpiValue: { fontSize: 22, fontWeight: '800', color: C.text1, marginBottom: 2 },
  kpiLabel: { fontSize: 11, color: C.text3 },
  card: {
    backgroundColor: C.white, borderRadius: 16, overflow: 'hidden',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
  },
  rowDivider: { height: 1, backgroundColor: C.border, marginHorizontal: 16 },
  barRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingVertical: 12 },
  barLabel: { fontSize: 12, color: C.text2, width: 90, fontWeight: '500' },
  barTrack: { flex: 1, height: 6, backgroundColor: C.bg, borderRadius: 3, overflow: 'hidden' },
  barFill: { height: 6, borderRadius: 3, minWidth: 4 },
  barCount: { fontSize: 12, fontWeight: '700', color: C.text1, width: 36, textAlign: 'right' },
  rankRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 12 },
  rankNum: { width: 26, height: 26, borderRadius: 8, backgroundColor: C.primary + '15', justifyContent: 'center', alignItems: 'center' },
  rankNumText: { fontSize: 12, fontWeight: '700', color: C.primary },
  rankLabel: { flex: 1, fontSize: 13, fontWeight: '600', color: C.text1 },
  rankCount: { fontSize: 13, fontWeight: '700', color: C.text2 },
  alertCard: {
    backgroundColor: C.white, borderRadius: 12, padding: 14, marginBottom: 8,
    borderLeftWidth: 4, borderLeftColor: C.warning,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 4, elevation: 1,
  },
  alertType: { fontSize: 10, fontWeight: '700', letterSpacing: 0.5, marginBottom: 4 },
  alertMsg: { fontSize: 13, color: C.text2, lineHeight: 18 },
  hospitalRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingVertical: 12 },
  hospitalIcon: { width: 32, height: 32, borderRadius: 8, backgroundColor: C.primary + '15', justifyContent: 'center', alignItems: 'center' },
  hospitalName: { fontSize: 13, fontWeight: '600', color: C.text1 },
  hospitalMeta: { fontSize: 11, color: C.text3 },
  hospitalRevenue: { fontSize: 13, fontWeight: '700', color: C.success },
});
