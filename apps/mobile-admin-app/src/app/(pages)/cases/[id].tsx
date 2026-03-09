/**
 * Admin App - Case Detail Screen
 */

import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import apiClient from '@/services/api/client';

const C = {
  bg: '#F8FAFC', white: '#FFFFFF', primary: '#6366f1',
  success: '#10b981', warning: '#f59e0b', error: '#ef4444', info: '#3b82f6',
  text1: '#0F172A', text2: '#64748B', text3: '#94A3B8', border: '#E2E8F0',
};

const statusColor = (s: string) => {
  switch (s) {
    case 'NEW': return C.info;
    case 'IN_PROGRESS': return C.warning;
    case 'COMPLETED': return C.success;
    case 'CLOSED': return C.text3;
    default: return C.primary;
  }
};

const fetchCase = async (id: string) => {
  const res = await apiClient.get(`/api/admin/cases/${id}`);
  return res.data;
};

interface InfoRowProps { label: string; value: string; icon?: keyof typeof Ionicons.glyphMap }
const InfoRow = ({ label, value, icon }: InfoRowProps) => (
  <View style={s.infoRow}>
    <Text style={s.infoLabel}>{label}</Text>
    <View style={s.infoRight}>
      {icon && <Ionicons name={icon} size={14} color={C.text3} style={{ marginRight: 4 }} />}
      <Text style={s.infoValue} numberOfLines={2}>{value || '—'}</Text>
    </View>
  </View>
);

