/**
 * Admin App - Partners Screen (Clean Minimal Redesign)
 */

import { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl, TextInput, ActivityIndicator, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { partnersService, Partner, PartnerStatus, PartnerType } from '../../services/api/partners';

const C = {
  bg: '#F8FAFC', white: '#FFFFFF', primary: '#6366f1',
  text1: '#0F172A', text2: '#64748B', text3: '#94A3B8', border: '#E2E8F0',
  success: '#10b981', warning: '#f59e0b', error: '#ef4444', info: '#3b82f6',
};

const STATUS_COLORS: Record<PartnerStatus, string> = {
  ACTIVE: C.success,
  SUSPENDED: C.error,
  INACTIVE: C.text3,
  PENDING_APPROVAL: C.warning,
};

const TYPE_COLORS: Record<PartnerType, string> = {
  TRAVEL: '#3b82f6',
  INSURANCE: '#8b5cf6',
  LOGISTICS: '#f59e0b',
  MARKETING: '#ec4899',
  OTHER: '#64748B',
};

const TYPE_LABELS: Record<PartnerType, string> = {
  TRAVEL: 'Travel',
  INSURANCE: 'Insurance',
  LOGISTICS: 'Logistics',
  MARKETING: 'Marketing',
  OTHER: 'Other',
};

const STATUS_FILTERS: (PartnerStatus | 'ALL')[] = ['ALL', 'ACTIVE', 'PENDING_APPROVAL', 'SUSPENDED'];

const VerificationDot = ({ ok, pending, label }: { ok: boolean; pending?: boolean; label: string }) => (
  <View style={sd.dot}>
    <Ionicons
      name={ok ? 'checkmark-circle' : pending ? 'time-outline' : 'close-circle'}
      size={14}
      color={ok ? C.success : pending ? C.warning : C.error}
    />
    <Text style={sd.dotLabel}>{label}</Text>
  </View>
);

export default function PartnersScreen() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<PartnerStatus | 'ALL'>('ALL');
  const [refreshing, setRefreshing] = useState(false);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['admin-partners', { search: searchQuery, status: statusFilter }],
    queryFn: () => partnersService.getAll({
      search: searchQuery || undefined,
      status: statusFilter !== 'ALL' ? statusFilter : undefined,
    }),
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
        <Text style={s.loadingText}>Loading partners...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={s.center}>
        <Ionicons name="alert-circle" size={48} color={C.error} />
        <Text style={s.errorText}>Error loading partners</Text>
        <TouchableOpacity style={s.retryBtn} onPress={() => refetch()}>
          <Text style={s.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const renderPartner = ({ item }: { item: Partner }) => {
    const statusColor = STATUS_COLORS[item.status];
    const typeColor = TYPE_COLORS[item.type] || C.text2;

    return (
      <TouchableOpacity
        style={s.card}
        onPress={() => router.push(`/(pages)/partners/${item.id}` as any)}
        activeOpacity={0.8}
      >
        {/* Header row */}
        <View style={s.cardHeader}>
          <View style={[s.typeIcon, { backgroundColor: typeColor + '15' }]}>
            <Ionicons name="business-outline" size={20} color={typeColor} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={s.partnerName} numberOfLines={1}>{item.name}</Text>
            <View style={s.partnerMeta}>
              <Text style={[s.typeLabel, { color: typeColor }]}>{TYPE_LABELS[item.type]}</Text>
              <Text style={s.metaSep}>·</Text>
              <Ionicons name="location-outline" size={11} color={C.text3} />
              <Text style={s.locationText}>{item.city}, {item.country}</Text>
            </View>
          </View>
          <View style={[s.statusBadge, { backgroundColor: statusColor + '15' }]}>
            <Text style={[s.statusText, { color: statusColor }]}>
              {item.status === 'PENDING_APPROVAL' ? 'PENDING' : item.status}
            </Text>
          </View>
        </View>

        {/* Verification dots */}
        <View style={s.verRow}>
          <VerificationDot ok={item.kycStatus === 'APPROVED'} pending={item.kycStatus === 'PENDING'} label="KYC" />
          <VerificationDot ok={item.licenseStatus === 'VERIFIED'} pending={item.licenseStatus === 'PENDING'} label="License" />
          <VerificationDot ok={item.mouStatus === 'APPROVED'} pending={item.mouStatus === 'PENDING'} label="MoU" />
          <VerificationDot ok={item.goLiveStatus === 'LIVE'} pending={item.goLiveStatus === 'APPROVED'} label="Go-Live" />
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
            placeholder="Search partners..."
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

      {/* Status filters */}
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
        data={data?.partners || []}
        renderItem={renderPartner}
        keyExtractor={item => item.id}
        contentContainerStyle={s.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={C.primary} />}
        ListEmptyComponent={
          <View style={s.empty}>
            <Ionicons name="business-outline" size={56} color={C.text3} />
            <Text style={s.emptyText}>No partners found</Text>
          </View>
        }
      />
    </View>
  );
}

const sd = StyleSheet.create({
  dot: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  dotLabel: { fontSize: 11, color: C.text3 },
});

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12 },
  loadingText: { fontSize: 14, color: C.text2 },
  errorText: { fontSize: 14, color: C.error },
  retryBtn: { backgroundColor: C.primary, borderRadius: 8, paddingHorizontal: 20, paddingVertical: 10 },
  retryText: { color: C.white, fontWeight: '600' },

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
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  typeIcon: { width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  partnerName: { fontSize: 15, fontWeight: '700', color: C.text1, marginBottom: 3 },
  partnerMeta: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  typeLabel: { fontSize: 12, fontWeight: '600' },
  metaSep: { color: C.text3, fontSize: 12 },
  locationText: { fontSize: 12, color: C.text3 },
  statusBadge: { borderRadius: 99, paddingHorizontal: 10, paddingVertical: 4 },
  statusText: { fontSize: 10, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.3 },

  verRow: {
    flexDirection: 'row', gap: 16, paddingTop: 12,
    borderTopWidth: 1, borderTopColor: C.border,
  },

  empty: { alignItems: 'center', paddingVertical: 60, gap: 12 },
  emptyText: { fontSize: 14, color: C.text2 },
});
