/**
 * Admin App - Partner Onboarding Screen
 */

import { useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  TextInput, RefreshControl, ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { partnersService, Partner, OnboardingStatus } from '@/services/api/partners';

const C = {
  bg: '#F8FAFC', white: '#FFFFFF', primary: '#6366f1',
  success: '#10b981', warning: '#f59e0b', error: '#ef4444', info: '#3b82f6',
  text1: '#0F172A', text2: '#64748B', text3: '#94A3B8', border: '#E2E8F0',
};

const STEPS: { key: OnboardingStatus; label: string; color: string }[] = [
  { key: 'NOT_STARTED', label: 'Not Started', color: C.text3 },
  { key: 'KYC_PENDING', label: 'KYC', color: C.warning },
  { key: 'LICENSE_PENDING', label: 'License', color: C.info },
  { key: 'MOU_PENDING', label: 'MoU', color: '#8b5cf6' },
  { key: 'RATE_CARD_PENDING', label: 'Rate Card', color: C.warning },
  { key: 'GO_LIVE_PENDING', label: 'Go-Live', color: C.primary },
  { key: 'COMPLETED', label: 'Complete', color: C.success },
];

const STEP_ORDER: OnboardingStatus[] = ['NOT_STARTED', 'KYC_PENDING', 'LICENSE_PENDING', 'MOU_PENDING', 'RATE_CARD_PENDING', 'GO_LIVE_PENDING', 'COMPLETED'];

const stepInfo = (key: OnboardingStatus) => STEPS.find(s => s.key === key) || STEPS[0];
const stepIndex = (key: OnboardingStatus) => STEP_ORDER.indexOf(key);

const TYPE_ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  TRAVEL: 'airplane-outline',
  INSURANCE: 'shield-outline',
  LOGISTICS: 'cube-outline',
  MARKETING: 'megaphone-outline',
  OTHER: 'ellipsis-horizontal-outline',
};

const STATUS_FILTERS = ['ALL', 'NOT_STARTED', 'KYC_PENDING', 'MOU_PENDING', 'GO_LIVE_PENDING', 'COMPLETED'] as const;

