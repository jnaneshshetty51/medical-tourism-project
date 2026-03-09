/**
 * Admin App - No-Guarantee Acknowledgements Screen
 */

import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl, ActivityIndicator } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { complianceService, NoGuaranteeAcknowledgement } from '../../../services/api/compliance';

const C = {
  bg: '#F8FAFC', white: '#FFFFFF', primary: '#6366f1',
  text1: '#0F172A', text2: '#64748B', text3: '#94A3B8', border: '#E2E8F0',
  success: '#10b981', warning: '#f59e0b', error: '#ef4444',
};

export default function NoGuaranteeScreen() {
  const [refreshing, setRefreshing] = useState(false);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['no-guarantee-acknowledgements'],
    queryFn: () => complianceService.getNoGuaranteeAcknowledgements(),
    staleTime: 60_000,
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
        <Text style={s.loadingText}>Loading acknowledgements...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={s.center}>
        <Ionicons name="alert-circle-outline" size={48} color={C.error} />
        <Text style={s.errorText}>Error loading acknowledgements</Text>
        <TouchableOpacity style={s.retryBtn} onPress={() => refetch()}>
          <Text style={s.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const items = data || [];

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      {/* Stats strip */}
      <View style={s.statsRow}>
        <View style={s.statCard}>
          <Text style={s.statNum}>{items.length}</Text>
          <Text style={s.statLabel}>Total</Text>
        </View>
        <View style={s.statCard}>
          <Text style={[s.statNum, { color: C.success }]}>
            {items.filter(i => !!i.acknowledgedAt).length}
          </Text>
          <Text style={s.statLabel}>Acknowledged</Text>
        </View>
      </View>

      <FlatList
        data={items}
        keyExtractor={item => item.id}
        contentContainerStyle={s.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={C.primary} />}
        renderItem={({ item }: { item: NoGuaranteeAcknowledgement }) => (
          <View style={s.card}>
            <View style={s.cardTop}>
              <View style={s.iconWrap}>
                <Ionicons name="shield-checkmark-outline" size={20} color={C.warning} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={s.caseId}>Case #{item.caseId.substring(0, 8)}</Text>
                <Text style={s.patientId}>Patient #{item.patientId.substring(0, 8)}</Text>
              </View>
              <View style={s.badge}>
                <Text style={s.badgeText}>v{item.version}</Text>
              </View>
            </View>

            <Text style={s.content} numberOfLines={2}>{item.content}</Text>

            <View style={s.footer}>
              <View style={s.footerItem}>
                <Ionicons name="checkmark-circle-outline" size={13} color={C.success} />
                <Text style={s.footerText}>
                  Acknowledged {new Date(item.acknowledgedAt).toLocaleDateString()}
                </Text>
              </View>
              <View style={s.footerItem}>
                <Ionicons name="person-outline" size={13} color={C.text3} />
                <Text style={s.footerText} numberOfLines={1}>{item.acknowledgedBy}</Text>
              </View>
            </View>
          </View>
        )}
        ListEmptyComponent={
          <View style={s.empty}>
            <Ionicons name="shield-outline" size={56} color={C.text3} />
            <Text style={s.emptyText}>No acknowledgements found</Text>
          </View>
        }
      />
    </View>
  );
}

const s = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12, backgroundColor: C.bg },
  loadingText: { fontSize: 14, color: C.text2 },
  errorText: { fontSize: 14, color: C.error },
  retryBtn: { backgroundColor: C.primary, borderRadius: 8, paddingHorizontal: 20, paddingVertical: 10 },
  retryText: { color: C.white, fontWeight: '600' },
  statsRow: {
    flexDirection: 'row', gap: 12, padding: 16,
    backgroundColor: C.white, borderBottomWidth: 1, borderBottomColor: C.border,
  },
  statCard: { flex: 1, backgroundColor: C.bg, borderRadius: 12, padding: 12, alignItems: 'center' },
  statNum: { fontSize: 22, fontWeight: '800', color: C.text1 },
  statLabel: { fontSize: 11, color: C.text3, marginTop: 2 },
  list: { padding: 16, paddingBottom: 40 },
  card: {
    backgroundColor: C.white, borderRadius: 16, padding: 16, marginBottom: 10,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
  },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 10 },
  iconWrap: { width: 40, height: 40, borderRadius: 10, backgroundColor: C.warning + '15', justifyContent: 'center', alignItems: 'center' },
  caseId: { fontSize: 14, fontWeight: '700', color: C.text1 },
  patientId: { fontSize: 12, color: C.text3 },
  badge: { backgroundColor: C.bg, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4, borderWidth: 1, borderColor: C.border },
  badgeText: { fontSize: 11, color: C.text2, fontWeight: '600' },
  content: { fontSize: 13, color: C.text2, lineHeight: 19, marginBottom: 10 },
  footer: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, paddingTop: 10, borderTopWidth: 1, borderTopColor: C.border },
  footerItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  footerText: { fontSize: 11, color: C.text3 },
  empty: { alignItems: 'center', paddingVertical: 60, gap: 12 },
  emptyText: { fontSize: 14, color: C.text2 },
});
