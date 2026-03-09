/**
 * Admin App - Doctors List Screen (Clean Minimal Redesign)
 */

import { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, RefreshControl, ScrollView, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { doctorsService, Doctor, DoctorStatus } from '../../services/api/doctors';

const C = {
  bg: '#F8FAFC', white: '#FFFFFF', primary: '#6366f1',
  text1: '#0F172A', text2: '#64748B', text3: '#94A3B8', border: '#E2E8F0',
  success: '#10b981', warning: '#f59e0b', error: '#ef4444',
};

const STATUS_COLORS: Record<DoctorStatus, string> = {
  ACTIVE: C.success, INACTIVE: C.text3, SUSPENDED: C.error,
};

const STATUS_FILTERS: (DoctorStatus | 'ALL')[] = ['ALL', 'ACTIVE', 'INACTIVE', 'SUSPENDED'];

export default function DoctorsScreen() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<DoctorStatus | 'ALL'>('ALL');
  const [refreshing, setRefreshing] = useState(false);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['admin-doctors', searchQuery, statusFilter],
    queryFn: () => doctorsService.getAll({ search: searchQuery, status: statusFilter !== 'ALL' ? statusFilter : undefined }),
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

  const renderDoctor = ({ item }: { item: Doctor }) => {
    const statusColor = STATUS_COLORS[item.status];
    const initials = `${item.firstName[0] || ''}${item.lastName[0] || ''}`.toUpperCase();
    const licenseOk = item.licenseStatus === 'VERIFIED';
    const licensePending = item.licenseStatus === 'PENDING';

    return (
      <TouchableOpacity
        style={s.card}
        onPress={() => router.push(`/(pages)/doctors/${item.id}` as any)}
        activeOpacity={0.8}
      >
        {/* Avatar + info */}
        <View style={s.cardHeader}>
          <View style={s.avatar}>
            <Text style={s.avatarText}>{initials}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={s.name}>{item.firstName} {item.lastName}</Text>
            <View style={s.metaRow}>
              <Ionicons name="medical-outline" size={12} color={C.text3} />
              <Text style={s.spec}>{item.specialization}</Text>
            </View>
            <View style={s.metaRow}>
              <Ionicons name="business-outline" size={12} color={C.text3} />
              <Text style={s.hospital} numberOfLines={1}>{item.hospitalName}</Text>
            </View>
          </View>
          <View style={[s.badge, { backgroundColor: statusColor + '15' }]}>
            <Text style={[s.badgeText, { color: statusColor }]}>{item.status}</Text>
          </View>
        </View>

        {/* Credentials footer */}
        <View style={s.footer}>
          <View style={s.footerItem}>
            <Ionicons
              name={licenseOk ? 'checkmark-circle' : licensePending ? 'time-outline' : 'close-circle'}
              size={14}
              color={licenseOk ? C.success : licensePending ? C.warning : C.error}
            />
            <Text style={s.footerLabel}>License</Text>
          </View>
          <View style={s.footerItem}>
            <Ionicons name="school-outline" size={14} color={C.primary} />
            <Text style={s.footerLabel}>{item.credentials.length} Credentials</Text>
          </View>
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
            placeholder="Search doctors..."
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
              {status}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* List */}
      <FlatList
        data={data?.doctors || []}
        renderItem={renderDoctor}
        keyExtractor={item => item.id}
        contentContainerStyle={s.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={C.primary} />}
        ListEmptyComponent={
          <View style={s.empty}>
            <Ionicons name="person-outline" size={56} color={C.text3} />
            <Text style={s.emptyText}>No doctors found</Text>
          </View>
        }
      />

      {/* FAB */}
      <TouchableOpacity style={s.fab} onPress={() => router.push('/(pages)/doctors/new/edit' as any)}>
        <Ionicons name="add" size={28} color={C.white} />
      </TouchableOpacity>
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

  list: { padding: 16, paddingBottom: 80 },
  card: {
    backgroundColor: C.white, borderRadius: 16, padding: 16, marginBottom: 10,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  avatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: C.primary + '20', justifyContent: 'center', alignItems: 'center' },
  avatarText: { fontSize: 16, fontWeight: '800', color: C.primary },
  name: { fontSize: 15, fontWeight: '700', color: C.text1, marginBottom: 3 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 2 },
  spec: { fontSize: 12, color: C.text2 },
  hospital: { fontSize: 12, color: C.text3, flex: 1 },
  badge: { borderRadius: 99, paddingHorizontal: 10, paddingVertical: 4, alignSelf: 'flex-start' },
  badgeText: { fontSize: 10, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.3 },

  footer: {
    flexDirection: 'row', gap: 16, paddingTop: 10,
    borderTopWidth: 1, borderTopColor: C.border,
  },
  footerItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  footerLabel: { fontSize: 12, color: C.text3 },

  empty: { alignItems: 'center', paddingVertical: 60, gap: 12 },
  emptyText: { fontSize: 14, color: C.text2 },

  fab: {
    position: 'absolute', right: 20, bottom: 20,
    width: 56, height: 56, borderRadius: 28, backgroundColor: C.primary,
    justifyContent: 'center', alignItems: 'center',
    shadowColor: C.primary, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.35, shadowRadius: 10, elevation: 8,
  },
});
