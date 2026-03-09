/**
 * Admin App - Medical Disclaimers Screen
 */

import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl, ActivityIndicator } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { complianceService, MedicalDisclaimer } from '../../../services/api/compliance';

const C = {
  bg: '#F8FAFC', white: '#FFFFFF', primary: '#6366f1',
  text1: '#0F172A', text2: '#64748B', text3: '#94A3B8', border: '#E2E8F0',
  success: '#10b981', warning: '#f59e0b', error: '#ef4444',
};

export default function DisclaimersScreen() {
  const { data: disclaimers, isLoading, error, refetch } = useQuery({
    queryKey: ['medical-disclaimers'],
    queryFn: () => complianceService.getMedicalDisclaimers(),
    staleTime: 60_000,
  });

  const [refreshing, setRefreshing] = React.useState(false);
  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  if (isLoading && !disclaimers) {
    return (
      <View style={s.center}>
        <ActivityIndicator size="large" color={C.primary} />
        <Text style={s.loadingText}>Loading disclaimers...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={s.center}>
        <Ionicons name="alert-circle-outline" size={48} color={C.error} />
        <Text style={s.errorText}>Error loading disclaimers</Text>
        <TouchableOpacity style={s.retryBtn} onPress={() => refetch()}>
          <Text style={s.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <FlatList
      data={disclaimers || []}
      keyExtractor={item => item.id}
      contentContainerStyle={s.list}
      style={{ backgroundColor: C.bg }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={C.primary} />}
      renderItem={({ item }: { item: MedicalDisclaimer }) => (
        <View style={s.card}>
          <View style={s.cardTop}>
            <View style={s.iconWrap}>
              <Ionicons name="document-text" size={20} color={C.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.title} numberOfLines={2}>{item.title}</Text>
              <Text style={s.version}>v{item.version}</Text>
            </View>
            <View style={[s.badge, { backgroundColor: item.isActive ? C.success + '18' : C.text3 + '18' }]}>
              <Text style={[s.badgeText, { color: item.isActive ? C.success : C.text3 }]}>
                {item.isActive ? 'ACTIVE' : 'INACTIVE'}
              </Text>
            </View>
          </View>

          <Text style={s.content} numberOfLines={3}>{item.content}</Text>

          <View style={s.metaRow}>
            <View style={s.metaItem}>
              <Ionicons name="calendar-outline" size={12} color={C.text3} />
              <Text style={s.metaText}>Effective {new Date(item.effectiveDate).toLocaleDateString()}</Text>
            </View>
            {item.requiredFor.length > 0 && (
              <View style={s.metaItem}>
                <Ionicons name="lock-closed-outline" size={12} color={C.text3} />
                <Text style={s.metaText}>Required for {item.requiredFor.length} type(s)</Text>
              </View>
            )}
          </View>

          {item.requiredFor.length > 0 && (
            <View style={s.tagsRow}>
              {item.requiredFor.map(type => (
                <View key={type} style={s.tag}>
                  <Text style={s.tagText}>{type.replace(/_/g, ' ')}</Text>
                </View>
              ))}
            </View>
          )}
        </View>
      )}
      ListEmptyComponent={
        <View style={s.empty}>
          <Ionicons name="document-text-outline" size={56} color={C.text3} />
          <Text style={s.emptyText}>No medical disclaimers found</Text>
        </View>
      }
    />
  );
}

// React import needed for useState
import React from 'react';

const s = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12, backgroundColor: C.bg },
  loadingText: { fontSize: 14, color: C.text2 },
  errorText: { fontSize: 14, color: C.error },
  retryBtn: { backgroundColor: C.primary, borderRadius: 8, paddingHorizontal: 20, paddingVertical: 10 },
  retryText: { color: C.white, fontWeight: '600' },
  list: { padding: 16, paddingBottom: 40 },
  card: {
    backgroundColor: C.white, borderRadius: 16, padding: 16, marginBottom: 12,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
  },
  cardTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginBottom: 10 },
  iconWrap: { width: 40, height: 40, borderRadius: 10, backgroundColor: C.primary + '15', justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 15, fontWeight: '700', color: C.text1, marginBottom: 2 },
  version: { fontSize: 12, color: C.text3 },
  badge: { borderRadius: 99, paddingHorizontal: 10, paddingVertical: 4 },
  badgeText: { fontSize: 10, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.3 },
  content: { fontSize: 13, color: C.text2, lineHeight: 19, marginBottom: 10 },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, paddingTop: 10, borderTopWidth: 1, borderTopColor: C.border, marginBottom: 8 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { fontSize: 11, color: C.text3 },
  tagsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tag: { backgroundColor: C.primary + '12', borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  tagText: { fontSize: 10, color: C.primary, fontWeight: '600', textTransform: 'uppercase' },
  empty: { alignItems: 'center', paddingVertical: 60, gap: 12 },
  emptyText: { fontSize: 14, color: C.text2 },
});