export default function CaseDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const { data, isLoading, error } = useQuery({
    queryKey: ['admin-case', id],
    queryFn: () => fetchCase(id!),
    enabled: !!id,
    retry: 1,
  });

  if (isLoading) {
    return (
      <View style={s.center}>
        <ActivityIndicator size="large" color={C.primary} />
        <Text style={{ color: C.text2, marginTop: 12 }}>Loading case...</Text>
      </View>
    );
  }

  if (error || !data) {
    return (
      <View style={s.center}>
        <Ionicons name="alert-circle-outline" size={56} color={C.error} />
        <Text style={s.errorText}>Failed to load case</Text>
        <Text style={s.errorSub}>Case #{id}</Text>
      </View>
    );
  }

  const c = data.case || data;
  const sc = statusColor(c.status);

  return (
    <ScrollView style={s.root} contentContainerStyle={{ paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
      {/* Header card */}
      <View style={s.headerCard}>
        <View style={s.caseIdRow}>
          <Ionicons name="folder-open" size={16} color={C.primary} />
          <Text style={s.caseId}>{c.caseNumber || id}</Text>
          <View style={[s.statusPill, { backgroundColor: sc + '18' }]}>
            <Text style={[s.statusText, { color: sc }]}>{c.status?.replace(/_/g, ' ')}</Text>
          </View>
        </View>
        <Text style={s.treatmentTitle}>{c.treatmentType || c.treatment || 'Medical Case'}</Text>
        <Text style={s.createdAt}>
          Created {c.createdAt ? new Date(c.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}
        </Text>
      </View>

      {/* Patient info */}
      <View style={s.section}>
        <Text style={s.sectionTitle}>Patient</Text>
        <View style={s.card}>
          {c.patient && (
            <>
              <InfoRow label="Name" value={c.patient.name} icon="person-outline" />
              <View style={s.rowDivider} />
              <InfoRow label="Email" value={c.patient.email} icon="mail-outline" />
              {c.patient.country && (
                <>
                  <View style={s.rowDivider} />
                  <InfoRow label="Country" value={c.patient.country} icon="globe-outline" />
                </>
              )}
            </>
          )}
          {!c.patient && <Text style={s.noData}>Patient information unavailable</Text>}
        </View>
      </View>

      {/* Hospital info */}
      {(c.hospital || c.hospitalName) && (
        <View style={s.section}>
          <Text style={s.sectionTitle}>Hospital</Text>
          <View style={s.card}>
            <InfoRow label="Name" value={c.hospital?.name || c.hospitalName} icon="business-outline" />
            {c.hospital?.city && (
              <>
                <View style={s.rowDivider} />
                <InfoRow label="City" value={c.hospital.city} icon="location-outline" />
              </>
            )}
          </View>
        </View>
      )}

      {/* Case details */}
      <View style={s.section}>
        <Text style={s.sectionTitle}>Case Details</Text>
        <View style={s.card}>
          <InfoRow label="Treatment" value={c.treatmentType || c.treatment || '—'} icon="medical-outline" />
          {c.budget && (
            <>
              <View style={s.rowDivider} />
              <InfoRow label="Budget" value={`${c.budget?.currency || 'USD'} ${c.budget?.amount || '—'}`} icon="cash-outline" />
            </>
          )}
          {c.travelDate && (
            <>
              <View style={s.rowDivider} />
              <InfoRow label="Travel Date" value={new Date(c.travelDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })} icon="airplane-outline" />
            </>
          )}
          {c.assignedDoctorId && (
            <>
              <View style={s.rowDivider} />
              <InfoRow label="Assigned Doctor" value={c.doctor?.name || c.assignedDoctorId} icon="person-circle-outline" />
            </>
          )}
        </View>
      </View>

      {/* Actions */}
      <View style={s.section}>
        <Text style={s.sectionTitle}>Actions</Text>
        <View style={s.actionsRow}>
          <TouchableOpacity
            style={s.actionBtn}
            onPress={() => router.push(`/(pages)/cases/${id}/timeline` as any)}
            activeOpacity={0.8}
          >
            <Ionicons name="git-branch-outline" size={20} color={C.primary} />
            <Text style={s.actionText}>Timeline</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={s.actionBtn}
            onPress={() => router.push(`/(pages)/patients/${c.patientId}` as any)}
            activeOpacity={0.8}
          >
            <Ionicons name="person-outline" size={20} color={C.info} />
            <Text style={[s.actionText, { color: C.info }]}>Patient Profile</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12, backgroundColor: C.bg },
  errorText: { fontSize: 16, fontWeight: '700', color: C.error },
  errorSub: { fontSize: 13, color: C.text3 },

  headerCard: {
    backgroundColor: C.white, padding: 20,
    borderBottomWidth: 1, borderBottomColor: C.border,
  },
  caseIdRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  caseId: { fontSize: 13, fontWeight: '700', color: C.primary },
  statusPill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 99, marginLeft: 'auto' },
  statusText: { fontSize: 11, fontWeight: '700', textTransform: 'uppercase' },
  treatmentTitle: { fontSize: 20, fontWeight: '800', color: C.text1, marginBottom: 6 },
  createdAt: { fontSize: 13, color: C.text3 },

  section: { paddingHorizontal: 20, marginTop: 20 },
  sectionTitle: {
    fontSize: 12, fontWeight: '700', color: C.text3,
    textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 10, marginLeft: 4,
  },
  card: {
    backgroundColor: C.white, borderRadius: 16, overflow: 'hidden',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
  },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 13 },
  infoLabel: { fontSize: 13, color: C.text3, fontWeight: '500' },
  infoRight: { flexDirection: 'row', alignItems: 'center', flex: 1, justifyContent: 'flex-end' },
  infoValue: { fontSize: 14, fontWeight: '600', color: C.text1, textAlign: 'right', flexShrink: 1 },
  rowDivider: { height: 1, backgroundColor: C.border, marginHorizontal: 16 },
  noData: { padding: 16, fontSize: 13, color: C.text3, textAlign: 'center' },

  actionsRow: { flexDirection: 'row', gap: 12 },
  actionBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, backgroundColor: C.white, borderRadius: 14, padding: 14,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
  },
  actionText: { fontSize: 14, fontWeight: '700', color: C.primary },
});
