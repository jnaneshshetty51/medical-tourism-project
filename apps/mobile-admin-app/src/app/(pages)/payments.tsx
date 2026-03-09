/**
 * Admin App - Payments Screen (Clean Minimal Redesign)
 */

import { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl, ScrollView, ActivityIndicator } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { financeService, Payment } from '../../services/api/finance';

const C = {
  bg: '#F8FAFC', white: '#FFFFFF', primary: '#6366f1',
  text1: '#0F172A', text2: '#64748B', text3: '#94A3B8', border: '#E2E8F0',
  success: '#10b981', warning: '#f59e0b', error: '#ef4444',
};

const STATUS_FILTERS = [
  { value: '', label: 'All' },
  { value: 'PAID', label: 'Paid' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'FAILED', label: 'Failed' },
  { value: 'REFUNDED', label: 'Refunded' },
];

const STATUS_COLORS: Record<string, string> = {
  PAID: C.success, PENDING: C.warning, FAILED: C.error, REFUNDED: C.text3,
};

const fmt = (amount: number, currency = 'USD') =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(amount);

export default function PaymentsScreen() {
  const router = useRouter();
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['admin-payments', page, statusFilter],
    queryFn: () => financeService.getPayments({ page, limit: 20, status: statusFilter || undefined }),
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
        <Text style={s.loadingText}>Loading payments...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={s.center}>
        <Ionicons name="alert-circle" size={48} color={C.error} />
        <Text style={s.errorText}>Error loading payments</Text>
        <TouchableOpacity style={s.retryBtn} onPress={() => refetch()}>
          <Text style={s.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const renderPayment = ({ item }: { item: Payment }) => {
    const statusColor = STATUS_COLORS[item.status] || C.text2;
    return (
      <TouchableOpacity
        style={s.card}
        onPress={() => router.push(`/(pages)/cases/${item.caseId}` as any)}
        activeOpacity={0.8}
      >
        {/* Amount + status */}
        <View style={s.cardTop}>
          <View>
            <Text style={s.amount}>{fmt(item.amount, item.currency)}</Text>
            <Text style={s.caseRef}>Case #{item.caseId.substring(0, 8)}</Text>
            {item.case?.treatmentType && (
              <Text style={s.treatment}>{item.case.treatmentType}</Text>
            )}
          </View>
          <View style={[s.badge, { backgroundColor: statusColor + '15' }]}>
            <Text style={[s.badgeText, { color: statusColor }]}>{item.status}</Text>
          </View>
        </View>

        {/* Patient info */}
        {item.case?.patient && (
          <View style={s.patientRow}>
            <Ionicons name="person-outline" size={13} color={C.text3} />
            <Text style={s.patientText}>{item.case.patient.name}</Text>
          </View>
        )}

        {/* Footer details */}
        <View style={s.footer}>
          {item.paymentMethod && (
            <View style={s.footerItem}>
              <Ionicons name="card-outline" size={12} color={C.text3} />
              <Text style={s.footerText}>{item.paymentMethod}</Text>
            </View>
          )}
          {item.paidDate && (
            <View style={s.footerItem}>
              <Ionicons name="calendar-outline" size={12} color={C.text3} />
              <Text style={s.footerText}>{new Date(item.paidDate).toLocaleDateString()}</Text>
            </View>
          )}
          {item.receiptNumber && (
            <View style={s.footerItem}>
              <Ionicons name="receipt-outline" size={12} color={C.text3} />
              <Text style={s.footerText}>{item.receiptNumber}</Text>
            </View>
          )}
        </View>

        {item.refundAmount && item.refundAmount > 0 && (
          <View style={s.refundRow}>
            <Ionicons name="arrow-undo-outline" size={12} color={C.error} />
            <Text style={s.refundText}>Refunded: {fmt(item.refundAmount, item.currency)}</Text>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <View style={s.root}>
      {/* Summary strip */}
      {data?.summary && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false}
          style={s.summaryStrip} contentContainerStyle={s.summaryContent}>
          <View style={s.sumCard}>
            <Text style={s.sumLabel}>Total</Text>
            <Text style={s.sumVal}>{fmt(data.summary.totalAmount)}</Text>
          </View>
          <View style={s.sumCard}>
            <Text style={s.sumLabel}>Net</Text>
            <Text style={[s.sumVal, { color: C.success }]}>{fmt(data.summary.netAmount)}</Text>
          </View>
          <View style={s.sumCard}>
            <Text style={s.sumLabel}>Count</Text>
            <Text style={s.sumVal}>{data.summary.count}</Text>
          </View>
        </ScrollView>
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
        data={data?.payments || []}
        renderItem={renderPayment}
        keyExtractor={item => item.id}
        contentContainerStyle={s.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={C.primary} />}
        ListEmptyComponent={
          <View style={s.empty}>
            <Ionicons name="card-outline" size={56} color={C.text3} />
            <Text style={s.emptyText}>No payments found</Text>
          </View>
        }
        onEndReached={() => { if (data && data.payments.length < data.total) setPage(p => p + 1); }}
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

  summaryStrip: { backgroundColor: C.white, borderBottomWidth: 1, borderBottomColor: C.border, maxHeight: 72 },
  summaryContent: { paddingHorizontal: 16, paddingVertical: 10, gap: 10 },
  sumCard: {
    backgroundColor: C.bg, borderRadius: 12, paddingHorizontal: 20, paddingVertical: 8, alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 4, elevation: 1,
  },
  sumLabel: { fontSize: 11, color: C.text3, marginBottom: 2 },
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
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 },
  amount: { fontSize: 20, fontWeight: '800', color: C.text1, marginBottom: 2 },
  caseRef: { fontSize: 12, color: C.text3 },
  treatment: { fontSize: 12, color: C.text2 },
  badge: { borderRadius: 99, paddingHorizontal: 10, paddingVertical: 4 },
  badgeText: { fontSize: 10, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.3 },

  patientRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 8 },
  patientText: { fontSize: 13, color: C.text2 },

  footer: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, paddingTop: 8, borderTopWidth: 1, borderTopColor: C.border },
  footerItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  footerText: { fontSize: 11, color: C.text3 },

  refundRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 6 },
  refundText: { fontSize: 12, color: C.error, fontWeight: '500' },

  empty: { alignItems: 'center', paddingVertical: 60, gap: 12 },
  emptyText: { fontSize: 14, color: C.text2 },
});
