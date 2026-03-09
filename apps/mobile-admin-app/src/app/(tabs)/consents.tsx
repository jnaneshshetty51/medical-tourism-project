/**
 * Admin App - Consent Logs Screen (Compliance Admin)
 */

import { useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  RefreshControl, ActivityIndicator, ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { complianceService, ConsentLog, ConsentType } from '@/services/api/compliance';

const C = {
  bg: '#F8FAFC', white: '#FFFFFF', primary: '#6366f1',
  success: '#10b981', warning: '#f59e0b', error: '#ef4444',
  text1: '#0F172A', text2: '#64748B', text3: '#94A3B8', border: '#E2E8F0',
};

const CONSENT_TYPES: { value: ConsentType | ''; label: string }[] = [
  { value: '', label: 'All Types' },
  { value: 'MEDICAL_DISCLAIMER', label: 'Medical' },
  { value: 'NO_GUARANTEE', label: 'No Guarantee' },
  { value: 'DATA_PRIVACY', label: 'Data Privacy' },
  { value: 'TERMS_OF_SERVICE', label: 'Terms' },
  { value: 'TREATMENT_CONSENT', label: 'Treatment' },
];

const STATUS_FILTERS = ['ALL', 'ACCEPTED', 'REVOKED', 'PENDING'] as const;

const statusColor = (s: string) => {
  switch (s) {
    case 'ACCEPTED': return C.success;
    case 'REVOKED': return C.error;
    case 'PENDING': return C.warning;
    default: return C.text3;
  }
};

const typeShort = (t: string) =>
  t.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, c => c.toUpperCase());

export default function ConsentsScreen() {
  const router = useRouter();
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [typeFilter, setTypeFilter] = useState<ConsentType | ''>('');
  const [refreshing, setRefreshing] = useState(false);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['admin-consents', statusFilter, typeFilter],
    queryFn: () => complianceService.getConsentLogs({
      status: statusFilter === 'ALL' ? undefined : statusFilter as any,
      consentType: typeFilter || undefined,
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
        <Text style={s.errText}>Could not load consent logs</Text>
        <TouchableOpacity style={s.retryBtn} onPress={() => refetch()}><Text style={s.retryTxt}>Retry</Text></TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={s.root}>
      {/* Status filter */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.filterStrip} contentContainerStyle={s.filterContent}>
        {STATUS_FILTERS.map(f => {
          const active = statusFilter === f;
          const col = f === 'ACCEPTED' ? C.success : f === 'REVOKED' ? C.error : f === 'PENDING' ? C.warning : C.primary;
          return (
            <TouchableOpacity key={f} style={[s.chip, active && { backgroundColor: col + '15', borderColor: col }]} onPress={() => setStatusFilter(f)}>
              <Text style={[s.chipText, active && { color: col, fontWeight: '700' }]}>{f}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Type filter */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.typeStrip} contentContainerStyle={s.filterContent}>
        {CONSENT_TYPES.map(t => {
          const active = typeFilter === t.value;
          return (
            <TouchableOpacity key={t.value || 'all'} style={[s.typeChip, active && s.typeChipActive]} onPress={() => setTypeFilter(t.value)}>
              <Text style={[s.typeChipText, active && s.typeChipTextActive]}>{t.label}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Count */}
      <View style={s.countWrap}>
        <Text style={s.countText}>{data?.total || 0} records</Text>
      </View>

      {/* List */}
      <FlatList
        data={data?.logs || []}
        keyExtractor={i => i.id}
        contentContainerStyle={s.list}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={C.primary} />}
        renderItem={({ item }: { item: ConsentLog }) => {
          const sc = statusColor(item.status);
          return (
            <View style={s.card}>
              <View style={s.cardTop}>
                <View style={s.patientIdRow}>
                  <Ionicons name="person-outline" size={13} color={C.text3} />
                  <Text style={s.patientId}>
                    {item.patientAnonymizedId || `Patient #${item.patientId?.substring(0, 8)}`}
                  </Text>
                </View>
                <View style={[s.pill, { backgroundColor: sc + '15' }]}>
                  <Text style={[s.pillText, { color: sc }]}>{item.status}</Text>
                </View>
              </View>
              <Text style={s.consentType}>{typeShort(item.consentType)}</Text>
              <View style={s.footer}>
                <View style={s.footerItem}>
                  <Ionicons name="document-text-outline" size={12} color={C.text3} />
                  <Text style={s.footerText}>v{item.version}</Text>
                </View>
                {item.acceptedAt && (
                  <View style={s.footerItem}>
                    <Ionicons name="checkmark-outline" size={12} color={C.success} />
                    <Text style={[s.footerText, { color: C.success }]}>
                      {new Date(item.acceptedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </Text>
                  </View>
                )}
                {item.revokedAt && (
                  <View style={s.footerItem}>
                    <Ionicons name="close-outline" size={12} color={C.error} />
                    <Text style={[s.footerText, { color: C.error }]}>
                      Revoked {new Date(item.revokedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
                    </Text>
                  </View>
                )}
              </View>
            </View>
          );
        }}
        ListEmptyComponent={
          <View style={s.empty}>
            <Ionicons name="clipboard-outline" size={56} color={C.text3} />
            <Text style={s.emptyText}>No consent records found</Text>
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
  filterStrip: { backgroundColor: C.white, borderBottomWidth: 1, borderBottomColor: C.border, maxHeight: 54 },
  filterContent: { paddingHorizontal: 16, paddingVertical: 10, gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 99, backgroundColor: C.white, borderWidth: 1.5, borderColor: C.border },
  chipText: { fontSize: 12, fontWeight: '600', color: C.text2 },
  typeStrip: { backgroundColor: C.bg, maxHeight: 50 },
  typeChip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, backgroundColor: C.white, marginLeft: 8, borderWidth: 1, borderColor: C.border },
  typeChipActive: { backgroundColor: C.primary, borderColor: C.primary },
  typeChipText: { fontSize: 12, color: C.text2, fontWeight: '500' },
  typeChipTextActive: { color: '#FFF', fontWeight: '700' },
  countWrap: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 4 },
  countText: { fontSize: 12, color: C.text3 },
  list: { padding: 16, paddingBottom: 32 },
  card: {
    backgroundColor: C.white, borderRadius: 14, padding: 14, marginBottom: 10,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 6, elevation: 2,
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  patientIdRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  patientId: { fontSize: 12, color: C.text3, fontWeight: '500' },
  pill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 99 },
  pillText: { fontSize: 11, fontWeight: '700', textTransform: 'uppercase' },
  consentType: { fontSize: 15, fontWeight: '700', color: C.text1, marginBottom: 8 },
  footer: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  footerItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  footerText: { fontSize: 11, color: C.text3 },
  empty: { alignItems: 'center', paddingVertical: 60, gap: 8 },
  emptyText: { fontSize: 14, color: C.text2 },
});
