/**
 * Admin App - Hospitals List Screen (Clean Minimal Redesign)
 */

import { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, RefreshControl, ScrollView, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { hospitalsService, Hospital, HospitalStatus } from '../../services/api/hospitals';

const C = {
  bg: '#F8FAFC', white: '#FFFFFF', primary: '#6366f1',
  text1: '#0F172A', text2: '#64748B', text3: '#94A3B8', border: '#E2E8F0',
  success: '#10b981', warning: '#f59e0b', error: '#ef4444',
};

const STATUS_COLORS: Record<HospitalStatus, string> = {
  ACTIVE: C.success, SUSPENDED: C.error, INACTIVE: C.text3, PENDING_APPROVAL: C.warning,
};

const STATUS_FILTERS: (HospitalStatus | 'ALL')[] = ['ALL', 'ACTIVE', 'SUSPENDED', 'PENDING_APPROVAL'];

const VerDot = ({ ok, pending, label }: { ok: boolean; pending?: boolean; label: string }) => (
  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
    <Ionicons
      name={ok ? 'checkmark-circle' : pending ? 'time-outline' : 'close-circle'}
      size={13}
      color={ok ? C.success : pending ? C.warning : C.error}
    />
    <Text style={{ fontSize: 11, color: C.text3 }}>{label}</Text>
  </View>
);

export default function HospitalsScreen() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<HospitalStatus | 'ALL'>('ALL');
  const [refreshing, setRefreshing] = useState(false);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['admin-hospitals', searchQuery, statusFilter],
    queryFn: () => hospitalsService.getAll({ search: searchQuery, status: statusFilter !== 'ALL' ? statusFilter : undefined }),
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

  const renderHospital = ({ item }: { item: Hospital }) => {
    const statusColor = STATUS_COLORS[item.status];
    const isLive = item.goLiveStatus === 'LIVE';

    return (
      <TouchableOpacity
        style={s.card}
        onPress={() => router.push(`/(pages)/hospitals/${item.id}` as any)}
        activeOpacity={0.8}
      >
        {/* Header */}
        <View style={s.cardHeader}>
          <View style={s.iconWrap}>
            <Ionicons name="business-outline" size={22} color={C.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <View style={s.nameRow}>
              <Text style={s.name} numberOfLines={1}>{item.name}</Text>
              {isLive && (
                <View style={s.liveBadge}>
                  <Ionicons name="radio-outline" size={10} color={C.success} />
                  <Text style={s.liveText}>LIVE</Text>
                </View>
              )}
            </View>
            <View style={s.metaRow}>
              <Ionicons name="location-outline" size={12} color={C.text3} />
              <Text style={s.location}>{item.city}, {item.country}</Text>
            </View>
          </View>
          <View style={[s.badge, { backgroundColor: statusColor + '15' }]}>
            <Text style={[s.badgeText, { color: statusColor }]}>
              {item.status === 'PENDING_APPROVAL' ? 'PENDING' : item.status}
            </Text>
          </View>
        </View>

        {/* Onboarding */}
        <View style={s.onboardRow}>
          <Text style={s.onboardLabel}>Onboarding</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Ionicons
              name={item.onboardingStatus === 'COMPLETED' ? 'checkmark-circle' : 'time-outline'}
              size={13}
              color={item.onboardingStatus === 'COMPLETED' ? C.success : C.warning}
            />
            <Text style={[s.onboardStatus, { color: item.onboardingStatus === 'COMPLETED' ? C.success : C.warning }]}>
              {item.onboardingStatus.replace(/_/g, ' ')}
            </Text>
          </View>
        </View>

        {/* Verification dots */}
        <View style={s.verRow}>
          <VerDot ok={item.kycStatus === 'APPROVED'} pending={item.kycStatus === 'PENDING'} label="KYC" />
          <VerDot ok={item.licenseStatus === 'VERIFIED'} pending={item.licenseStatus === 'PENDING'} label="License" />
          <VerDot ok={item.mouStatus === 'APPROVED'} pending={item.mouStatus === 'PENDING'} label="MoU" />
          <VerDot ok={item.rateCardStatus === 'APPROVED'} pending={item.rateCardStatus === 'PENDING'} label="Rate Card" />
        </View>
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
            placeholder="Search hospitals..."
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

      {/* Filter chips */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false}
        style={s.filterStrip} contentContainerStyle={s.filterContent}>
        {STATUS_FILTERS.map(status => (
          <TouchableOpacity
            key={status}
            style={[s.chip, statusFilter === status && s.chipActive]}
            onPress={() => setStatusFilter(status)}
          >
            <Text style={[s.chipText, statusFilter === status && s.chipTextActive]}>
              {status === 'ALL' ? 'All' : status.replace(/_/g, ' ')}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* List */}
      <FlatList
        data={data?.hospitals || []}
        renderItem={renderHospital}
        keyExtractor={item => item.id}
        contentContainerStyle={s.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={C.primary} />}
        ListEmptyComponent={
          <View style={s.empty}>
            <Ionicons name="business-outline" size={56} color={C.text3} />
            <Text style={s.emptyText}>No hospitals found</Text>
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

  filterStrip: { backgroundColor: C.white, borderBottomWidth: 1, borderBottomColor: C.border, maxHeight: 52 },
  filterContent: { paddingHorizontal: 16, paddingVertical: 10, gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 99, borderWidth: 1, borderColor: C.border, backgroundColor: C.white },
  chipActive: { backgroundColor: C.primary + '15', borderColor: C.primary },
  chipText: { fontSize: 13, color: C.text2 },
  chipTextActive: { color: C.primary, fontWeight: '600' },

  list: { padding: 16, paddingBottom: 40 },
  card: {
    backgroundColor: C.white, borderRadius: 16, padding: 16, marginBottom: 10,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 10 },
  iconWrap: { width: 46, height: 46, borderRadius: 12, backgroundColor: C.primary + '15', justifyContent: 'center', alignItems: 'center' },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 3 },
  name: { fontSize: 15, fontWeight: '700', color: C.text1, flex: 1 },
  liveBadge: { flexDirection: 'row', alignItems: 'center', gap: 3, backgroundColor: C.success + '15', borderRadius: 99, paddingHorizontal: 6, paddingVertical: 2 },
  liveText: { fontSize: 9, fontWeight: '800', color: C.success, letterSpacing: 0.5 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  location: { fontSize: 12, color: C.text3 },
  badge: { borderRadius: 99, paddingHorizontal: 10, paddingVertical: 4, alignSelf: 'flex-start' },
  badgeText: { fontSize: 10, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.3 },

  onboardRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, paddingBottom: 10, borderBottomWidth: 1, borderBottomColor: C.border },
  onboardLabel: { fontSize: 12, color: C.text3 },
  onboardStatus: { fontSize: 12, fontWeight: '600', textTransform: 'capitalize' },

  verRow: { flexDirection: 'row', gap: 16, flexWrap: 'wrap' },

  empty: { alignItems: 'center', paddingVertical: 60, gap: 12 },
  emptyText: { fontSize: 14, color: C.text2 },
});
