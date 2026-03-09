/**
 * Admin App - SLA Monitoring Screen (Operations Admin)
 */

import { View, Text, StyleSheet, FlatList, ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';

const C = {
  bg: '#F8FAFC', white: '#FFFFFF', primary: '#6366f1',
  success: '#10b981', warning: '#f59e0b', error: '#ef4444', info: '#3b82f6',
  text1: '#0F172A', text2: '#64748B', text3: '#94A3B8', border: '#E2E8F0',
};

const MOCK_SLA = [
  { id: '1', caseId: 'CSE-0042', patient: 'Ravi Kumar', treatment: 'Cardiac Bypass', stage: 'Quote Response', deadline: new Date(Date.now() + 2 * 3600000).toISOString(), breached: false, hoursLeft: 2 },
  { id: '2', caseId: 'CSE-0038', patient: 'Maria Santos', treatment: 'Knee Replacement', stage: 'Case Assignment', deadline: new Date(Date.now() - 3600000).toISOString(), breached: true, hoursLeft: -1 },
  { id: '3', caseId: 'CSE-0035', patient: 'Ali Hassan', treatment: 'Liver Transplant', stage: 'Opinion Delivery', deadline: new Date(Date.now() + 5 * 3600000).toISOString(), breached: false, hoursLeft: 5 },
  { id: '4', caseId: 'CSE-0031', patient: 'Sofia Petrov', treatment: 'Spinal Fusion', stage: 'Hospital Acceptance', deadline: new Date(Date.now() + 24 * 3600000).toISOString(), breached: false, hoursLeft: 24 },
  { id: '5', caseId: 'CSE-0029', patient: 'Chen Wei', treatment: 'IVF Treatment', stage: 'Quote Response', deadline: new Date(Date.now() - 2 * 3600000).toISOString(), breached: true, hoursLeft: -2 },
];

const FILTERS = ['ALL', 'BREACHED', 'AT_RISK', 'ON_TRACK'] as const;

const urgencyColor = (hoursLeft: number, breached: boolean) => {
  if (breached) return C.error;
  if (hoursLeft <= 4) return C.warning;
  return C.success;
};

const urgencyLabel = (hoursLeft: number, breached: boolean) => {
  if (breached) return 'SLA BREACHED';
  if (hoursLeft <= 4) return 'AT RISK';
  return 'ON TRACK';
};

export default function SLAScreen() {
  const [filter, setFilter] = useState<string>('ALL');
  const [refreshing, setRefreshing] = useState(false);

  const filtered = MOCK_SLA.filter(item => {
    if (filter === 'ALL') return true;
    if (filter === 'BREACHED') return item.breached;
    if (filter === 'AT_RISK') return !item.breached && item.hoursLeft <= 4;
    if (filter === 'ON_TRACK') return !item.breached && item.hoursLeft > 4;
    return true;
  });

  const breachedCount = MOCK_SLA.filter(i => i.breached).length;
  const atRiskCount = MOCK_SLA.filter(i => !i.breached && i.hoursLeft <= 4).length;

  return (
    <View style={s.root}>
      {/* Stats */}
      <View style={s.statsRow}>
        <View style={s.stat}>
          <Text style={s.statVal}>{MOCK_SLA.length}</Text>
          <Text style={s.statLabel}>Active</Text>
        </View>
        <View style={s.statDivider} />
        <View style={s.stat}>
          <Text style={[s.statVal, { color: C.error }]}>{breachedCount}</Text>
          <Text style={s.statLabel}>Breached</Text>
        </View>
        <View style={s.statDivider} />
        <View style={s.stat}>
          <Text style={[s.statVal, { color: C.warning }]}>{atRiskCount}</Text>
          <Text style={s.statLabel}>At Risk</Text>
        </View>
        <View style={s.statDivider} />
        <View style={s.stat}>
          <Text style={[s.statVal, { color: C.success }]}>{MOCK_SLA.filter(i => !i.breached && i.hoursLeft > 4).length}</Text>
          <Text style={s.statLabel}>On Track</Text>
        </View>
      </View>

      {/* Filter chips */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.filterStrip} contentContainerStyle={s.filterContent}>
        {FILTERS.map(f => {
          const active = filter === f;
          const col = f === 'BREACHED' ? C.error : f === 'AT_RISK' ? C.warning : f === 'ON_TRACK' ? C.success : C.primary;
          return (
            <TouchableOpacity key={f} style={[s.chip, active && { backgroundColor: col + '15', borderColor: col }]} onPress={() => setFilter(f)}>
              <Text style={[s.chipText, active && { color: col, fontWeight: '700' }]}>{f.replace('_', ' ')}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* List */}
      <FlatList
        data={filtered}
        keyExtractor={i => i.id}
        contentContainerStyle={s.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); setTimeout(() => setRefreshing(false), 800); }} tintColor={C.primary} />}
        renderItem={({ item }) => {
          const uc = urgencyColor(item.hoursLeft, item.breached);
          const ul = urgencyLabel(item.hoursLeft, item.breached);
          return (
            <View style={[s.card, item.breached && s.cardBreached]}>
              <View style={s.cardTop}>
                <View style={s.caseRow}>
                  <Ionicons name="folder-open-outline" size={14} color={C.primary} />
                  <Text style={s.caseId}>{item.caseId}</Text>
                </View>
                <View style={[s.urgencyPill, { backgroundColor: uc + '15' }]}>
                  <View style={[s.urgencyDot, { backgroundColor: uc }]} />
                  <Text style={[s.urgencyText, { color: uc }]}>{ul}</Text>
                </View>
              </View>
              <Text style={s.treatment}>{item.treatment}</Text>
              <Text style={s.patient}>{item.patient}</Text>
              <View style={s.footer}>
                <View style={s.footerItem}>
                  <Ionicons name="git-branch-outline" size={12} color={C.text3} />
                  <Text style={s.footerText}>{item.stage}</Text>
                </View>
                <View style={s.footerItem}>
                  <Ionicons name="time-outline" size={12} color={uc} />
                  <Text style={[s.footerText, { color: uc }]}>
                    {item.breached
                      ? `${Math.abs(item.hoursLeft)}h overdue`
                      : `${item.hoursLeft}h remaining`}
                  </Text>
                </View>
              </View>
            </View>
          );
        }}
        ListEmptyComponent={
          <View style={s.empty}>
            <Ionicons name="checkmark-circle-outline" size={56} color={C.success} />
            <Text style={s.emptyText}>All SLAs on track</Text>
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
  cardBreached: { borderLeftWidth: 4, borderLeftColor: C.error },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  caseRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  caseId: { fontSize: 12, fontWeight: '700', color: C.primary },
  urgencyPill: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 99 },
  urgencyDot: { width: 6, height: 6, borderRadius: 3 },
  urgencyText: { fontSize: 10, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 },
  treatment: { fontSize: 15, fontWeight: '700', color: C.text1, marginBottom: 3 },
  patient: { fontSize: 13, color: C.text2, marginBottom: 10 },
  footer: { flexDirection: 'row', gap: 14, paddingTop: 10, borderTopWidth: 1, borderTopColor: C.border },
  footerItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  footerText: { fontSize: 12, color: C.text3 },
  empty: { alignItems: 'center', paddingVertical: 60, gap: 8 },
  emptyText: { fontSize: 14, color: C.text2 },
});
