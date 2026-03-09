/**
 * Admin App - Invoices Screen (Clean Minimal Redesign)
 */

import { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl, ActivityIndicator, Linking } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { financeService, Invoice } from '../../services/api/finance';

const C = {
  bg: '#F8FAFC', white: '#FFFFFF', primary: '#6366f1',
  text1: '#0F172A', text2: '#64748B', text3: '#94A3B8', border: '#E2E8F0',
  success: '#10b981', warning: '#f59e0b', error: '#ef4444', amber: '#f59e0b',
};

const fmt = (amount: number, currency = 'USD') =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(amount);

const handleViewInvoice = async (url?: string) => {
  if (url) {
    const canOpen = await Linking.canOpenURL(url);
    if (canOpen) await Linking.openURL(url);
  }
};

export default function InvoicesScreen() {
  const [page, setPage] = useState(1);
  const [refreshing, setRefreshing] = useState(false);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['admin-invoices', page],
    queryFn: () => financeService.getInvoices({ page, limit: 20 }),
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
        <Text style={s.loadingText}>Loading invoices...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={s.center}>
        <Ionicons name="alert-circle" size={48} color={C.error} />
        <Text style={s.errorText}>Error loading invoices</Text>
        <TouchableOpacity style={s.retryBtn} onPress={() => refetch()}>
          <Text style={s.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const renderInvoice = ({ item }: { item: Invoice }) => (
    <TouchableOpacity
      style={s.card}
      onPress={() => item.url && handleViewInvoice(item.url)}
      activeOpacity={0.8}
    >
      {/* Invoice number + view button */}
      <View style={s.cardTop}>
        <View style={s.iconWrap}>
          <Ionicons name="receipt-outline" size={20} color={C.amber} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={s.invoiceNum}>{item.invoiceNumber}</Text>
          {item.payment?.case?.patient && (
            <Text style={s.patientName}>{item.payment.case.patient.name}</Text>
          )}
        </View>
        {item.url && (
          <TouchableOpacity
            style={s.viewBtn}
            onPress={() => handleViewInvoice(item.url)}
            activeOpacity={0.7}
          >
            <Ionicons name="open-outline" size={18} color={C.primary} />
          </TouchableOpacity>
        )}
      </View>

      {/* Payment details */}
      {item.payment && (
        <View style={s.paymentBlock}>
          <View style={s.amountRow}>
            <Text style={s.amountLabel}>Amount</Text>
            <Text style={s.amountVal}>{fmt(item.payment.amount)}</Text>
          </View>
          {item.payment.case?.treatmentType && (
            <View style={s.treatRow}>
              <Ionicons name="medical-outline" size={12} color={C.text3} />
              <Text style={s.treatText}>{item.payment.case.treatmentType}</Text>
            </View>
          )}
        </View>
      )}

      {/* Created date */}
      <View style={s.dateRow}>
        <Ionicons name="calendar-outline" size={12} color={C.text3} />
        <Text style={s.dateText}>Created {new Date(item.createdAt).toLocaleDateString()}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={s.root}>
      {/* Summary */}
      <View style={s.summaryRow}>
        <View style={s.sumCard}>
          <Text style={s.sumLabel}>Total Invoices</Text>
          <Text style={s.sumVal}>{data?.total || 0}</Text>
        </View>
      </View>

      {/* List */}
      <FlatList
        data={data?.invoices || []}
        renderItem={renderInvoice}
        keyExtractor={item => item.id}
        contentContainerStyle={s.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={C.primary} />}
        ListEmptyComponent={
          <View style={s.empty}>
            <Ionicons name="receipt-outline" size={56} color={C.text3} />
            <Text style={s.emptyText}>No invoices found</Text>
          </View>
        }
        onEndReached={() => { if (data && data.invoices.length < data.total) setPage(p => p + 1); }}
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

  summaryRow: { padding: 16, backgroundColor: C.white, borderBottomWidth: 1, borderBottomColor: C.border },
  sumCard: { backgroundColor: C.bg, borderRadius: 12, padding: 12, alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 4, elevation: 1 },
  sumLabel: { fontSize: 11, color: C.text3, marginBottom: 4 },
  sumVal: { fontSize: 20, fontWeight: '800', color: C.text1 },

  list: { padding: 16, paddingBottom: 40 },
  card: {
    backgroundColor: C.white, borderRadius: 16, padding: 16, marginBottom: 10,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
  },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  iconWrap: { width: 44, height: 44, borderRadius: 12, backgroundColor: C.amber + '15', justifyContent: 'center', alignItems: 'center' },
  invoiceNum: { fontSize: 15, fontWeight: '700', color: C.text1, marginBottom: 2 },
  patientName: { fontSize: 12, color: C.text2 },
  viewBtn: { width: 36, height: 36, borderRadius: 10, backgroundColor: C.primary + '10', justifyContent: 'center', alignItems: 'center' },

  paymentBlock: { marginBottom: 8, paddingBottom: 8, borderBottomWidth: 1, borderBottomColor: C.border },
  amountRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  amountLabel: { fontSize: 12, color: C.text3 },
  amountVal: { fontSize: 18, fontWeight: '800', color: C.text1 },
  treatRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  treatText: { fontSize: 12, color: C.text3 },

  dateRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  dateText: { fontSize: 11, color: C.text3 },

  empty: { alignItems: 'center', paddingVertical: 60, gap: 12 },
  emptyText: { fontSize: 14, color: C.text2 },
});
