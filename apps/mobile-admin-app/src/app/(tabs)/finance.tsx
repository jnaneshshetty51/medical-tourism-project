/**
 * Admin App - Finance Hub (Clean Minimal Redesign)
 */

import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

const C = {
  bg: '#F8FAFC', white: '#FFFFFF', primary: '#6366f1',
  text1: '#0F172A', text2: '#64748B', text3: '#94A3B8', border: '#E2E8F0',
};

const MODULES = [
  { title: 'Payments', desc: 'View and manage all payments', icon: 'card-outline', route: '/(pages)/payments', color: '#3b82f6' },
  { title: 'Settlements', desc: 'Hospital settlements & commissions', icon: 'swap-horizontal-outline', route: '/(pages)/settlements', color: '#10b981' },
  { title: 'Invoices', desc: 'Generated invoices and receipts', icon: 'receipt-outline', route: '/(pages)/invoices', color: '#f59e0b' },
  { title: 'Commissions', desc: 'Commission records and tracking', icon: 'percent-outline', route: '/(tabs)/commissions', color: '#8b5cf6' },
  { title: 'Overrides', desc: 'Payment adjustments and waivers', icon: 'shield-outline', route: '/(pages)/finance/overrides', color: '#ef4444' },
];

export default function FinanceScreen() {
  const router = useRouter();

  return (
    <ScrollView style={s.root} contentContainerStyle={{ padding: 20, paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={s.headerCard}>
        <View style={s.headerIcon}>
          <Ionicons name="wallet" size={28} color={C.primary} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={s.headerTitle}>Finance Management</Text>
          <Text style={s.headerSub}>Comprehensive financial oversight and controls</Text>
        </View>
      </View>

      {/* Module list */}
      <Text style={s.sectionTitle}>Modules</Text>
      {MODULES.map((m, i) => (
        <TouchableOpacity key={i} style={s.moduleCard} onPress={() => router.push(m.route as any)} activeOpacity={0.8}>
          <View style={[s.moduleIcon, { backgroundColor: m.color + '15' }]}>
            <Ionicons name={m.icon as any} size={24} color={m.color} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={s.moduleTitle}>{m.title}</Text>
            <Text style={s.moduleDesc}>{m.desc}</Text>
          </View>
          <View style={s.chevronWrap}>
            <Ionicons name="chevron-forward" size={16} color={C.text3} />
          </View>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  headerCard: {
    flexDirection: 'row', alignItems: 'center', gap: 16,
    backgroundColor: C.white, borderRadius: 16, padding: 20, marginBottom: 24,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 3,
  },
  headerIcon: { width: 56, height: 56, borderRadius: 28, backgroundColor: C.primary + '15', justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 18, fontWeight: '800', color: C.text1, marginBottom: 2 },
  headerSub: { fontSize: 13, color: C.text2 },
  sectionTitle: { fontSize: 13, fontWeight: '700', color: C.text3, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 12, marginLeft: 4 },
  moduleCard: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    backgroundColor: C.white, borderRadius: 16, padding: 16, marginBottom: 10,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
  },
  moduleIcon: { width: 48, height: 48, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
  moduleTitle: { fontSize: 15, fontWeight: '700', color: C.text1, marginBottom: 2 },
  moduleDesc: { fontSize: 12, color: C.text2 },
  chevronWrap: { width: 28, height: 28, borderRadius: 14, backgroundColor: C.bg, justifyContent: 'center', alignItems: 'center' },
});
