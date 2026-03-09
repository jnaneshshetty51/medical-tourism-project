/**
 * Admin App - Edit Treatment Restrictions Screen
 */

import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity,
  Alert, ActivityIndicator, Switch,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { systemService, TreatmentControl } from '../../../../services/api/system';

const C = {
  bg: '#F8FAFC', white: '#FFFFFF', primary: '#6366f1',
  text1: '#0F172A', text2: '#64748B', text3: '#94A3B8', border: '#E2E8F0',
  success: '#10b981', error: '#ef4444', warning: '#f59e0b',
};

export default function EditTreatmentScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { treatmentId } = useLocalSearchParams<{ treatmentId: string }>();

  const [form, setForm] = useState({
    enabled: true,
    requiresSpecialApproval: false,
    minAge: '',
    maxAge: '',
    countries: '',   // comma-separated country codes
    hospitals: '',   // comma-separated hospital IDs
  });

  const { data: treatments, isLoading } = useQuery({
    queryKey: ['treatment-controls'],
    queryFn: () => systemService.getTreatmentControls(),
  });

  const treatment = treatments?.find(t => t.treatmentId === treatmentId);

  useEffect(() => {
    if (treatment) {
      setForm({
        enabled: treatment.enabled,
        requiresSpecialApproval: treatment.restrictions?.requiresSpecialApproval ?? false,
        minAge: treatment.restrictions?.minAge ? String(treatment.restrictions.minAge) : '',
        maxAge: treatment.restrictions?.maxAge ? String(treatment.restrictions.maxAge) : '',
        countries: treatment.restrictions?.countries?.join(', ') ?? '',
        hospitals: treatment.restrictions?.hospitals?.join(', ') ?? '',
      });
    }
  }, [treatment]);

  const updateMutation = useMutation({
    mutationFn: () => {
      const countriesList = form.countries.trim()
        ? form.countries.split(',').map(c => c.trim()).filter(Boolean)
        : undefined;
      const hospitalsList = form.hospitals.trim()
        ? form.hospitals.split(',').map(h => h.trim()).filter(Boolean)
        : undefined;

      return systemService.updateTreatmentControl(treatmentId!, {
        enabled: form.enabled,
        restrictions: {
          requiresSpecialApproval: form.requiresSpecialApproval || undefined,
          minAge: form.minAge ? parseInt(form.minAge) : undefined,
          maxAge: form.maxAge ? parseInt(form.maxAge) : undefined,
          countries: countriesList,
          hospitals: hospitalsList,
        },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['treatment-controls'] });
      Alert.alert('Saved', 'Treatment restrictions updated', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    },
    onError: (error: any) => {
      Alert.alert('Error', error.message || 'Failed to update treatment');
    },
  });

  if (isLoading) {
    return (
      <View style={s.center}>
        <ActivityIndicator size="large" color={C.primary} />
      </View>
    );
  }

  if (!treatment && !isLoading) {
    return (
      <View style={s.center}>
        <Ionicons name="alert-circle-outline" size={48} color={C.error} />
        <Text style={s.errorText}>Treatment not found</Text>
        <TouchableOpacity style={s.backBtn} onPress={() => router.back()}>
          <Text style={s.backBtnText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={s.root} contentContainerStyle={{ paddingBottom: 60 }}>
      {/* Identity card */}
      <View style={s.identityCard}>
        <View style={s.iconCircle}>
          <Ionicons name="medical" size={26} color={form.enabled ? C.success : C.text3} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={s.treatmentName}>{treatment?.treatmentName ?? treatmentId}</Text>
          <Text style={s.treatmentId}>{treatmentId}</Text>
        </View>
        <View style={[s.badge, { backgroundColor: form.enabled ? C.success + '15' : C.text3 + '15' }]}>
          <Text style={[s.badgeText, { color: form.enabled ? C.success : C.text3 }]}>
            {form.enabled ? 'ENABLED' : 'DISABLED'}
          </Text>
        </View>
      </View>

      {/* Availability */}
      <View style={s.section}>
        <Text style={s.sectionTitle}>Availability</Text>
        <View style={s.toggleRow}>
          <View>
            <Text style={s.label}>Allow This Treatment</Text>
            <Text style={s.toggleSub}>Patients can request this treatment type</Text>
          </View>
          <Switch
            value={form.enabled}
            onValueChange={v => setForm({ ...form, enabled: v })}
            trackColor={{ false: C.border, true: C.primary }}
          />
        </View>
      </View>

      {/* Approval & Age */}
      <View style={s.section}>
        <Text style={s.sectionTitle}>Restrictions</Text>

        <View style={s.toggleRow}>
          <View>
            <Text style={s.label}>Requires Special Approval</Text>
            <Text style={s.toggleSub}>Additional admin review before proceeding</Text>
          </View>
          <Switch
            value={form.requiresSpecialApproval}
            onValueChange={v => setForm({ ...form, requiresSpecialApproval: v })}
            trackColor={{ false: C.border, true: C.warning }}
          />
        </View>

        <View style={[s.row, { marginTop: 16 }]}>
          <View style={{ flex: 1 }}>
            <Text style={s.label}>Min Age</Text>
            <TextInput
              style={s.input}
              value={form.minAge}
              onChangeText={v => setForm({ ...form, minAge: v.replace(/[^0-9]/g, '') })}
              placeholder="No limit"
              placeholderTextColor={C.text3}
              keyboardType="numeric"
            />
          </View>
          <View style={s.ageSeparator}>
            <Text style={s.ageDash}>—</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={s.label}>Max Age</Text>
            <TextInput
              style={s.input}
              value={form.maxAge}
              onChangeText={v => setForm({ ...form, maxAge: v.replace(/[^0-9]/g, '') })}
              placeholder="No limit"
              placeholderTextColor={C.text3}
              keyboardType="numeric"
            />
          </View>
        </View>
      </View>

      {/* Country allowlist */}
      <View style={s.section}>
        <Text style={s.sectionTitle}>Allowed Countries</Text>
        <TextInput
          style={[s.input, s.textArea]}
          value={form.countries}
          onChangeText={v => setForm({ ...form, countries: v })}
          placeholder={'IN, US, DE, GB\n(leave blank to allow all countries)'}
          placeholderTextColor={C.text3}
          multiline
          numberOfLines={3}
          autoCapitalize="characters"
          autoCorrect={false}
        />
        <Text style={s.hint}>Comma-separated ISO country codes. Leave empty to allow all.</Text>
      </View>

      {/* Hospital allowlist */}
      <View style={s.section}>
        <Text style={s.sectionTitle}>Allowed Hospitals</Text>
        <TextInput
          style={[s.input, s.textArea]}
          value={form.hospitals}
          onChangeText={v => setForm({ ...form, hospitals: v })}
          placeholder={'hospital-id-1, hospital-id-2\n(leave blank to allow all)'}
          placeholderTextColor={C.text3}
          multiline
          numberOfLines={3}
          autoCapitalize="none"
          autoCorrect={false}
        />
        <Text style={s.hint}>Comma-separated hospital IDs. Leave empty to allow all.</Text>
      </View>

      {/* Metadata */}
      {treatment && (
        <View style={s.metaSection}>
          <Text style={s.metaText}>Last updated: {new Date(treatment.updatedAt).toLocaleString()}</Text>
          {treatment.updatedBy && <Text style={s.metaText}>Updated by: {treatment.updatedBy}</Text>}
        </View>
      )}

      {/* Submit */}
      <View style={s.section}>
        <TouchableOpacity
          style={[s.submitBtn, updateMutation.isPending && { opacity: 0.6 }]}
          onPress={() => updateMutation.mutate()}
          disabled={updateMutation.isPending}
        >
          {updateMutation.isPending
            ? <ActivityIndicator color={C.white} />
            : <Text style={s.submitText}>Save Changes</Text>
          }
        </TouchableOpacity>
        <TouchableOpacity style={s.cancelBtn} onPress={() => router.back()}>
          <Text style={s.cancelText}>Cancel</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12, backgroundColor: C.bg },
  errorText: { fontSize: 14, color: C.error },
  backBtn: { backgroundColor: C.primary, borderRadius: 8, paddingHorizontal: 20, paddingVertical: 10, marginTop: 4 },
  backBtnText: { color: C.white, fontWeight: '600' },
  identityCard: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    backgroundColor: C.white, padding: 20,
    borderBottomWidth: 1, borderBottomColor: C.border,
  },
  iconCircle: {
    width: 52, height: 52, borderRadius: 26,
    backgroundColor: C.bg, justifyContent: 'center', alignItems: 'center',
    borderWidth: 1, borderColor: C.border,
  },
  treatmentName: { fontSize: 17, fontWeight: '700', color: C.text1 },
  treatmentId: { fontSize: 12, color: C.text3, marginTop: 2 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 99 },
  badgeText: { fontSize: 11, fontWeight: '700', letterSpacing: 0.5 },
  section: { paddingHorizontal: 20, marginTop: 24 },
  sectionTitle: { fontSize: 12, fontWeight: '700', color: C.text3, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 12 },
  label: { fontSize: 13, fontWeight: '600', color: C.text2, marginBottom: 6 },
  input: {
    backgroundColor: C.white, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12,
    fontSize: 14, color: C.text1, borderWidth: 1, borderColor: C.border,
  },
  textArea: { minHeight: 80, textAlignVertical: 'top' },
  hint: { fontSize: 11, color: C.text3, marginTop: 4 },
  toggleRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: C.white, borderRadius: 12, padding: 14,
    borderWidth: 1, borderColor: C.border,
  },
  toggleSub: { fontSize: 11, color: C.text3, marginTop: 2, maxWidth: 240 },
  row: { flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  ageSeparator: { paddingBottom: 12, justifyContent: 'flex-end' },
  ageDash: { fontSize: 18, color: C.text3 },
  metaSection: {
    paddingHorizontal: 20, marginTop: 20,
    paddingVertical: 12, backgroundColor: C.white,
    borderTopWidth: 1, borderBottomWidth: 1, borderColor: C.border, gap: 4,
  },
  metaText: { fontSize: 11, color: C.text3 },
  submitBtn: { backgroundColor: C.primary, borderRadius: 12, padding: 16, alignItems: 'center', marginBottom: 10 },
  submitText: { color: C.white, fontWeight: '700', fontSize: 15 },
  cancelBtn: { backgroundColor: C.white, borderRadius: 12, padding: 16, alignItems: 'center', borderWidth: 1, borderColor: C.border },
  cancelText: { color: C.text2, fontWeight: '600', fontSize: 15 },
});
