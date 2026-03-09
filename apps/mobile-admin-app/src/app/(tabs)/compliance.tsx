/**
 * Admin App - Compliance Dashboard Screen (Medical/Compliance Admin)
 */

import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { complianceService } from '@/services/api/compliance';

const C = {
  bg: '#F8FAFC', white: '#FFFFFF', primary: '#6366f1',
  success: '#10b981', warning: '#f59e0b', error: '#ef4444', info: '#3b82f6',
  text1: '#0F172A', text2: '#64748B', text3: '#94A3B8', border: '#E2E8F0',
};

const QUICK_LINKS = [
  { title: 'Consent Logs', subtitle: 'Patient consent records', icon: 'clipboard-outline' as const, color: '#6366f1', route: '/(pages)/compliance/consents' },
  { title: 'Incidents', subtitle: 'Active incident reports', icon: 'warning-outline' as const, color: '#ef4444', route: '/(pages)/compliance/incidents' },
  { title: 'Compliance Review', subtitle: 'Pending reviews', icon: 'shield-checkmark-outline' as const, color: '#10b981', route: '/(pages)/compliance/index' },
  { title: 'Data Privacy', subtitle: 'Privacy acceptances', icon: 'lock-closed-outline' as const, color: '#3b82f6', route: '/(pages)/compliance/data-privacy' as any },
];

export default function ComplianceScreen() {
  const router = useRouter();

  const { data, isLoading, error } = useQuery({
    queryKey: ['admin-compliance-dashboard'],
    queryFn: () => complianceService.getComplianceDashboard(),
    staleTime: 120_000,
    retry: 1,
  });

  const stats = data || {
    totalConsents: 0, pendingConsents: 0, revokedConsents: 0,
    activeDisclaimers: 0, openIncidents: 0, criticalIncidents: 0, resolvedIncidents: 0,
  };

  return (
    <ScrollView style={s.root} contentContainerStyle={{ paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
      {/* Overview cards */}
      <View style={s.section}>
        <Text style={s.sectionTitle}>Overview</Text>
        {isLoading && <View style={s.loadingWrap}><ActivityIndicator size="small" color={C.primary} /></View>}
        {!isLoading && (
          <View style={s.statsGrid}>
            <View style={[s.statCard, { borderTopColor: C.primary }]}>
              <Text style={[s.statVal, { color: C.primary }]}>{stats.totalConsents}</Text>
              <Text style={s.statLabel}>Total Consents</Text>
            </View>
            <View style={[s.statCard, { borderTopColor: C.warning }]}>
              <Text style={[s.statVal, { color: C.warning }]}>{stats.pendingConsents}</Text>
              <Text style={s.statLabel}>Pending</Text>
            </View>
            <View style={[s.statCard, { borderTopColor: C.error }]}>
              <Text style={[s.statVal, { color: C.error }]}>{stats.openIncidents}</Text>
              <Text style={s.statLabel}>Open Incidents</Text>
            </View>
            <View style={[s.statCard, { borderTopColor: C.error }]}>
              <Text style={[s.statVal, { color: C.error }]}>{stats.criticalIncidents}</Text>
              <Text style={s.statLabel}>Critical</Text>
            </View>
            <View style={[s.statCard, { borderTopColor: C.success }]}>
              <Text style={[s.statVal, { color: C.success }]}>{stats.resolvedIncidents}</Text>
              <Text style={s.statLabel}>Resolved</Text>
            </View>
            <View style={[s.statCard, { borderTopColor: C.info }]}>
              <Text style={[s.statVal, { color: C.info }]}>{stats.activeDisclaimers}</Text>
              <Text style={s.statLabel}>Disclaimers</Text>
            </View>
          </View>
        )}
      </View>

      {/* Quick links */}
      <View style={s.section}>
        <Text style={s.sectionTitle}>Quick Access</Text>
        <View style={s.card}>
          {QUICK_LINKS.map((link, i) => (
            <TouchableOpacity
              key={link.title}
              style={[s.linkRow, i < QUICK_LINKS.length - 1 && s.linkBorder]}
              onPress={() => router.push(link.route)}
              activeOpacity={0.75}
            >
              <View style={[s.linkIcon, { backgroundColor: link.color + '15' }]}>
                <Ionicons name={link.icon} size={20} color={link.color} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={s.linkTitle}>{link.title}</Text>
                <Text style={s.linkSubtitle}>{link.subtitle}</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={C.text3} />
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Incidents alert */}
      {stats.criticalIncidents > 0 && (
        <View style={s.section}>
          <TouchableOpacity
            style={s.alertCard}
            onPress={() => router.push('/(pages)/compliance/incidents')}
            activeOpacity={0.85}
          >
            <Ionicons name="alert-circle" size={22} color={C.error} />
            <View style={{ flex: 1 }}>
              <Text style={s.alertTitle}>{stats.criticalIncidents} Critical Incident{stats.criticalIncidents > 1 ? 's' : ''}</Text>
              <Text style={s.alertSubtitle}>Require immediate attention</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={C.error} />
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  section: { paddingHorizontal: 20, marginTop: 20 },
  sectionTitle: { fontSize: 12, fontWeight: '700', color: C.text3, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 10, marginLeft: 4 },
  loadingWrap: { paddingVertical: 20, alignItems: 'center' },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  statCard: {
    flex: 1, minWidth: '30%', backgroundColor: C.white, borderRadius: 14, padding: 14,
    borderTopWidth: 3, alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 6, elevation: 2,
  },
  statVal: { fontSize: 24, fontWeight: '800', marginBottom: 4 },
  statLabel: { fontSize: 11, color: C.text3, textAlign: 'center' },
  card: {
    backgroundColor: C.white, borderRadius: 16,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
  },
  linkRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14, gap: 14 },
  linkBorder: { borderBottomWidth: 1, borderBottomColor: C.border },
  linkIcon: { width: 42, height: 42, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  linkTitle: { fontSize: 15, fontWeight: '600', color: C.text1, marginBottom: 2 },
  linkSubtitle: { fontSize: 12, color: C.text3 },
  alertCard: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    backgroundColor: C.error + '10', borderRadius: 14, padding: 16,
    borderWidth: 1, borderColor: C.error + '30',
  },
  alertTitle: { fontSize: 14, fontWeight: '700', color: C.error, marginBottom: 2 },
  alertSubtitle: { fontSize: 12, color: C.error + 'CC' },
});
