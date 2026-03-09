/**
 * Admin App - Legal Documents Management Screen
 */

import React, { useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  ScrollView, Alert, Modal, RefreshControl, TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const C = {
  bg: '#F8FAFC', white: '#FFFFFF', primary: '#6366f1',
  text1: '#0F172A', text2: '#64748B', text3: '#94A3B8', border: '#E2E8F0',
  success: '#10b981', error: '#ef4444', warning: '#f59e0b', info: '#3b82f6',
};

type DocStatus = 'ACTIVE' | 'ARCHIVED' | 'DRAFT';

interface LegalDoc {
  id: string;
  title: string;
  type: string;
  version: string;
  status: DocStatus;
  requiresConsent: boolean;
  lastUpdated: string;
  updatedBy: string;
  effectiveDate: string;
  content: string;
  totalConsents?: number;
}

const LEGAL_DOCS: LegalDoc[] = [
  {
    id: 'tos-v21',
    title: 'Terms of Service',
    type: 'TERMS',
    version: 'v2.1',
    status: 'ACTIVE',
    requiresConsent: true,
    lastUpdated: '2025-01-15',
    updatedBy: 'admin@platform.com',
    effectiveDate: '2025-01-20',
    totalConsents: 4821,
    content: 'These Terms of Service govern your use of the MedTour platform...',
  },
  {
    id: 'pp-v30',
    title: 'Privacy Policy',
    type: 'PRIVACY',
    version: 'v3.0',
    status: 'ACTIVE',
    requiresConsent: true,
    lastUpdated: '2025-02-01',
    updatedBy: 'legal@platform.com',
    effectiveDate: '2025-02-10',
    totalConsents: 4651,
    content: 'This Privacy Policy explains how we collect, use and protect your personal data...',
  },
  {
    id: 'md-v15',
    title: 'Medical Disclaimer',
    type: 'MEDICAL',
    version: 'v1.5',
    status: 'ACTIVE',
    requiresConsent: true,
    lastUpdated: '2025-01-20',
    updatedBy: 'admin@platform.com',
    effectiveDate: '2025-01-25',
    totalConsents: 3204,
    content: 'MedTour is a medical tourism coordination platform. We are not a healthcare provider...',
  },
  {
    id: 'ng-v12',
    title: 'No-Guarantee Acknowledgement',
    type: 'NO_GUARANTEE',
    version: 'v1.2',
    status: 'ACTIVE',
    requiresConsent: true,
    lastUpdated: '2024-12-10',
    updatedBy: 'legal@platform.com',
    effectiveDate: '2024-12-15',
    totalConsents: 2987,
    content: 'The platform does not guarantee medical outcomes. Treatments and procedures carry inherent risks...',
  },
  {
    id: 'dsa-v20',
    title: 'Data Sharing Agreement',
    type: 'DATA_SHARING',
    version: 'v2.0',
    status: 'ACTIVE',
    requiresConsent: false,
    lastUpdated: '2025-01-30',
    updatedBy: 'admin@platform.com',
    effectiveDate: '2025-02-01',
    content: 'This agreement governs how patient data is shared with partner hospitals...',
  },
  {
    id: 'cp-v10',
    title: 'Cookie Policy',
    type: 'COOKIE',
    version: 'v1.0',
    status: 'ARCHIVED',
    requiresConsent: false,
    lastUpdated: '2024-11-01',
    updatedBy: 'admin@platform.com',
    effectiveDate: '2024-11-01',
    content: 'Our website uses cookies to improve your browsing experience...',
  },
  {
    id: 'tos-v20',
    title: 'Terms of Service',
    type: 'TERMS',
    version: 'v2.0',
    status: 'ARCHIVED',
    requiresConsent: true,
    lastUpdated: '2024-10-01',
    updatedBy: 'admin@platform.com',
    effectiveDate: '2024-10-05',
    totalConsents: 1243,
    content: 'Previous version of Terms of Service...',
  },
];

const TYPE_ICONS: Record<string, string> = {
  TERMS: 'document-text',
  PRIVACY: 'shield',
  MEDICAL: 'medical',
  NO_GUARANTEE: 'warning',
  DATA_SHARING: 'share',
  COOKIE: 'ellipsis-horizontal-circle',
};

const TYPE_COLORS: Record<string, string> = {
  TERMS: C.primary,
  PRIVACY: '#8b5cf6',
  MEDICAL: C.error,
  NO_GUARANTEE: C.warning,
  DATA_SHARING: C.info,
  COOKIE: C.text3,
};

const STATUS_FILTERS: (DocStatus | 'ALL')[] = ['ALL', 'ACTIVE', 'DRAFT', 'ARCHIVED'];

const statusColor = (s: DocStatus) => {
  if (s === 'ACTIVE') return C.success;
  if (s === 'DRAFT') return C.warning;
  return C.text3;
};

export default function LegalDocumentsScreen() {
  const [filter, setFilter] = useState<DocStatus | 'ALL'>('ALL');
  const [selectedDoc, setSelectedDoc] = useState<LegalDoc | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const filtered = LEGAL_DOCS.filter(d => filter === 'ALL' || d.status === filter);
  const activeCount = LEGAL_DOCS.filter(d => d.status === 'ACTIVE').length;
  const consentRequired = LEGAL_DOCS.filter(d => d.requiresConsent && d.status === 'ACTIVE').length;
  const totalConsents = LEGAL_DOCS.reduce((sum, d) => sum + (d.totalConsents ?? 0), 0);

  const handleNewVersion = (doc: LegalDoc) => {
    Alert.alert(
      'New Version',
      `Create a new draft version of "${doc.title}"?\n\nThis will create a DRAFT copy of ${doc.version} for editing.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Create Draft', onPress: () => Alert.alert('Draft Created', 'A draft has been created. Open the Content Management section to edit it.') },
      ]
    );
  };

  const handleArchive = (doc: LegalDoc) => {
    Alert.alert(
      'Archive Document',
      `Archive "${doc.title}" ${doc.version}?\n\nArchived documents are no longer shown to users.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Archive', style: 'destructive', onPress: () => Alert.alert('Archived', 'Document has been archived.') },
      ]
    );
  };

  return (
    <View style={s.root}>
      {/* Stats bar */}
      <View style={s.statsRow}>
        <View style={s.stat}>
          <Text style={s.statVal}>{LEGAL_DOCS.length}</Text>
          <Text style={s.statLabel}>Total Docs</Text>
        </View>
        <View style={s.statDivider} />
        <View style={s.stat}>
          <Text style={[s.statVal, { color: C.success }]}>{activeCount}</Text>
          <Text style={s.statLabel}>Active</Text>
        </View>
        <View style={s.statDivider} />
        <View style={s.stat}>
          <Text style={[s.statVal, { color: C.primary }]}>{consentRequired}</Text>
          <Text style={s.statLabel}>Need Consent</Text>
        </View>
        <View style={s.statDivider} />
        <View style={s.stat}>
          <Text style={[s.statVal, { color: C.info }]}>{(totalConsents / 1000).toFixed(1)}K</Text>
          <Text style={s.statLabel}>Consents</Text>
        </View>
      </View>

      {/* Filter chips */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.filterStrip} contentContainerStyle={s.filterContent}>
        {STATUS_FILTERS.map(f => {
          const active = filter === f;
          const col = f === 'ACTIVE' ? C.success : f === 'DRAFT' ? C.warning : f === 'ARCHIVED' ? C.text3 : C.primary;
          return (
            <TouchableOpacity key={f} style={[s.chip, active && { backgroundColor: col + '15', borderColor: col }]} onPress={() => setFilter(f)}>
              <Text style={[s.chipText, active && { color: col, fontWeight: '700' }]}>{f}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* List */}
      <FlatList
        data={filtered}
        keyExtractor={i => i.id}
        contentContainerStyle={s.list}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); setTimeout(() => setRefreshing(false), 800); }} tintColor={C.primary} />
        }
        renderItem={({ item }) => {
          const sc = statusColor(item.status);
          const typeColor = TYPE_COLORS[item.type] || C.primary;
          const typeIcon = TYPE_ICONS[item.type] || 'document-text';
          return (
            <TouchableOpacity style={s.card} activeOpacity={0.85} onPress={() => setSelectedDoc(item)}>
              <View style={s.cardTop}>
                <View style={[s.iconWrap, { backgroundColor: typeColor + '12' }]}>
                  <Ionicons name={typeIcon as any} size={22} color={typeColor} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={s.docTitle}>{item.title}</Text>
                  <Text style={s.docVersion}>Version {item.version}</Text>
                </View>
                <View style={[s.pill, { backgroundColor: sc + '15' }]}>
                  <Text style={[s.pillText, { color: sc }]}>{item.status}</Text>
                </View>
              </View>

              <View style={s.cardMeta}>
                <View style={s.metaItem}>
                  <Ionicons name="calendar-outline" size={12} color={C.text3} />
                  <Text style={s.metaText}>Updated {new Date(item.lastUpdated).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</Text>
                </View>
                <View style={s.metaItem}>
                  <Ionicons name="flash-outline" size={12} color={C.text3} />
                  <Text style={s.metaText}>Effective {new Date(item.effectiveDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</Text>
                </View>
                {item.requiresConsent && (
                  <View style={s.metaItem}>
                    <Ionicons name="checkmark-circle-outline" size={12} color={C.primary} />
                    <Text style={[s.metaText, { color: C.primary }]}>Consent required</Text>
                  </View>
                )}
                {item.totalConsents != null && (
                  <View style={s.metaItem}>
                    <Ionicons name="people-outline" size={12} color={C.info} />
                    <Text style={[s.metaText, { color: C.info }]}>{item.totalConsents.toLocaleString()} consents</Text>
                  </View>
                )}
              </View>

              <View style={s.cardActions}>
                <TouchableOpacity style={s.viewBtn} onPress={() => setSelectedDoc(item)}>
                  <Ionicons name="eye-outline" size={14} color={C.primary} />
                  <Text style={s.viewBtnText}>View</Text>
                </TouchableOpacity>
                {item.status === 'ACTIVE' && (
                  <TouchableOpacity style={s.actionBtn} onPress={() => handleNewVersion(item)}>
                    <Ionicons name="create-outline" size={14} color={C.text2} />
                    <Text style={s.actionBtnText}>New Version</Text>
                  </TouchableOpacity>
                )}
                {item.status === 'ACTIVE' && (
                  <TouchableOpacity style={[s.actionBtn, { borderColor: C.error + '40' }]} onPress={() => handleArchive(item)}>
                    <Ionicons name="archive-outline" size={14} color={C.error} />
                    <Text style={[s.actionBtnText, { color: C.error }]}>Archive</Text>
                  </TouchableOpacity>
                )}
              </View>
            </TouchableOpacity>
          );
        }}
        ListEmptyComponent={
          <View style={s.empty}>
            <Ionicons name="documents-outline" size={56} color={C.text3} />
            <Text style={s.emptyText}>No documents in this category</Text>
          </View>
        }
      />

      {/* Document detail modal */}
      <Modal visible={!!selectedDoc} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setSelectedDoc(null)}>
        {selectedDoc && (
          <View style={s.modal}>
            <View style={s.modalHeader}>
              <View style={{ flex: 1 }}>
                <Text style={s.modalTitle}>{selectedDoc.title}</Text>
                <Text style={s.modalSub}>Version {selectedDoc.version} · Effective {new Date(selectedDoc.effectiveDate).toLocaleDateString()}</Text>
              </View>
              <TouchableOpacity onPress={() => setSelectedDoc(null)} style={s.modalClose}>
                <Ionicons name="close" size={22} color={C.text2} />
              </TouchableOpacity>
            </View>

            <View style={s.modalMeta}>
              <View style={[s.pill, { backgroundColor: statusColor(selectedDoc.status) + '15' }]}>
                <Text style={[s.pillText, { color: statusColor(selectedDoc.status) }]}>{selectedDoc.status}</Text>
              </View>
              {selectedDoc.requiresConsent && (
                <View style={[s.pill, { backgroundColor: C.primary + '15' }]}>
                  <Text style={[s.pillText, { color: C.primary }]}>REQUIRES CONSENT</Text>
                </View>
              )}
              {selectedDoc.totalConsents != null && (
                <Text style={s.consentCount}>{selectedDoc.totalConsents.toLocaleString()} users consented</Text>
              )}
            </View>

            <ScrollView style={s.modalBody} showsVerticalScrollIndicator={false}>
              <Text style={s.modalContent}>{selectedDoc.content}</Text>
              <View style={s.modalFooter}>
                <Text style={s.modalFooterText}>Last updated: {new Date(selectedDoc.lastUpdated).toLocaleDateString()}</Text>
                <Text style={s.modalFooterText}>Updated by: {selectedDoc.updatedBy}</Text>
              </View>
            </ScrollView>
          </View>
        )}
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  statsRow: { flexDirection: 'row', backgroundColor: C.white, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: C.border },
  stat: { flex: 1, alignItems: 'center' },
  statVal: { fontSize: 20, fontWeight: '800', color: C.primary },
  statLabel: { fontSize: 10, color: C.text3, marginTop: 2, textTransform: 'uppercase', letterSpacing: 0.5 },
  statDivider: { width: 1, backgroundColor: C.border, marginVertical: 6 },
  filterStrip: { backgroundColor: C.white, borderBottomWidth: 1, borderBottomColor: C.border, maxHeight: 54 },
  filterContent: { paddingHorizontal: 16, paddingVertical: 10, gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 99, backgroundColor: C.white, borderWidth: 1.5, borderColor: C.border },
  chipText: { fontSize: 12, fontWeight: '600', color: C.text2 },
  list: { padding: 16, paddingBottom: 40 },
  card: {
    backgroundColor: C.white, borderRadius: 16, padding: 16, marginBottom: 12,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 3,
  },
  cardTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginBottom: 10 },
  iconWrap: { width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  docTitle: { fontSize: 15, fontWeight: '700', color: C.text1, marginBottom: 2 },
  docVersion: { fontSize: 12, color: C.text3 },
  pill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 99 },
  pillText: { fontSize: 10, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.3 },
  cardMeta: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, paddingBottom: 10, borderBottomWidth: 1, borderBottomColor: C.bg },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { fontSize: 11, color: C.text3 },
  cardActions: { flexDirection: 'row', gap: 8, paddingTop: 10 },
  viewBtn: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: C.primary + '12', borderRadius: 8, paddingHorizontal: 14, paddingVertical: 8 },
  viewBtnText: { color: C.primary, fontWeight: '600', fontSize: 13 },
  actionBtn: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: C.bg, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8, borderWidth: 1, borderColor: C.border },
  actionBtnText: { color: C.text2, fontWeight: '600', fontSize: 13 },
  empty: { alignItems: 'center', paddingVertical: 60, gap: 10 },
  emptyText: { fontSize: 14, color: C.text2 },
  // Modal
  modal: { flex: 1, backgroundColor: C.bg },
  modalHeader: { flexDirection: 'row', alignItems: 'flex-start', padding: 20, backgroundColor: C.white, borderBottomWidth: 1, borderBottomColor: C.border, gap: 12 },
  modalTitle: { fontSize: 18, fontWeight: '700', color: C.text1 },
  modalSub: { fontSize: 12, color: C.text3, marginTop: 3 },
  modalClose: { width: 36, height: 36, borderRadius: 18, backgroundColor: C.bg, justifyContent: 'center', alignItems: 'center' },
  modalMeta: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 20, paddingVertical: 12, backgroundColor: C.white, borderBottomWidth: 1, borderBottomColor: C.border, flexWrap: 'wrap' },
  consentCount: { fontSize: 12, color: C.info, fontWeight: '600' },
  modalBody: { flex: 1, padding: 20 },
  modalContent: { fontSize: 14, color: C.text1, lineHeight: 22 },
  modalFooter: { marginTop: 24, paddingTop: 16, borderTopWidth: 1, borderTopColor: C.border, gap: 4 },
  modalFooterText: { fontSize: 11, color: C.text3 },
});
