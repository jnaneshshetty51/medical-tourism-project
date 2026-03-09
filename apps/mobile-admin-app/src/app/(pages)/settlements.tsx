/**
 * Admin App - Settlements Screen (Clean Minimal Redesign)
 */

import { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl, ScrollView, ActivityIndicator } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { financeService, Settlement } from '../../services/api/finance';

const C = {
  bg: '#F8FAFC', white: '#FFFFFF', primary: '#6366f1',
  text1: '#0F172A', text2: '#64748B', text3: '#94A3B8', border: '#E2E8F0',
  success: '#10b981', warning: '#f59e0b', error: '#ef4444',
};

const STATUS_FILTERS = [
  { value: '', label: 'All' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'PAID', label: 'Paid' },
  { value: 'CANCELLED', label: 'Cancelled' },
];

const STATUS_COLORS: Record<string, string> = {
  PAID: C.success, PENDING: C.warning, CANCELLED: C.error,
};

const fmt = (amount: number, currency = 'USD') =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(amount);

export default function SettlementsScreen() {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['admin-settlements', page, statusFilter],
    queryFn: () => financeService.getSettlements({ page, limit: 20, status: statusFilter || undefined }),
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
        <Text style={s.loadingText}>Loading settlements...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={s.center}>
        <Ionicons name="alert-circle" size={48} color={C.error} />
        <Text style={s.errorText}>Error loading settlements</Text>
        <TouchableOpacity style={s.retryBtn} onPress={() => refetch()}>
          <Text style={s.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const renderSettlement = ({ item }: { item: Settlement }) => {
    const statusColor = STATUS_COLORS[item.status] || C.text2;
    return (
      <TouchableOpacity style={s.card} activeOpacity={0.8}>
        {/* Hospital name + period + status */}
        <View style={s.cardTop}>
          <View style={s.iconWrap}>
            <Ionicons name="swap-horizontal-outline" size={20} color={C.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={s.hospitalName} numberOfLines={1}>{item.hospital?.name || 'Unknown Hospital'}</Text>
            <Text style={s.period}>
              {new Date(item.periodStart).toLocaleDateString()} – {new Date(item.periodEnd).toLocaleDateString()}
            </Text>
          </View>
          <View style={[s.badge, { backgroundColor: statusColor + '15' }]}>
            <Text style={[s.badgeText, { color: statusColor }]}>{item.status}</Text>
          </View>
        </View>

        {/* Amount row */}
        <View style={s.amountRow}>
          <View>
            <Text style={s.amountLabel}>Commission</Text>
            <Text style={s.amountVal}>{fmt(item.amount)}</Text>
          </View>
          <View style={s.rateWrap}>
            <Text style={s.rateNum}>{item.commissionRate}%</Text>
            <Text style={s.rateLabel}>Rate</Text>
          </View>
        </View>

        {/* Paid date */}
        {item.paidDate && (
          <View style={s.paidRow}>
            <Ionicons name="checkmark-circle" size={13} color={C.success} />
            <Text style={s.paidText}>Paid {new Date(item.paidDate).toLocaleDateString()}</Text>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <View style={s.root}>
      {/* Summary */}
      {data?.summary && (
        <View style={s.summaryRow}>
          <View style={s.sumCard}>
            <Text style={s.sumLabel}>Total Amount</Text>
            <Text style={s.sumVal}>{fmt(data.summary.totalAmount)}</Text>
          </View>
          <View style={s.sumCard}>
            <Text style={s.sumLabel}>Total Count</Text>
            <Text style={s.sumVal}>{data.summary.count}</Text>
          </View>
        </View>
      )}

      {/* Filter chips */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false}
        style={s.filterStrip} contentContainerStyle={s.filterContent}>
        {STATUS_FILTERS.map(f => (
          <TouchableOpacity
            key={f.value}
            style={[s.chip, statusFilter === f.value && s.chipActive]}
            onPress={() => setStatusFilter(f.value)}
          >
            <Text style={[s.chipText, statusFilter === f.value && s.chipTextActive]}>{f.label}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* List */}
      <FlatList
        data={data?.settlements || []}
        renderItem={renderSettlement}
        keyExtractor={item => item.id}
        contentContainerStyle={s.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={C.primary} />}
        ListEmptyComponent={
          <View style={s.empty}>
            <Ionicons name="swap-horizontal-outline" size={56} color={C.text3} />
            <Text style={s.emptyText}>No settlements found</Text>
          </View>
        }
        onEndReached={() => { if (data && data.settlements.length < data.total) setPage(p => p + 1); }}
        onEndReachedThreshold={0.5}
      />
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12 },
  loadingText: { fontSize: 14, color: C.text2 },
  errorText: { fontSize: 14, color: C.error },
  retryBtn: { backgroundColor: C.primary, borderRadius: 8, paddingHorizontal: 20, paddingVertical: 10 },
  retryText: { color: C.white, fontWeight: '600' },

  summaryRow: { flexDirection: 'row', gap: 12, padding: 16, backgroundColor: C.white, borderBottomWidth: 1, borderBottomColor: C.border },
  sumCard: { flex: 1, backgroundColor: C.bg, borderRadius: 12, padding: 12, alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 4, elevation: 1 },
  sumLabel: { fontSize: 11, color: C.text3, marginBottom: 4 },
  sumVal: { fontSize: 16, fontWeight: '800', color: C.text1 },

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
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  iconWrap: { width: 44, height: 44, borderRadius: 12, backgroundColor: C.primary + '15', justifyContent: 'center', alignItems: 'center' },
  hospitalName: { fontSize: 15, fontWeight: '700', color: C.text1, marginBottom: 2 },
  period: { fontSize: 12, color: C.text3 },
  badge: { borderRadius: 99, paddingHorizontal: 10, paddingVertical: 4 },
  badgeText: { fontSize: 10, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.3 },

  amountRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', paddingTop: 12, borderTopWidth: 1, borderTopColor: C.border, marginBottom: 4 },
  amountLabel: { fontSize: 11, color: C.text3, marginBottom: 3 },
  amountVal: { fontSize: 22, fontWeight: '800', color: C.text1 },
  rateWrap: { alignItems: 'flex-end' },
  rateNum: { fontSize: 20, fontWeight: '800', color: C.primary },
  rateLabel: { fontSize: 11, color: C.text3 },

  paidRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 8, paddingTop: 8, borderTopWidth: 1, borderTopColor: C.border },
  paidText: { fontSize: 12, color: C.success, fontWeight: '500' },

  empty: { alignItems: 'center', paddingVertical: 60, gap: 12 },
  emptyText: { fontSize: 14, color: C.text2 },
});
