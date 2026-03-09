/**
 * Admin App - Patients Master View (Clean Minimal Redesign)
 */

import { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, RefreshControl, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { patientsService, Patient } from '../../services/api/patients';

const C = {
  bg: '#F8FAFC', white: '#FFFFFF', primary: '#6366f1',
  text1: '#0F172A', text2: '#64748B', text3: '#94A3B8', border: '#E2E8F0',
  success: '#10b981', warning: '#f59e0b', error: '#ef4444', info: '#3b82f6',
  purple: '#8b5cf6',
};

export default function PatientsScreen() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['admin-patients', searchQuery],
    queryFn: () => patientsService.getAll({ search: searchQuery }),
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
      </View>
    );
  }

  const renderPatient = ({ item }: { item: Patient }) => {
    const activeCases = item.cases?.filter(c => !c.isCancelled && c.status !== 'CLOSED').length || 0;
    const totalCases = item.cases?.length || 0;
    const consented = item.consentAccepted;

    const legalItems = [
      { key: 'terms', label: 'Terms', ok: item.legalAcceptance.termsAccepted },
      { key: 'privacy', label: 'Privacy', ok: item.legalAcceptance.privacyAccepted },
      { key: 'data', label: 'Data', ok: item.legalAcceptance.dataSharingAccepted },
      { key: 'medical', label: 'Medical', ok: item.legalAcceptance.medicalDisclaimerAccepted },
    ];

    return (
      <TouchableOpacity
        style={s.card}
        onPress={() => router.push(`/(pages)/patients/${item.id}` as any)}
        activeOpacity={0.8}
      >
        {/* Header: avatar + ID + meta + consent badge */}
        <View style={s.cardHeader}>
          <View style={s.avatar}>
            <Ionicons name="person" size={22} color={C.purple} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={s.patientId}>{item.anonymizedId}</Text>
            <View style={s.metaRow}>
              <Ionicons name="globe-outline" size={12} color={C.text3} />
              <Text style={s.metaText}>{item.country}</Text>
              <Text style={s.metaSep}>·</Text>
              <Ionicons name="language-outline" size={12} color={C.text3} />
              <Text style={s.metaText}>{item.language.toUpperCase()}</Text>
            </View>
          </View>
          <View style={[s.consentBadge, { backgroundColor: consented ? C.success + '15' : C.warning + '15' }]}>
            <Ionicons name={consented ? 'checkmark-circle' : 'time-outline'} size={12} color={consented ? C.success : C.warning} />
            <Text style={[s.consentText, { color: consented ? C.success : C.warning }]}>
              {consented ? 'Consented' : 'Pending'}
            </Text>
          </View>
        </View>

        {/* Case stats */}
        <View style={s.statsRow}>
          <View style={s.statItem}>
            <Text style={[s.statNum, { color: C.info }]}>{activeCases}</Text>
            <Text style={s.statLabel}>Active</Text>
          </View>
          <View style={s.statDivider} />
          <View style={s.statItem}>
            <Text style={[s.statNum, { color: C.text3 }]}>{totalCases - activeCases}</Text>
            <Text style={s.statLabel}>Past</Text>
          </View>
          <View style={s.statDivider} />
          <View style={s.statItem}>
            <Text style={[s.statNum, { color: C.text1 }]}>{totalCases}</Text>
            <Text style={s.statLabel}>Total</Text>
          </View>
        </View>

        {/* Legal chips */}
        {legalItems.some(l => l.ok) && (
          <View style={s.legalRow}>
            {legalItems.filter(l => l.ok).map(l => (
              <View key={l.key} style={s.legalChip}>
                <Ionicons name="checkmark" size={10} color={C.success} />
                <Text style={s.legalLabel}>{l.label}</Text>
              </View>
            ))}
          </View>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <View style={s.root}>
      {/* Search */}
      <View style={s.searchWrap}>
        <View style={s.searchBar}>
          <Ionicons name="search" size={18} color={C.text3} />
          <TextInput
            style={s.searchInput}
            placeholder="Search by ID, country..."
            placeholderTextColor={C.text3}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={18} color={C.text3} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* List */}
      <FlatList
        data={data?.patients || []}
        renderItem={renderPatient}
        keyExtractor={item => item.id}
        contentContainerStyle={s.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={C.primary} />}
        ListEmptyComponent={
          <View style={s.empty}>
            <Ionicons name="people-outline" size={56} color={C.text3} />
            <Text style={s.emptyText}>No patients found</Text>
          </View>
        }
      />
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },

  searchWrap: { backgroundColor: C.white, paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: C.border },
  searchBar: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: C.bg, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10,
    borderWidth: 1, borderColor: C.border,
  },
  searchInput: { flex: 1, fontSize: 14, color: C.text1 },

  list: { padding: 16, paddingBottom: 40 },
  card: {
    backgroundColor: C.white, borderRadius: 16, padding: 16, marginBottom: 10,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  avatar: { width: 46, height: 46, borderRadius: 23, backgroundColor: '#8b5cf620', justifyContent: 'center', alignItems: 'center' },
  patientId: { fontSize: 15, fontWeight: '700', color: C.text1, marginBottom: 3 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { fontSize: 12, color: C.text3 },
  metaSep: { fontSize: 12, color: C.text3 },
  consentBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, borderRadius: 99, paddingHorizontal: 8, paddingVertical: 4, alignSelf: 'flex-start' },
  consentText: { fontSize: 10, fontWeight: '700' },

  statsRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10, paddingBottom: 10, borderTopWidth: 1, borderTopColor: C.border, paddingTop: 10 },
  statItem: { flex: 1, alignItems: 'center' },
  statNum: { fontSize: 18, fontWeight: '800', marginBottom: 1 },
  statLabel: { fontSize: 11, color: C.text3 },
  statDivider: { width: 1, height: 32, backgroundColor: C.border },

  legalRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  legalChip: { flexDirection: 'row', alignItems: 'center', gap: 3, backgroundColor: C.success + '15', borderRadius: 99, paddingHorizontal: 8, paddingVertical: 3 },
  legalLabel: { fontSize: 11, color: C.success, fontWeight: '500' },

  empty: { alignItems: 'center', paddingVertical: 60, gap: 12 },
  emptyText: { fontSize: 14, color: C.text2 },
});
