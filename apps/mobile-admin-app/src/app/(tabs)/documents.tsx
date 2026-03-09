/**
 * Admin App - Legal Documents Screen (Compliance Admin)
 */

import { View, Text, StyleSheet, FlatList, TouchableOpacity, ScrollView, RefreshControl } from 'react-native';
import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';

const C = {
  bg: '#F8FAFC', white: '#FFFFFF', primary: '#6366f1',
  success: '#10b981', warning: '#f59e0b', error: '#ef4444', info: '#3b82f6',
  text1: '#0F172A', text2: '#64748B', text3: '#94A3B8', border: '#E2E8F0',
};

const DOC_TYPES = [
  { id: 'terms', title: 'Terms of Service', version: 'v2.1', lastUpdated: '2025-01-15', status: 'ACTIVE', requiresConsent: true },
  { id: 'privacy', title: 'Privacy Policy', version: 'v3.0', lastUpdated: '2025-02-01', status: 'ACTIVE', requiresConsent: true },
  { id: 'medical', title: 'Medical Disclaimer', version: 'v1.5', lastUpdated: '2025-01-20', status: 'ACTIVE', requiresConsent: true },
  { id: 'noguarantee', title: 'No-Guarantee Acknowledgement', version: 'v1.2', lastUpdated: '2024-12-10', status: 'ACTIVE', requiresConsent: true },
  { id: 'data', title: 'Data Sharing Agreement', version: 'v2.0', lastUpdated: '2025-01-30', status: 'ACTIVE', requiresConsent: false },
  { id: 'cookie', title: 'Cookie Policy', version: 'v1.0', lastUpdated: '2024-11-01', status: 'ARCHIVED', requiresConsent: false },
];

const FILTERS = ['ALL', 'ACTIVE', 'ARCHIVED', 'DRAFT'] as const;

const statusColor = (s: string) => {
  switch (s) {
    case 'ACTIVE': return C.success;
    case 'ARCHIVED': return C.text3;
    case 'DRAFT': return C.warning;
    default: return C.text3;
  }
};

export default function DocumentsScreen() {
  const [filter, setFilter] = useState<string>('ALL');
  const [refreshing, setRefreshing] = useState(false);

  const filtered = DOC_TYPES.filter(d => filter === 'ALL' || d.status === filter);

  return (
    <View style={s.root}>
      {/* Stats */}
      <View style={s.statsRow}>
        <View style={s.stat}>
          <Text style={s.statVal}>{DOC_TYPES.length}</Text>
          <Text style={s.statLabel}>Total</Text>
        </View>
        <View style={s.statDivider} />
        <View style={s.stat}>
          <Text style={[s.statVal, { color: C.success }]}>{DOC_TYPES.filter(d => d.status === 'ACTIVE').length}</Text>
          <Text style={s.statLabel}>Active</Text>
        </View>
        <View style={s.statDivider} />
        <View style={s.stat}>
          <Text style={[s.statVal, { color: C.primary }]}>{DOC_TYPES.filter(d => d.requiresConsent).length}</Text>
          <Text style={s.statLabel}>Need Consent</Text>
        </View>
      </View>

      {/* Filter chips */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.filterStrip} contentContainerStyle={s.filterContent}>
        {FILTERS.map(f => {
          const active = filter === f;
          const col = f === 'ACTIVE' ? C.success : f === 'ARCHIVED' ? C.text3 : f === 'DRAFT' ? C.warning : C.primary;
          return (
            <TouchableOpacity key={f} style={[s.chip, active && { backgroundColor: col + '15', borderColor: col }]} onPress={() => setFilter(f)}>
              <Text style={[s.chipText, active && { color: col, fontWeight: '700' }]}>{f}</Text>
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
          return (
            <TouchableOpacity style={s.card} activeOpacity={0.8}>
              <View style={s.cardTop}>
                <View style={s.iconWrap}>
                  <Ionicons name="document-text-outline" size={22} color={C.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={s.docTitle}>{item.title}</Text>
                  <Text style={s.docVersion}>Version {item.version}</Text>
                </View>
                <View style={[s.pill, { backgroundColor: sc + '15' }]}>
                  <Text style={[s.pillText, { color: sc }]}>{item.status}</Text>
                </View>
              </View>

              <View style={s.footer}>
                <View style={s.footerItem}>
                  <Ionicons name="calendar-outline" size={12} color={C.text3} />
                  <Text style={s.footerText}>
                    Updated {new Date(item.lastUpdated).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </Text>
                </View>
                {item.requiresConsent && (
                  <View style={s.footerItem}>
                    <Ionicons name="checkmark-circle-outline" size={12} color={C.primary} />
                    <Text style={[s.footerText, { color: C.primary }]}>Requires consent</Text>
                  </View>
                )}
              </View>

              <View style={s.actions}>
                <TouchableOpacity style={s.viewBtn}>
                  <Ionicons name="eye-outline" size={14} color={C.primary} />
                  <Text style={s.viewTxt}>View</Text>
                </TouchableOpacity>
                {item.status === 'ACTIVE' && (
                  <TouchableOpacity style={s.editBtn}>
                    <Ionicons name="create-outline" size={14} color={C.text2} />
                    <Text style={s.editTxt}>New Version</Text>
                  </TouchableOpacity>
                )}
              </View>
            </TouchableOpacity>
          );
        }}
        ListEmptyComponent={
          <View style={s.empty}>
            <Ionicons name="documents-outline" size={56} color={C.text3} />
            <Text style={s.emptyText}>No documents found</Text>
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
  cardTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginBottom: 12 },
  iconWrap: { width: 44, height: 44, borderRadius: 12, backgroundColor: C.primary + '12', justifyContent: 'center', alignItems: 'center' },
  docTitle: { fontSize: 15, fontWeight: '700', color: C.text1, marginBottom: 2 },
  docVersion: { fontSize: 12, color: C.text3 },
  pill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 99 },
  pillText: { fontSize: 11, fontWeight: '700', textTransform: 'uppercase' },
  footer: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 12 },
  footerItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  footerText: { fontSize: 11, color: C.text3 },
  actions: { flexDirection: 'row', gap: 10 },
  viewBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: C.primary + '12', borderRadius: 8, paddingHorizontal: 14, paddingVertical: 8 },
  viewTxt: { color: C.primary, fontWeight: '600', fontSize: 13 },
  editBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: C.bg, borderRadius: 8, paddingHorizontal: 14, paddingVertical: 8, borderWidth: 1, borderColor: C.border },
  editTxt: { color: C.text2, fontWeight: '600', fontSize: 13 },
  empty: { alignItems: 'center', paddingVertical: 60, gap: 8 },
  emptyText: { fontSize: 14, color: C.text2 },
});
