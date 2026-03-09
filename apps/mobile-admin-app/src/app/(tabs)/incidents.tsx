/**
 * Admin App - Incidents Screen (Compliance Admin)
 */

import { useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  RefreshControl, ActivityIndicator, ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { complianceService, Incident, IncidentSeverity, IncidentStatus } from '@/services/api/compliance';

const C = {
  bg: '#F8FAFC', white: '#FFFFFF', primary: '#6366f1',
  success: '#10b981', warning: '#f59e0b', error: '#ef4444', info: '#3b82f6',
  text1: '#0F172A', text2: '#64748B', text3: '#94A3B8', border: '#E2E8F0',
};

const SEVERITY_COLORS: Record<IncidentSeverity, string> = {
  LOW: C.success, MEDIUM: C.warning, HIGH: C.error, CRITICAL: '#7f1d1d',
};
const STATUS_COLORS: Record<IncidentStatus, string> = {
  REPORTED: C.info, INVESTIGATING: C.warning, RESOLVED: C.success,
  CLOSED: C.text3, ESCALATED: C.error,
};

const SEV_FILTERS = ['ALL', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW'] as const;

export default function IncidentsScreen() {
  const router = useRouter();
  const [sevFilter, setSevFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [refreshing, setRefreshing] = useState(false);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['admin-incidents', sevFilter, statusFilter],
    queryFn: () => complianceService.getIncidents({
      severity: sevFilter === 'ALL' ? undefined : sevFilter as IncidentSeverity,
      status: statusFilter === 'ALL' ? undefined : statusFilter as IncidentStatus,
      limit: 50,
    }),
    staleTime: 60_000,
    retry: 1,
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  if (isLoading && !data) {
    return <View style={s.center}><ActivityIndicator size="large" color={C.primary} /></View>;
  }

  if (error) {
    return (
      <View style={s.center}>
        <Ionicons name="alert-circle-outline" size={48} color={C.error} />
        <Text style={s.errText}>Could not load incidents</Text>
        <TouchableOpacity style={s.retryBtn} onPress={() => refetch()}><Text style={s.retryTxt}>Retry</Text></TouchableOpacity>
      </View>
    );
  }

  const criticalCount = (data?.incidents || []).filter(i => i.severity === 'CRITICAL').length;

  return (
    <View style={s.root}>
      {/* Summary */}
      <View style={s.statsRow}>
        <View style={s.stat}>
          <Text style={s.statVal}>{data?.total || 0}</Text>
          <Text style={s.statLabel}>Total</Text>
        </View>
        <View style={s.statDivider} />
        <View style={s.stat}>
          <Text style={[s.statVal, { color: C.error }]}>{criticalCount}</Text>
          <Text style={s.statLabel}>Critical</Text>
        </View>
        <View style={s.statDivider} />
        <View style={s.stat}>
          <Text style={[s.statVal, { color: C.warning }]}>
            {(data?.incidents || []).filter(i => i.status === 'INVESTIGATING').length}
          </Text>
          <Text style={s.statLabel}>Investigating</Text>
        </View>
        <View style={s.statDivider} />
        <View style={s.stat}>
          <Text style={[s.statVal, { color: C.success }]}>
            {(data?.incidents || []).filter(i => i.status === 'RESOLVED').length}
          </Text>
          <Text style={s.statLabel}>Resolved</Text>
        </View>
      </View>

      {/* Severity filter */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.filterStrip} contentContainerStyle={s.filterContent}>
        {SEV_FILTERS.map(f => {
          const active = sevFilter === f;
          const col = f === 'ALL' ? C.primary : SEVERITY_COLORS[f as IncidentSeverity];
          return (
            <TouchableOpacity key={f} style={[s.chip, active && { backgroundColor: col + '15', borderColor: col }]} onPress={() => setSevFilter(f)}>
              <Text style={[s.chipText, active && { color: col, fontWeight: '700' }]}>{f}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* List */}
      <FlatList
        data={data?.incidents || []}
        keyExtractor={i => i.id}
        contentContainerStyle={s.list}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={C.primary} />}
        renderItem={({ item }: { item: Incident }) => {
          const sc = SEVERITY_COLORS[item.severity];
          const stc = STATUS_COLORS[item.status];
          return (
            <TouchableOpacity
              style={[s.card, item.severity === 'CRITICAL' && s.cardCritical]}
              onPress={() => router.push(`/(pages)/compliance/incidents/${item.id}` as any)}
              activeOpacity={0.8}
            >
              <View style={s.cardTop}>
                <View style={[s.sevPill, { backgroundColor: sc + '15' }]}>
                  <Text style={[s.sevText, { color: sc }]}>{item.severity}</Text>
                </View>
                <View style={[s.statusPill, { backgroundColor: stc + '15' }]}>
                  <Text style={[s.statusText, { color: stc }]}>{item.status}</Text>
                </View>
              </View>
              <Text style={s.incidentTitle}>{item.title}</Text>
              <Text style={s.incidentDesc} numberOfLines={2}>{item.description}</Text>
              <View style={s.footer}>
                <View style={s.footerItem}>
                  <Ionicons name="flag-outline" size={12} color={C.text3} />
                  <Text style={s.footerText}>{item.type.replace(/_/g, ' ')}</Text>
                </View>
                <View style={s.footerItem}>
                  <Ionicons name="calendar-outline" size={12} color={C.text3} />
                  <Text style={s.footerText}>
                    {new Date(item.reportedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
          );
        }}
        ListEmptyComponent={
          <View style={s.empty}>
            <Ionicons name="shield-checkmark-outline" size={56} color={C.success} />
            <Text style={s.emptyText}>No incidents reported</Text>
          </View>
        }
      />
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12 },
  errText: { fontSize: 14, color: C.error },
  retryBtn: { backgroundColor: C.primary, borderRadius: 8, paddingHorizontal: 20, paddingVertical: 10 },
  retryTxt: { color: '#FFF', fontWeight: '600' },
  statsRow: { flexDirection: 'row', backgroundColor: C.white, borderBottomWidth: 1, borderBottomColor: C.border, paddingVertical: 14 },
  stat: { flex: 1, alignItems: 'center' },
  statVal: { fontSize: 22, fontWeight: '800', color: C.primary },
  statLabel: { fontSize: 10, color: C.text3, marginTop: 2, textTransform: 'uppercase', letterSpacing: 0.5 },
  statDivider: { width: 1, backgroundColor: C.border, marginVertical: 4 },
  filterStrip: { backgroundColor: C.white, borderBottomWidth: 1, borderBottomColor: C.border, maxHeight: 54 },
  filterContent: { paddingHorizontal: 16, paddingVertical: 10, gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 99, backgroundColor: C.white, borderWidth: 1.5, borderColor: C.border },
  chipText: { fontSize: 12, fontWeight: '600', color: C.text2 },
  list: { padding: 16, paddingBottom: 32 },
  card: {
    backgroundColor: C.white, borderRadius: 16, padding: 16, marginBottom: 12,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 3,
  },
  cardCritical: { borderLeftWidth: 4, borderLeftColor: '#7f1d1d' },
  cardTop: { flexDirection: 'row', gap: 8, marginBottom: 10 },
  sevPill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 99 },
  sevText: { fontSize: 11, fontWeight: '700', textTransform: 'uppercase' },
  statusPill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 99 },
  statusText: { fontSize: 11, fontWeight: '700', textTransform: 'uppercase' },
  incidentTitle: { fontSize: 15, fontWeight: '700', color: C.text1, marginBottom: 4 },
  incidentDesc: { fontSize: 13, color: C.text2, lineHeight: 18, marginBottom: 10 },
  footer: { flexDirection: 'row', gap: 14, paddingTop: 10, borderTopWidth: 1, borderTopColor: C.border },
  footerItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  footerText: { fontSize: 12, color: C.text3 },
  empty: { alignItems: 'center', paddingVertical: 60, gap: 8 },
  emptyText: { fontSize: 14, color: C.text2 },
});