export default function PartnerOnboardingScreen() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<string>('ALL');
  const [refreshing, setRefreshing] = useState(false);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['admin-partners-onboarding', filter],
    queryFn: () => partnersService.getAll({ limit: 50 }),
    staleTime: 60_000,
  });

  const partners = (data?.partners || []).filter(p => {
    const matchFilter = filter === 'ALL' || p.onboardingStatus === filter;
    const matchSearch = !search || p.name.toLowerCase().includes(search.toLowerCase()) || p.contactEmail.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const pendingCount = (data?.partners || []).filter(p => p.onboardingStatus !== 'COMPLETED').length;

  if (isLoading) {
    return (
      <View style={s.center}>
        <ActivityIndicator size="large" color={C.primary} />
      </View>
    );
  }

  if (error) {
    return (
      <View style={s.center}>
        <Ionicons name="alert-circle-outline" size={48} color={C.error} />
        <Text style={s.errorText}>Failed to load partners</Text>
        <TouchableOpacity style={s.retryBtn} onPress={() => refetch()}>
          <Text style={s.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={s.root}>
      {/* Stats strip */}
      <View style={s.statsStrip}>
        <View style={s.stat}>
          <Text style={s.statVal}>{data?.total || 0}</Text>
          <Text style={s.statLabel}>Total</Text>
        </View>
        <View style={s.statDivider} />
        <View style={s.stat}>
          <Text style={[s.statVal, { color: C.warning }]}>{pendingCount}</Text>
          <Text style={s.statLabel}>Pending</Text>
        </View>
        <View style={s.statDivider} />
        <View style={s.stat}>
          <Text style={[s.statVal, { color: C.success }]}>{(data?.partners || []).filter(p => p.onboardingStatus === 'COMPLETED').length}</Text>
          <Text style={s.statLabel}>Completed</Text>
        </View>
      </View>

      {/* Search */}
      <View style={s.searchWrap}>
        <Ionicons name="search" size={18} color={C.text3} style={{ marginRight: 8 }} />
        <TextInput
          style={s.searchInput} placeholder="Search partners..."
          placeholderTextColor={C.text3} value={search} onChangeText={setSearch}
        />
        {search ? <TouchableOpacity onPress={() => setSearch('')}><Ionicons name="close-circle" size={18} color={C.text3} /></TouchableOpacity> : null}
      </View>

      {/* Filter chips */}
      <FlatList
        horizontal data={STATUS_FILTERS as unknown as string[]} keyExtractor={i => i}
        showsHorizontalScrollIndicator={false} contentContainerStyle={s.filters}
        renderItem={({ item }) => {
          const active = filter === item;
          const si = stepInfo(item as OnboardingStatus);
          return (
            <TouchableOpacity style={[s.chip, active && { backgroundColor: si.color + '15', borderColor: si.color }]} onPress={() => setFilter(item)}>
              <Text style={[s.chipText, active && { color: si.color, fontWeight: '700' }]}>
                {item === 'ALL' ? 'All' : si.label}
              </Text>
            </TouchableOpacity>
          );
        }}
      />

      {/* List */}
      <FlatList
        data={partners}
        keyExtractor={p => p.id}
        contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={C.primary} />}
        renderItem={({ item: p }) => {
          const si = stepInfo(p.onboardingStatus);
          const idx = stepIndex(p.onboardingStatus);
          const total = STEP_ORDER.length - 1;
          const progress = Math.round((idx / total) * 100);

          return (
            <TouchableOpacity style={s.card} onPress={() => router.push(`/(pages)/partners/${p.id}` as any)} activeOpacity={0.8}>
              <View style={s.cardTop}>
                <View style={[s.typeIcon, { backgroundColor: C.primary + '12' }]}>
                  <Ionicons name={TYPE_ICONS[p.type] || 'ellipsis-horizontal-outline'} size={20} color={C.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={s.partnerName}>{p.name}</Text>
                  <Text style={s.partnerMeta}>{p.type} · {p.city}, {p.country}</Text>
                </View>
                <View style={[s.stagePill, { backgroundColor: si.color + '15' }]}>
                  <Text style={[s.stageText, { color: si.color }]}>{si.label}</Text>
                </View>
              </View>

              {/* Progress bar */}
              <View style={s.progressWrap}>
                <View style={s.progressBg}>
                  <View style={[s.progressFill, { width: `${progress}%` as any, backgroundColor: si.color }]} />
                </View>
                <Text style={[s.progressPct, { color: si.color }]}>{progress}%</Text>
              </View>

              {/* Step dots */}
              <View style={s.stepsRow}>
                {STEPS.slice(1).map((step, i) => {
                  const done = stepIndex(p.onboardingStatus) > i;
                  const current = stepIndex(p.onboardingStatus) === i + 1;
                  return (
                    <View key={step.key} style={[
                      s.stepDot,
                      done && { backgroundColor: C.success },
                      current && { backgroundColor: step.color, borderColor: step.color },
                    ]}>
                      {done && <Ionicons name="checkmark" size={8} color="#FFF" />}
                    </View>
                  );
                })}
              </View>

              <Text style={s.emailText}>{p.contactEmail}</Text>
            </TouchableOpacity>
          );
        }}
        ListEmptyComponent={
          <View style={s.empty}>
            <Ionicons name="people-outline" size={56} color={C.text3} />
            <Text style={s.emptyTitle}>No partners found</Text>
          </View>
        }
      />
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12 },
  errorText: { fontSize: 14, color: C.error },
  retryBtn: { backgroundColor: C.primary, borderRadius: 8, paddingHorizontal: 20, paddingVertical: 10 },
  retryText: { color: '#FFF', fontWeight: '600' },

  statsStrip: {
    flexDirection: 'row', backgroundColor: C.white,
    borderBottomWidth: 1, borderBottomColor: C.border, paddingVertical: 14,
  },
  stat: { flex: 1, alignItems: 'center' },
  statVal: { fontSize: 22, fontWeight: '800', color: C.primary },
  statLabel: { fontSize: 11, color: C.text3, marginTop: 2, textTransform: 'uppercase', letterSpacing: 0.5 },
  statDivider: { width: 1, backgroundColor: C.border, marginVertical: 4 },

  searchWrap: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: C.white, borderRadius: 14,
    marginHorizontal: 16, marginTop: 12, paddingHorizontal: 14, height: 48,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 6, elevation: 2,
  },
  searchInput: { flex: 1, fontSize: 15, color: C.text1 },
  filters: { paddingHorizontal: 16, paddingVertical: 12, gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 99, backgroundColor: C.white, borderWidth: 1.5, borderColor: C.border },
  chipText: { fontSize: 12, fontWeight: '600', color: C.text2 },

  card: {
    backgroundColor: C.white, borderRadius: 16, padding: 16, marginBottom: 12,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 3,
  },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  typeIcon: { width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  partnerName: { fontSize: 15, fontWeight: '700', color: C.text1, marginBottom: 2 },
  partnerMeta: { fontSize: 12, color: C.text3 },
  stagePill: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 99 },
  stageText: { fontSize: 11, fontWeight: '700' },

  progressWrap: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  progressBg: { flex: 1, height: 5, backgroundColor: C.bg, borderRadius: 99, overflow: 'hidden' },
  progressFill: { height: 5, borderRadius: 99 },
  progressPct: { fontSize: 11, fontWeight: '700', minWidth: 34, textAlign: 'right' },

  stepsRow: { flexDirection: 'row', gap: 6, marginBottom: 10 },
  stepDot: {
    width: 18, height: 18, borderRadius: 9, borderWidth: 1.5, borderColor: C.border,
    backgroundColor: C.bg, justifyContent: 'center', alignItems: 'center',
  },

  emailText: { fontSize: 12, color: C.text3 },
  empty: { alignItems: 'center', paddingVertical: 60, gap: 8 },
  emptyTitle: { fontSize: 15, fontWeight: '700', color: C.text2 },
});
