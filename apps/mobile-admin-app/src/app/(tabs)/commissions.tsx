/**
 * Admin App - Commissions Screen (Finance Admin)
 */

import { useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  RefreshControl, ActivityIndicator, ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { financeService } from '@/services/api/finance';

const C = {
  bg: '#F8FAFC', white: '#FFFFFF', primary: '#6366f1',
  success: '#10b981', warning: '#f59e0b', error: '#ef4444',
  text1: '#0F172A', text2: '#64748B', text3: '#94A3B8', border: '#E2E8F0',
};

const STATUS_FILTERS = ['ALL', 'PENDING', 'PAID', 'CANCELLED'] as const;

const statusColor = (s: string) => {
  switch (s) {
    case 'PAID': return C.success;
    case 'PENDING': return C.warning;
    case 'CANCELLED': return C.error;
    default: return C.text3;
  }
};

const fmtAmt = (n: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);

export default function CommissionsScreen() {
  const [filter, setFilter] = useState<string>('ALL');
  const [refreshing, setRefreshing] = useState(false);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['admin-commissions', filter],
    queryFn: () => financeService.getCommissions({ status: filter === 'ALL' ? undefined : filter }),
    staleTime: 60_000,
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
        <Text style={s.errText}>Could not load commissions</Text>
        <TouchableOpacity style={s.retryBtn} onPress={() => refetch()}>
          <Text style={s.retryTxt}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const summary = data?.summary;

  return (
    <View style={s.root}>
      {/* Summary strip */}
      {summary && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.strip} contentContainerStyle={s.stripContent}>
          <View style={s.statCard}>
            <Text style={s.statVal}>{fmtAmt(summary.totalAmount)}</Text>
            <Text style={s.statLabel}>Total</Text>
          </View>
          <View style={s.statCard}>
            <Text style={[s.statVal, { color: C.success }]}>
              {(data?.commissions || []).filter(c => c.status === 'PAID').length}
            </Text>
            <Text style={s.statLabel}>Paid</Text>
          </View>
          <View style={s.statCard}>
            <Text style={[s.statVal, { color: C.warning }]}>
              {(data?.commissions || []).filter(c => c.status === 'PENDING').length}
            </Text>
            <Text style={s.statLabel}>Pending</Text>
          </View>
        </ScrollView>
      )}

      {/* Filter chips */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.filterStrip} contentContainerStyle={s.filterContent}>
        {STATUS_FILTERS.map(f => {
          const active = filter === f;
          const col = f === 'PAID' ? C.success : f === 'PENDING' ? C.warning : f === 'CANCELLED' ? C.error : C.primary;
          return (
            <TouchableOpacity key={f} style={[s.chip, active && { backgroundColor: col + '15', borderColor: col }]} onPress={() => setFilter(f)}>
              <Text style={[s.chipText, active && { color: col, fontWeight: '700' }]}>{f}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* List */}
      <FlatList
        data={data?.commissions || []}
        keyExtractor={i => i.id}
        contentContainerStyle={s.list}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={C.primary} />}
        renderItem={({ item }) => {
          const sc = statusColor(item.status);
          return (
            <View style={s.card}>
              <View style={s.cardTop}>
                <View style={s.hospitalRow}>
                  <View style={s.hospitalIcon}>
                    <Ionicons name="business-outline" size={16} color={C.primary} />
                  </View>
                  <Text style={s.hospitalName} numberOfLines={1}>
                    {item.hospital?.name || `Hospital #${item.hospitalId?.substring(0, 8)}`}
                  </Text>
                </View>
                <View style={[s.pill, { backgroundColor: sc + '15' }]}>
                  <Text style={[s.pillText, { color: sc }]}>{item.status}</Text>
                </View>
              </View>

              <Text style={s.amount}>{fmtAmt(item.amount)}</Text>
              <Text style={s.amountSub}>
                {item.commissionRate}% of {fmtAmt(item.baseAmount)}
              </Text>

              <View style={s.footer}>
                <View style={s.footerItem}>
                  <Ionicons name="calendar-outline" size={12} color={C.text3} />
                  <Text style={s.footerText}>
                    {new Date(item.periodStart).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
                    {' – '}
                    {new Date(item.periodEnd).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </Text>
                </View>
                {item.paidDate && (
                  <View style={s.footerItem}>
                    <Ionicons name="checkmark-circle-outline" size={12} color={C.success} />
                    <Text style={[s.footerText, { color: C.success }]}>
                      Paid {new Date(item.paidDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
                    </Text>
                  </View>
                )}
              </View>
            </View>
          );
        }}
        ListEmptyComponent={
          <View style={s.empty}>
            <Ionicons name="cash-outline" size={56} color={C.text3} />
            <Text style={s.emptyText}>No commission records</Text>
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
  strip: { backgroundColor: C.white, borderBottomWidth: 1, borderBottomColor: C.border, maxHeight: 80 },
  stripContent: { paddingHorizontal: 16, paddingVertical: 12, gap: 10 },
  statCard: { backgroundColor: C.bg, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 10, alignItems: 'center', minWidth: 90 },
  statVal: { fontSize: 20, fontWeight: '800', color: C.primary },
  statLabel: { fontSize: 10, color: C.text3, marginTop: 2, textTransform: 'uppercase', letterSpacing: 0.5 },
  filterStrip: { backgroundColor: C.white, borderBottomWidth: 1, borderBottomColor: C.border, maxHeight: 54 },
  filterContent: { paddingHorizontal: 16, paddingVertical: 10, gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 99, backgroundColor: C.white, borderWidth: 1.5, borderColor: C.border },
  chipText: { fontSize: 12, fontWeight: '600', color: C.text2 },
  list: { padding: 16, paddingBottom: 32 },
  card: {
    backgroundColor: C.white, borderRadius: 16, padding: 16, marginBottom: 12,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 3,
  },
  cardTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  hospitalRow: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  hospitalIcon: { width: 34, height: 34, borderRadius: 8, backgroundColor: C.primary + '12', justifyContent: 'center', alignItems: 'center' },
  hospitalName: { fontSize: 14, fontWeight: '600', color: C.text1, flex: 1 },
  pill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 99 },
  pillText: { fontSize: 11, fontWeight: '700', textTransform: 'uppercase' },
  amount: { fontSize: 22, fontWeight: '800', color: C.text1, marginBottom: 2 },
  amountSub: { fontSize: 12, color: C.text3, marginBottom: 10 },
  footer: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, paddingTop: 10, borderTopWidth: 1, borderTopColor: C.border },
  footerItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  footerText: { fontSize: 11, color: C.text3 },
  empty: { alignItems: 'center', paddingVertical: 60, gap: 8 },
  emptyText: { fontSize: 14, color: C.text2 },
});
