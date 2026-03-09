/**
 * Admin App - Opinion Quality Review Screen (Medical Admin)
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

const MOCK_OPINIONS = [
  { id: 'OP001', caseId: 'CSE-0042', doctor: 'Dr. Arjun Sharma', specialty: 'Cardiology', treatment: 'Cardiac Bypass Surgery', submittedAt: '2025-03-01', status: 'PENDING_REVIEW', qualityScore: null, wordCount: 842 },
  { id: 'OP002', caseId: 'CSE-0040', doctor: 'Dr. Priya Nair', specialty: 'Oncology', treatment: 'Chemotherapy Protocol', submittedAt: '2025-02-28', status: 'APPROVED', qualityScore: 92, wordCount: 1205 },
  { id: 'OP003', caseId: 'CSE-0038', doctor: 'Dr. Rajesh Kumar', specialty: 'Orthopedics', treatment: 'Knee Replacement', submittedAt: '2025-02-27', status: 'FLAGGED', qualityScore: 45, wordCount: 320 },
  { id: 'OP004', caseId: 'CSE-0036', doctor: 'Dr. Sunita Reddy', specialty: 'Neurology', treatment: 'Spinal Fusion', submittedAt: '2025-02-27', status: 'PENDING_REVIEW', qualityScore: null, wordCount: 976 },
  { id: 'OP005', caseId: 'CSE-0034', doctor: 'Dr. Vikram Mehta', specialty: 'Hepatology', treatment: 'Liver Transplant Evaluation', submittedAt: '2025-02-26', status: 'APPROVED', qualityScore: 88, wordCount: 1580 },
];

const STATUS_FILTERS = ['ALL', 'PENDING_REVIEW', 'APPROVED', 'FLAGGED', 'REJECTED'] as const;

const statusColor = (s: string) => {
  switch (s) {
    case 'APPROVED': return C.success;
    case 'PENDING_REVIEW': return C.warning;
    case 'FLAGGED': return C.error;
    case 'REJECTED': return '#7f1d1d';
    default: return C.text3;
  }
};

const qualityColor = (score: number | null) => {
  if (score === null) return C.text3;
  if (score >= 80) return C.success;
  if (score >= 60) return C.warning;
  return C.error;
};

export default function OpinionsScreen() {
  const [filter, setFilter] = useState<string>('ALL');
  const [refreshing, setRefreshing] = useState(false);

  const filtered = MOCK_OPINIONS.filter(i => filter === 'ALL' || i.status === filter);
  const pendingCount = MOCK_OPINIONS.filter(i => i.status === 'PENDING_REVIEW').length;
  const flaggedCount = MOCK_OPINIONS.filter(i => i.status === 'FLAGGED').length;
  const avgQuality = MOCK_OPINIONS.filter(o => o.qualityScore !== null).reduce((sum, o) => sum + (o.qualityScore || 0), 0) / MOCK_OPINIONS.filter(o => o.qualityScore !== null).length;

  return (
    <View style={s.root}>
      {/* Stats */}
      <View style={s.statsRow}>
        <View style={s.stat}>
          <Text style={s.statVal}>{MOCK_OPINIONS.length}</Text>
          <Text style={s.statLabel}>Total</Text>
        </View>
        <View style={s.statDivider} />
        <View style={s.stat}>
          <Text style={[s.statVal, { color: C.warning }]}>{pendingCount}</Text>
          <Text style={s.statLabel}>Pending</Text>
        </View>
        <View style={s.statDivider} />
        <View style={s.stat}>
          <Text style={[s.statVal, { color: C.error }]}>{flaggedCount}</Text>
          <Text style={s.statLabel}>Flagged</Text>
        </View>
        <View style={s.statDivider} />
        <View style={s.stat}>
          <Text style={[s.statVal, { color: C.success }]}>{Math.round(avgQuality)}%</Text>
          <Text style={s.statLabel}>Avg Quality</Text>
        </View>
      </View>

      {/* Filter chips */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.filterStrip} contentContainerStyle={s.filterContent}>
        {STATUS_FILTERS.map(f => {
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
          const qc = qualityColor(item.qualityScore);
          return (
            <View style={[s.card, item.status === 'FLAGGED' && s.cardFlagged]}>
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

              <View style={s.doctorRow}>
                <View style={s.doctorDot}>
                  <Text style={s.doctorDotText}>{item.doctor[3]}</Text>
                </View>
                <View>
                  <Text style={s.doctorName}>{item.doctor}</Text>
                  <Text style={s.specialty}>{item.specialty}</Text>
                </View>
              </View>

              <View style={s.footer}>
                <View style={s.footerItem}>
                  <Ionicons name="document-text-outline" size={12} color={C.text3} />
                  <Text style={s.footerText}>{item.wordCount} words</Text>
                </View>
                {item.qualityScore !== null && (
                  <View style={s.footerItem}>
                    <Ionicons name="star-outline" size={12} color={qc} />
                    <Text style={[s.footerText, { color: qc, fontWeight: '700' }]}>{item.qualityScore}% quality</Text>
                  </View>
                )}
                <View style={s.footerItem}>
                  <Ionicons name="calendar-outline" size={12} color={C.text3} />
                  <Text style={s.footerText}>
                    {new Date(item.submittedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
                  </Text>
                </View>
              </View>

              {item.status === 'PENDING_REVIEW' && (
                <View style={s.actions}>
                  <TouchableOpacity style={s.approveBtn}>
                    <Ionicons name="checkmark" size={14} color="#FFF" />
                    <Text style={s.approveTxt}>Approve</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={s.flagBtn}>
                    <Ionicons name="flag-outline" size={14} color={C.warning} />
                    <Text style={s.flagTxt}>Flag</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          );
        }}
        ListEmptyComponent={
          <View style={s.empty}>
            <Ionicons name="document-text-outline" size={56} color={C.text3} />
            <Text style={s.emptyText}>No opinions to review</Text>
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
  cardFlagged: { borderLeftWidth: 4, borderLeftColor: C.error },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  caseRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  caseId: { fontSize: 12, fontWeight: '700', color: C.primary },
  pill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 99 },
  pillText: { fontSize: 11, fontWeight: '700', textTransform: 'uppercase' },
  treatment: { fontSize: 15, fontWeight: '700', color: C.text1, marginBottom: 10 },
  doctorRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  doctorDot: { width: 34, height: 34, borderRadius: 17, backgroundColor: C.primary + '15', justifyContent: 'center', alignItems: 'center' },
  doctorDotText: { fontSize: 14, fontWeight: '700', color: C.primary },
  doctorName: { fontSize: 13, fontWeight: '600', color: C.text1 },
  specialty: { fontSize: 11, color: C.text3 },
  footer: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, paddingTop: 10, borderTopWidth: 1, borderTopColor: C.border, marginBottom: 8 },
  footerItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  footerText: { fontSize: 11, color: C.text3 },
  actions: { flexDirection: 'row', gap: 10 },
  approveBtn: { flex: 1, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6, backgroundColor: C.success, borderRadius: 10, paddingVertical: 10 },
  approveTxt: { color: '#FFF', fontWeight: '700', fontSize: 13 },
  flagBtn: { flex: 1, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6, backgroundColor: C.warning + '15', borderRadius: 10, paddingVertical: 10, borderWidth: 1, borderColor: C.warning + '40' },
  flagTxt: { color: C.warning, fontWeight: '700', fontSize: 13 },
  empty: { alignItems: 'center', paddingVertical: 60, gap: 8 },
  emptyText: { fontSize: 14, color: C.text2 },
});
