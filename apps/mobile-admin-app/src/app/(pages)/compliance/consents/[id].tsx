/**
 * Admin App - Consent Detail Screen
 */

import React from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, TouchableOpacity } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { complianceService, ConsentLog } from '../../../../services/api/compliance';

const C = {
  bg: '#F8FAFC', white: '#FFFFFF', primary: '#6366f1',
  text1: '#0F172A', text2: '#64748B', text3: '#94A3B8', border: '#E2E8F0',
  success: '#10b981', warning: '#f59e0b', error: '#ef4444',
};

const STATUS_COLORS: Record<string, string> = {
  ACCEPTED: C.success,
  REVOKED: C.error,
  PENDING: C.warning,
};

const TYPE_LABELS: Record<string, string> = {
  MEDICAL_DISCLAIMER: 'Medical Disclaimer',
  NO_GUARANTEE: 'No Guarantee',
  DATA_PRIVACY: 'Data Privacy',
  TERMS_OF_SERVICE: 'Terms of Service',
  TREATMENT_CONSENT: 'Treatment Consent',
};

export default function ConsentDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  // Fetch consent log by fetching the full list and finding by ID
  // (No getById method in service — filter from list)
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['consent-detail', id],
    queryFn: async () => {
      const result = await complianceService.getConsentLogs({ limit: 100 });
      return result.logs.find(l => l.id === id) ?? null;
    },
    enabled: !!id,
    staleTime: 30_000,
  });

  if (isLoading) {
    return (
      <View style={s.center}>
        <ActivityIndicator size="large" color={C.primary} />
        <Text style={s.loadingText}>Loading consent...</Text>
      </View>
    );
  }

  if (error || !data) {
    return (
      <View style={s.center}>
        <Ionicons name="alert-circle-outline" size={48} color={C.error} />
        <Text style={s.errorText}>Consent record not found</Text>
        <TouchableOpacity style={s.retryBtn} onPress={() => refetch()}>
          <Text style={s.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const consent = data as ConsentLog;
  const statusColor = STATUS_COLORS[consent.status] || C.text2;

  return (
    <ScrollView style={s.root} contentContainerStyle={{ paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={s.headerCard}>
        <View style={s.headerTop}>
          <View style={s.iconWrap}>
            <Ionicons name="document-text" size={22} color={C.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={s.typeLabel}>{TYPE_LABELS[consent.consentType] || consent.consentType}</Text>
            <Text style={s.versionText}>Version {consent.version}</Text>
          </View>
          <View style={[s.statusPill, { backgroundColor: statusColor + '18' }]}>
            <Text style={[s.statusText, { color: statusColor }]}>{consent.status}</Text>
          </View>
        </View>
      </View>

      {/* Patient Info */}
      <View style={s.section}>
        <Text style={s.sectionTitle}>Patient</Text>
        <View style={s.card}>
          <InfoRow label="Patient ID" value={consent.patientId.substring(0, 12) + '...'} />
          <View style={s.divider} />
          <InfoRow label="Anonymized ID" value={consent.patientAnonymizedId || '—'} />
        </View>
      </View>

      {/* Consent Timeline */}
      <View style={s.section}>
        <Text style={s.sectionTitle}>Timeline</Text>
        <View style={s.card}>
          {consent.acceptedAt && (
            <>
              <View style={s.timelineRow}>
                <Ionicons name="checkmark-circle" size={16} color={C.success} />
                <View style={{ flex: 1 }}>
                  <Text style={s.timelineLabel}>Accepted</Text>
                  <Text style={s.timelineDate}>{new Date(consent.acceptedAt).toLocaleString()}</Text>
                </View>
              </View>
              <View style={s.divider} />
            </>
          )}
          {consent.revokedAt && (
            <View style={s.timelineRow}>
              <Ionicons name="close-circle" size={16} color={C.error} />
              <View style={{ flex: 1 }}>
                <Text style={s.timelineLabel}>Revoked</Text>
                <Text style={s.timelineDate}>{new Date(consent.revokedAt).toLocaleString()}</Text>
              </View>
            </View>
          )}
          {!consent.acceptedAt && !consent.revokedAt && (
            <View style={s.timelineRow}>
              <Ionicons name="time-outline" size={16} color={C.warning} />
              <Text style={s.timelineLabel}>Pending consent</Text>
            </View>
          )}
        </View>
      </View>

      {/* Technical Details */}
      {(consent.ipAddress || consent.userAgent) && (
        <View style={s.section}>
          <Text style={s.sectionTitle}>Technical Details</Text>
          <View style={s.card}>
            {consent.ipAddress && (
              <>
                <InfoRow label="IP Address" value={consent.ipAddress} icon="wifi-outline" />
                <View style={s.divider} />
              </>
            )}
            {consent.userAgent && (
              <InfoRow label="User Agent" value={consent.userAgent} icon="phone-portrait-outline" />
            )}
          </View>
        </View>
      )}

      {/* Consent Content */}
      <View style={s.section}>
        <Text style={s.sectionTitle}>Consent Content</Text>
        <View style={s.contentCard}>
          <Text style={s.contentText}>{consent.content}</Text>
        </View>
      </View>
    </ScrollView>
  );
}

function InfoRow({ label, value, icon }: { label: string; value: string; icon?: keyof typeof Ionicons.glyphMap }) {
  return (
    <View style={s.infoRow}>
      <Text style={s.infoLabel}>{label}</Text>
      <View style={s.infoRight}>
        {icon && <Ionicons name={icon} size={13} color={C.text3} style={{ marginRight: 4 }} />}
        <Text style={s.infoValue} numberOfLines={2}>{value}</Text>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12, backgroundColor: C.bg },
  loadingText: { fontSize: 14, color: C.text2 },
  errorText: { fontSize: 14, color: C.error },
  retryBtn: { backgroundColor: C.primary, borderRadius: 8, paddingHorizontal: 20, paddingVertical: 10 },
  retryText: { color: C.white, fontWeight: '600' },
  headerCard: { backgroundColor: C.white, padding: 20, borderBottomWidth: 1, borderBottomColor: C.border },
  headerTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconWrap: { width: 44, height: 44, borderRadius: 12, backgroundColor: C.primary + '15', justifyContent: 'center', alignItems: 'center' },
  typeLabel: { fontSize: 16, fontWeight: '700', color: C.text1 },
  versionText: { fontSize: 12, color: C.text3, marginTop: 2 },
  statusPill: { borderRadius: 99, paddingHorizontal: 12, paddingVertical: 5 },
  statusText: { fontSize: 11, fontWeight: '700', textTransform: 'uppercase' },
  section: { paddingHorizontal: 20, marginTop: 20 },
  sectionTitle: { fontSize: 11, fontWeight: '700', color: C.text3, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 10, marginLeft: 4 },
  card: {
    backgroundColor: C.white, borderRadius: 16, overflow: 'hidden',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
  },
  divider: { height: 1, backgroundColor: C.border, marginHorizontal: 16 },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 13 },
  infoLabel: { fontSize: 13, color: C.text3, fontWeight: '500' },
  infoRight: { flexDirection: 'row', alignItems: 'center', flex: 1, justifyContent: 'flex-end' },
  infoValue: { fontSize: 13, fontWeight: '600', color: C.text1, textAlign: 'right', flexShrink: 1 },
  timelineRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, paddingHorizontal: 16, paddingVertical: 13 },
  timelineLabel: { fontSize: 13, fontWeight: '600', color: C.text1 },
  timelineDate: { fontSize: 12, color: C.text3, marginTop: 2 },
  contentCard: {
    backgroundColor: C.white, borderRadius: 16, padding: 16,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
  },
  contentText: { fontSize: 13, color: C.text2, lineHeight: 20 },
});
