/**
 * Admin App - Cases Screen (Clean Minimal Redesign)
 */

import { useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  TextInput, RefreshControl, ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';

const C = {
  bg: '#F8FAFC', white: '#FFFFFF', primary: '#6366f1',
  success: '#10b981', warning: '#f59e0b', error: '#ef4444', info: '#3b82f6',
  text1: '#0F172A', text2: '#64748B', text3: '#94A3B8', border: '#E2E8F0',
};

const STATUS_FILTERS = ['ALL', 'NEW', 'IN_PROGRESS', 'COMPLETED', 'CLOSED'] as const;

const statusColor = (status: string) => {
  switch (status) {
    case 'NEW': return C.info;
    case 'IN_PROGRESS': return C.warning;
    case 'COMPLETED': return C.success;
    case 'CLOSED': return C.text3;
    default: return C.primary;
  }
};

// Mock data — replace with actual API call when casesService is available
const MOCK_CASES = [
  { id: 'CSE001', patientName: 'Ravi Kumar', country: '🇮🇳', treatment: 'Cardiac Bypass Surgery', status: 'IN_PROGRESS', hospital: 'Apollo Hospitals', createdAt: '2025-02-10' },
  { id: 'CSE002', patientName: 'Maria Santos', country: '🇧🇷', treatment: 'Knee Replacement', status: 'NEW', hospital: 'Fortis Healthcare', createdAt: '2025-02-12' },
  { id: 'CSE003', patientName: 'Ali Hassan', country: '🇦🇪', treatment: 'Liver Transplant', status: 'COMPLETED', hospital: 'Max Super Speciality', createdAt: '2025-01-28' },
  { id: 'CSE004', patientName: 'Sofia Petrov', country: '🇷🇺', treatment: 'Spinal Fusion', status: 'IN_PROGRESS', hospital: 'Manipal Hospitals', createdAt: '2025-02-05' },
  { id: 'CSE005', patientName: 'Chen Wei', country: '🇨🇳', treatment: 'IVF Treatment', status: 'CLOSED', hospital: 'Rainbow IVF', createdAt: '2025-01-15' },
];

export default function CasesScreen() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<string>('ALL');
  const [refreshing, setRefreshing] = useState(false);

  const filtered = MOCK_CASES.filter(c => {
    const matchFilter = filter === 'ALL' || c.status === filter;
    const matchSearch = !search || c.patientName.toLowerCase().includes(search.toLowerCase()) || c.treatment.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  return (
    <View style={s.root}>
      {/* Search */}
      <View style={s.searchWrap}>
        <Ionicons name="search" size={18} color={C.text3} style={{ marginRight: 8 }} />
        <TextInput
          style={s.searchInput}
          placeholder="Search cases, patients..."
          placeholderTextColor={C.text3}
          value={search}
          onChangeText={setSearch}
        />
        {search ? (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Ionicons name="close-circle" size={18} color={C.text3} />
          </TouchableOpacity>
        ) : null}
      </View>

      {/* Filters */}
      <FlatList
        horizontal
        data={STATUS_FILTERS}
        keyExtractor={i => i}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={s.filters}
        renderItem={({ item }) => {
          const active = filter === item;
          return (
            <TouchableOpacity
              style={[s.chip, active && s.chipActive]}
              onPress={() => setFilter(item)}
            >
              <Text style={[s.chipText, active && s.chipTextActive]}>{item.replace('_', ' ')}</Text>
            </TouchableOpacity>
          );
        }}
      />

      {/* List */}
      <FlatList
        data={filtered}
        keyExtractor={i => i.id}
        contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={async () => { setRefreshing(true); setTimeout(() => setRefreshing(false), 800); }} tintColor={C.primary} />}
        renderItem={({ item }) => {
          const sc = statusColor(item.status);
          return (
            <TouchableOpacity style={s.card} onPress={() => router.push(`/(pages)/cases/${item.id}` as any)} activeOpacity={0.8}>
              <View style={s.cardTop}>
                <View style={s.caseIdWrap}>
                  <Ionicons name="folder-open" size={14} color={C.primary} />
                  <Text style={s.caseId}>{item.id}</Text>
                </View>
                <View style={[s.pill, { backgroundColor: sc + '15' }]}>
                  <Text style={[s.pillText, { color: sc }]}>{item.status.replace('_', ' ')}</Text>
                </View>
              </View>
              <Text style={s.treatment}>{item.treatment}</Text>
              <View style={s.cardMeta}>
                <Text style={s.patient}>{item.country} {item.patientName}</Text>
                <Text style={s.dot}>·</Text>
                <Text style={s.hospital}>{item.hospital}</Text>
              </View>
              <Text style={s.date}>{new Date(item.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</Text>
            </TouchableOpacity>
          );
        }}
        ListEmptyComponent={
          <View style={s.empty}>
            <Ionicons name="folder-open-outline" size={48} color={C.text3} />
            <Text style={s.emptyTitle}>No cases found</Text>
            <Text style={s.emptyText}>Try adjusting your search or filter</Text>
          </View>
        }
      />
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  searchWrap: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: C.white, borderRadius: 14, marginHorizontal: 16, marginTop: 12,
    paddingHorizontal: 14, height: 48,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 6, elevation: 2,
  },
  searchInput: { flex: 1, fontSize: 15, color: C.text1 },
  filters: { paddingHorizontal: 16, paddingVertical: 12, gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 99, backgroundColor: C.white, borderWidth: 1.5, borderColor: C.border },
  chipActive: { backgroundColor: C.primary, borderColor: C.primary },
  chipText: { fontSize: 12, fontWeight: '600', color: C.text2 },
  chipTextActive: { color: '#FFF' },
  card: {
    backgroundColor: C.white, borderRadius: 16, padding: 16, marginBottom: 12,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 3,
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  caseIdWrap: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  caseId: { fontSize: 12, fontWeight: '700', color: C.primary },
  pill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 99 },
  pillText: { fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.3 },
  treatment: { fontSize: 16, fontWeight: '700', color: C.text1, marginBottom: 6 },
  cardMeta: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 },
  patient: { fontSize: 13, color: C.text2, fontWeight: '500' },
  dot: { color: C.text3 },
  hospital: { fontSize: 13, color: C.text2, flex: 1 },
  date: { fontSize: 12, color: C.text3, marginTop: 4 },
  empty: { alignItems: 'center', paddingVertical: 60, gap: 8 },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: C.text2, marginTop: 8 },
  emptyText: { fontSize: 13, color: C.text3 },
});
