/**
 * Admin App - Data Privacy Acceptance Screen
 */

import { View, Text, StyleSheet, FlatList, RefreshControl, ActivityIndicator, TouchableOpacity } from 'react-native';
import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { complianceService, DataPrivacyAcceptance } from '@/services/api/compliance';

const C = {
  bg: '#F8FAFC', white: '#FFFFFF', primary: '#6366f1',
  success: '#10b981', warning: '#f59e0b', error: '#ef4444',
  text1: '#0F172A', text2: '#64748B', text3: '#94A3B8', border: '#E2E8F0',
};

export default function DataPrivacyScreen() {
  const [refreshing, setRefreshing] = useState(false);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['admin-data-privacy'],
    queryFn: () => complianceService.getDataPrivacyAcceptances(),
    staleTime: 120_000,
    retry: 1,
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  if (isLoading) {
    return <View style={s.center}><ActivityIndicator size="large" color={C.primary} /></View>;
  }

  if (error) {
    return (
      <View style={s.center}>
        <Ionicons name="alert-circle-outline" size={48} color={C.error} />
        <Text style={s.errText}>Could not load data privacy records</Text>
        <TouchableOpacity style={s.retryBtn} onPress={() => refetch()}><Text style={s.retryTxt}>Retry</Text></TouchableOpacity>
      </View>
    );
  }

  const records = data || [];
  const withDataSharing = records.filter(r => r.dataSharingConsent).length;
  const withMarketing = records.filter(r => r.marketingConsent).length;

  return (
    <View style={s.root}>
      {/* Stats */}
      <View style={s.statsRow}>
        <View style={s.stat}>
          <Text style={s.statVal}>{records.length}</Text>
          <Text style={s.statLabel}>Total</Text>
        </View>
        <View style={s.statDivider} />
        <View style={s.stat}>
          <Text style={[s.statVal, { color: C.success }]}>{withDataSharing}</Text>
          <Text style={s.statLabel}>Data Sharing</Text>
        </View>
        <View style={s.statDivider} />
        <View style={s.stat}>
          <Text style={[s.statVal, { color: C.primary }]}>{withMarketing}</Text>
          <Text style={s.statLabel}>Marketing</Text>
        </View>
      </View>

      <FlatList
        data={records}
        keyExtractor={r => r.id}
        contentContainerStyle={s.list}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={C.primary} />}
        renderItem={({ item }: { item: DataPrivacyAcceptance }) => (
          <View style={s.card}>
            <View style={s.cardTop}>
              <View style={s.patientRow}>
                <Ionicons name="person-outline" size={13} color={C.text3} />
                <Text style={s.patientId}>Patient #{item.patientId.substring(0, 8)}</Text>
              </View>
              <Text style={s.version}>Privacy v{item.privacyPolicyVersion}</Text>
            </View>

            <View style={s.consentsRow}>
              <View style={[s.consentChip, item.dataSharingConsent && s.consentChipOn]}>
                <Ionicons name={item.dataSharingConsent ? 'checkmark-circle' : 'close-circle'} size={14} color={item.dataSharingConsent ? C.success : C.error} />
                <Text style={[s.consentText, { color: item.dataSharingConsent ? C.success : C.error }]}>Data Sharing</Text>
              </View>
              <View style={[s.consentChip, item.marketingConsent && s.consentChipOn]}>
                <Ionicons name={item.marketingConsent ? 'checkmark-circle' : 'close-circle'} size={14} color={item.marketingConsent ? C.success : C.error} />
                <Text style={[s.consentText, { color: item.marketingConsent ? C.success : C.error }]}>Marketing</Text>
              </View>
            </View>

            <View style={s.footer}>
              <Ionicons name="calendar-outline" size={12} color={C.text3} />
              <Text style={s.footerText}>
                Accepted {new Date(item.acceptedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
              </Text>
            </View>
          </View>
        )}
        ListEmptyComponent={
          <View style={s.empty}>
            <Ionicons name="lock-closed-outline" size={56} color={C.text3} />
            <Text style={s.emptyText}>No data privacy records</Text>
          </View>
        }
      />
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12 },
  errText: { fontSize: 14, color: C.error, textAlign: 'center' },
  retryBtn: { backgroundColor: C.primary, borderRadius: 8, paddingHorizontal: 20, paddingVertical: 10 },
  retryTxt: { color: '#FFF', fontWeight: '600' },
  statsRow: { flexDirection: 'row', backgroundColor: C.white, borderBottomWidth: 1, borderBottomColor: C.border, paddingVertical: 14 },
  stat: { flex: 1, alignItems: 'center' },
  statVal: { fontSize: 22, fontWeight: '800', color: C.primary },
  statLabel: { fontSize: 10, color: C.text3, marginTop: 2, textTransform: 'uppercase', letterSpacing: 0.5 },
  statDivider: { width: 1, backgroundColor: C.border, marginVertical: 4 },
  list: { padding: 16, paddingBottom: 32 },
  card: {
    backgroundColor: C.white, borderRadius: 14, padding: 14, marginBottom: 10,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 6, elevation: 2,
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  patientRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  patientId: { fontSize: 13, fontWeight: '600', color: C.text2 },
  version: { fontSize: 11, color: C.text3 },
  consentsRow: { flexDirection: 'row', gap: 10, marginBottom: 10 },
  consentChip: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: C.bg, borderRadius: 99, paddingHorizontal: 10, paddingVertical: 5 },
  consentChipOn: { backgroundColor: C.success + '12' },
  consentText: { fontSize: 12, fontWeight: '600' },
  footer: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  footerText: { fontSize: 11, color: C.text3 },
  empty: { alignItems: 'center', paddingVertical: 60, gap: 8 },
  emptyText: { fontSize: 14, color: C.text2 },
});
