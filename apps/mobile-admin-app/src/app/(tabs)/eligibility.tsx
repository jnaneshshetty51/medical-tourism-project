/**
 * Admin App - Eligibility Approval Screen (Medical Admin)
 */

import { useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  RefreshControl, ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const C = {
  bg: '#F8FAFC', white: '#FFFFFF', primary: '#6366f1',
  success: '#10b981', warning: '#f59e0b', error: '#ef4444', info: '#3b82f6',
  text1: '#0F172A', text2: '#64748B', text3: '#94A3B8', border: '#E2E8F0',
};

const MOCK_ELIGIBILITY = [
  { id: 'E001', caseId: 'CSE-0044', patient: 'Ravi Kumar', country: '🇮🇳', treatment: 'Cardiac Bypass Surgery', submittedAt: '2025-03-01', status: 'PENDING', riskScore: 72, hospital: 'Apollo Hospitals' },
  { id: 'E002', caseId: 'CSE-0043', patient: 'Li Wei', country: '🇨🇳', treatment: 'Liver Transplant', submittedAt: '2025-03-01', status: 'UNDER_REVIEW', riskScore: 85, hospital: 'Max Super Speciality' },
  { id: 'E003', caseId: 'CSE-0041', patient: 'Anna Müller', country: '🇩🇪', treatment: 'Spinal Fusion', submittedAt: '2025-02-28', status: 'APPROVED', riskScore: 45, hospital: 'Fortis Healthcare' },
  { id: 'E004', caseId: 'CSE-0040', patient: 'Omar Abdullah', country: '🇸🇦', treatment: 'Knee Replacement', submittedAt: '2025-02-27', status: 'REJECTED', riskScore: 91, hospital: 'Manipal Hospitals' },
  { id: 'E005', caseId: 'CSE-0039', patient: 'Priya Patel', country: '🇮🇳', treatment: 'IVF Treatment', submittedAt: '2025-02-27', status: 'PENDING', riskScore: 38, hospital: 'Rainbow IVF' },
];

const FILTERS = ['ALL', 'PENDING', 'UNDER_REVIEW', 'APPROVED', 'REJECTED'] as const;

const statusColor = (s: string) => {
  switch (s) {
    case 'APPROVED': return C.success;
    case 'PENDING': return C.warning;
    case 'UNDER_REVIEW': return C.info;
    case 'REJECTED': return C.error;
    default: return C.text3;
  }
};

const riskColor = (score: number) => {
  if (score >= 80) return C.error;
  if (score >= 60) return C.warning;
  return C.success;
};

export default function EligibilityScreen() {
  const [filter, setFilter] = useState<string>('ALL');
  const [refreshing, setRefreshing] = useState(false);

  const filtered = MOCK_ELIGIBILITY.filter(i => filter === 'ALL' || i.status === filter);
  const pendingCount = MOCK_ELIGIBILITY.filter(i => i.status === 'PENDING').length;
  const reviewCount = MOCK_ELIGIBILITY.filter(i => i.status === 'UNDER_REVIEW').length;

  return (
    <View style={s.root}>
      {/* Stats */}
      <View style={s.statsRow}>
        <View style={s.stat}>
          <Text style={s.statVal}>{MOCK_ELIGIBILITY.length}</Text>
          <Text style={s.statLabel}>Total</Text>
        </View>
        <View style={s.statDivider} />
        <View style={s.stat}>
          <Text style={[s.statVal, { color: C.warning }]}>{pendingCount}</Text>
          <Text style={s.statLabel}>Pending</Text>
        </View>
        <View style={s.statDivider} />
        <View style={s.stat}>
          <Text style={[s.statVal, { color: C.info }]}>{reviewCount}</Text>
          <Text style={s.statLabel}>In Review</Text>
        </View>
        <View style={s.statDivider} />
        <View style={s.stat}>
          <Text style={[s.statVal, { color: C.success }]}>{MOCK_ELIGIBILITY.filter(i => i.status === 'APPROVED').length}</Text>
          <Text style={s.statLabel}>Approved</Text>
        </View>
      </View>

      {/* Filter chips */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.filterStrip} contentContainerStyle={s.filterContent}>
        {FILTERS.map(f => {
          const active = filter === f;
          const col = f === 'ALL' ? C.primary : statusColor(f);
          return (
            <TouchableOpacity key={f} style={[s.chip, active && { backgroundColor: col + '15', borderColor: col }]} onPress={() => setFilter(f)}>
              <Text style={[s.chipText, active && { color: col, fontWeight: '700' }]}>{f.replace('_', ' ')}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <FlatList
        data={filtered}
        keyExtractor={i => i.id}
        contentContainerStyle={s.list}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); setTimeout(() => setRefreshing(false), 700); }} tintColor={C.primary} />}
        renderItem={({ item }) => {
          const sc = statusColor(item.status);
          const rc = riskColor(item.riskScore);
          return (
            <View style={s.card}>
              <View style={s.cardTop}>
                <View style={s.caseRow}>
                  <Ionicons name="folder-open-outline" size={13} color={C.primary} />
                  <Text style={s.caseId}>{item.caseId}</Text>
                </View>
                <View style={[s.pill, { backgroundColor: sc + '15' }]}>
                  <Text style={[s.pillText, { color: sc }]}>{item.status.replace('_', ' ')}</Text>
                </View>
              </View>

              <Text style={s.treatment}>{item.treatment}</Text>
              <Text style={s.patient}>{item.country} {item.patient} · {item.hospital}</Text>

              <View style={s.footer}>
                <View style={s.riskWrap}>
                  <Text style={s.riskLabel}>Risk</Text>
                  <View style={s.riskBar}>
                    <View style={[s.riskFill, { width: `${item.riskScore}%` as any, backgroundColor: rc }]} />
                  </View>
                  <Text style={[s.riskScore, { color: rc }]}>{item.riskScore}</Text>
                </View>
                <View style={s.footerItem}>
                  <Ionicons name="calendar-outline" size={12} color={C.text3} />
                  <Text style={s.footerText}>
                    {new Date(item.submittedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
                  </Text>
                </View>
              </View>

              {item.status === 'PENDING' && (
                <View style={s.actions}>
                  <TouchableOpacity style={s.approveBtn}>
                    <Ionicons name="checkmark" size={14} color="#FFF" />
                    <Text style={s.approveTxt}>Approve</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={s.rejectBtn}>
                    <Ionicons name="close" size={14} color={C.error} />
                    <Text style={s.rejectTxt}>Reject</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          );
        }}
        ListEmptyComponent={
          <View style={s.empty}>
            <Ionicons name="checkmark-circle-outline" size={56} color={C.text3} />
            <Text style={s.emptyText}>No eligibility requests</Text>
          </View>
        }
      />
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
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
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  caseRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  caseId: { fontSize: 12, fontWeight: '700', color: C.primary },
  pill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 99 },
  pillText: { fontSize: 11, fontWeight: '700', textTransform: 'uppercase' },
  treatment: { fontSize: 15, fontWeight: '700', color: C.text1, marginBottom: 4 },
  patient: { fontSize: 13, color: C.text2, marginBottom: 10 },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 10, borderTopWidth: 1, borderTopColor: C.border, marginBottom: 8 },
  riskWrap: { flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 },
  riskLabel: { fontSize: 11, color: C.text3, width: 28 },
  riskBar: { flex: 1, height: 5, backgroundColor: C.bg, borderRadius: 99, overflow: 'hidden', maxWidth: 80 },
  riskFill: { height: 5, borderRadius: 99 },
  riskScore: { fontSize: 12, fontWeight: '700', width: 28, textAlign: 'right' },
  footerItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  footerText: { fontSize: 11, color: C.text3 },
  actions: { flexDirection: 'row', gap: 10 },
  approveBtn: { flex: 1, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6, backgroundColor: C.success, borderRadius: 10, paddingVertical: 10 },
  approveTxt: { color: '#FFF', fontWeight: '700', fontSize: 13 },
  rejectBtn: { flex: 1, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6, backgroundColor: C.error + '12', borderRadius: 10, paddingVertical: 10, borderWidth: 1, borderColor: C.error + '30' },
  rejectTxt: { color: C.error, fontWeight: '700', fontSize: 13 },
  empty: { alignItems: 'center', paddingVertical: 60, gap: 8 },
  emptyText: { fontSize: 14, color: C.text2 },
});
