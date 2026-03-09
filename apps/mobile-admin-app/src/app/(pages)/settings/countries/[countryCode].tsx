/**
 * Admin App - Edit Country Restrictions Screen
 */

import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity,
  Alert, ActivityIndicator, Switch,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { systemService, CountryControl } from '../../../../services/api/system';

const C = {
  bg: '#F8FAFC', white: '#FFFFFF', primary: '#6366f1',
  text1: '#0F172A', text2: '#64748B', text3: '#94A3B8', border: '#E2E8F0',
  success: '#10b981', error: '#ef4444', warning: '#f59e0b',
};

export default function EditCountryScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { countryCode } = useLocalSearchParams<{ countryCode: string }>();

  const [form, setForm] = useState({
    enabled: true,
    maxCasesPerMonth: '',
    requiresApproval: false,
    treatments: '', // comma-separated treatment IDs
  });

  const { data: countries, isLoading } = useQuery({
    queryKey: ['country-controls'],
    queryFn: () => systemService.getCountryControls(),
  });

  const country = countries?.find(c => c.countryCode === countryCode);

  useEffect(() => {
    if (country) {
      setForm({
        enabled: country.enabled,
        maxCasesPerMonth: country.restrictions?.maxCasesPerMonth
          ? String(country.restrictions.maxCasesPerMonth)
          : '',
        requiresApproval: country.restrictions?.requiresApproval ?? false,
        treatments: country.restrictions?.treatments?.join(', ') ?? '',
      });
    }
  }, [country]);

  const updateMutation = useMutation({
    mutationFn: () => {
      const treatmentList = form.treatments.trim()
        ? form.treatments.split(',').map(t => t.trim()).filter(Boolean)
        : undefined;

      return systemService.updateCountryControl(countryCode!, {
        enabled: form.enabled,
        restrictions: {
          maxCasesPerMonth: form.maxCasesPerMonth ? parseInt(form.maxCasesPerMonth) : undefined,
          requiresApproval: form.requiresApproval || undefined,
          treatments: treatmentList,
        },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['country-controls'] });
      Alert.alert('Saved', 'Country restrictions updated', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    },
    onError: (error: any) => {
      Alert.alert('Error', error.message || 'Failed to update country');
    },
  });

  if (isLoading) {
    return (
      <View style={s.center}>
        <ActivityIndicator size="large" color={C.primary} />
      </View>
    );
  }

  if (!country && !isLoading) {
    return (
      <View style={s.center}>
        <Ionicons name="alert-circle-outline" size={48} color={C.error} />
        <Text style={s.errorText}>Country "{countryCode}" not found</Text>
        <TouchableOpacity style={s.backBtn} onPress={() => router.back()}>
          <Text style={s.backBtnText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={s.root} contentContainerStyle={{ paddingBottom: 60 }}>
      {/* Country identity card */}
      <View style={s.identityCard}>
        <View style={s.flagCircle}>
          <Ionicons name="flag" size={28} color={form.enabled ? C.success : C.text3} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={s.countryName}>{country?.countryName ?? countryCode}</Text>
          <Text style={s.countryCode}>{countryCode}</Text>
        </View>
        <View style={[s.badge, { backgroundColor: form.enabled ? C.success + '15' : C.text3 + '15' }]}>
          <Text style={[s.badgeText, { color: form.enabled ? C.success : C.text3 }]}>
            {form.enabled ? 'ENABLED' : 'DISABLED'}
          </Text>
        </View>
      </View>

      {/* Enable / Disable */}
      <View style={s.section}>
        <Text style={s.sectionTitle}>Availability</Text>
        <View style={s.toggleRow}>
          <View>
            <Text style={s.label}>Allow Cases from This Country</Text>
            <Text style={s.toggleSub}>Patients from {country?.countryName} can submit cases</Text>
          </View>
          <Switch
            value={form.enabled}
            onValueChange={v => setForm({ ...form, enabled: v })}
            trackColor={{ false: C.border, true: C.primary }}
          />
        </View>
      </View>

      {/* Restrictions */}
      <View style={s.section}>
        <Text style={s.sectionTitle}>Restrictions</Text>

        <Text style={s.label}>Max Cases per Month</Text>
        <TextInput
          style={s.input}
          value={form.maxCasesPerMonth}
          onChangeText={v => setForm({ ...form, maxCasesPerMonth: v.replace(/[^0-9]/g, '') })}
          placeholder="Unlimited (leave blank)"
          placeholderTextColor={C.text3}
          keyboardType="numeric"
        />

        <View style={[s.toggleRow, { marginTop: 16 }]}>
          <View>
            <Text style={s.label}>Requires Manual Approval</Text>
            <Text style={s.toggleSub}>Cases need admin sign-off before processing</Text>
          </View>
          <Switch
            value={form.requiresApproval}
            onValueChange={v => setForm({ ...form, requiresApproval: v })}
            trackColor={{ false: C.border, true: C.warning }}
          />
        </View>
      </View>

      {/* Treatment Allowlist */}
      <View style={s.section}>
        <Text style={s.sectionTitle}>Allowed Treatments</Text>
        <TextInput
          style={[s.input, s.textArea]}
          value={form.treatments}
          onChangeText={v => setForm({ ...form, treatments: v })}
          placeholder={'treatment-id-1, treatment-id-2\n(leave blank to allow all)'}
          placeholderTextColor={C.text3}
          multiline
          numberOfLines={4}
          autoCapitalize="none"
          autoCorrect={false}
        />
        <Text style={s.hint}>Comma-separated treatment IDs. Leave empty to allow all treatments.</Text>
      </View>

      {/* Metadata */}
      {country && (
        <View style={s.metaSection}>
          <Text style={s.metaText}>Last updated: {new Date(country.updatedAt).toLocaleString()}</Text>
          {country.updatedBy && <Text style={s.metaText}>Updated by: {country.updatedBy}</Text>}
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
  flagCircle: {
    width: 52, height: 52, borderRadius: 26,
    backgroundColor: C.bg, justifyContent: 'center', alignItems: 'center',
    borderWidth: 1, borderColor: C.border,
  },
  countryName: { fontSize: 17, fontWeight: '700', color: C.text1 },
  countryCode: { fontSize: 13, color: C.text3, marginTop: 2 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 99 },
  badgeText: { fontSize: 11, fontWeight: '700', letterSpacing: 0.5 },
  section: { paddingHorizontal: 20, marginTop: 24 },
  sectionTitle: { fontSize: 12, fontWeight: '700', color: C.text3, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 12 },
  label: { fontSize: 13, fontWeight: '600', color: C.text2, marginBottom: 6 },
  input: {
    backgroundColor: C.white, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12,
    fontSize: 14, color: C.text1, borderWidth: 1, borderColor: C.border,
  },
  textArea: { minHeight: 90, textAlignVertical: 'top' },
  hint: { fontSize: 11, color: C.text3, marginTop: 4 },
  toggleRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: C.white, borderRadius: 12, padding: 14,
    borderWidth: 1, borderColor: C.border,
  },
  toggleSub: { fontSize: 11, color: C.text3, marginTop: 2, maxWidth: 240 },
  metaSection: {
    paddingHorizontal: 20, marginTop: 20, gap: 4,
    paddingVertical: 12, backgroundColor: C.white,
    borderTopWidth: 1, borderBottomWidth: 1, borderColor: C.border,
  },
  metaText: { fontSize: 11, color: C.text3 },
  submitBtn: { backgroundColor: C.primary, borderRadius: 12, padding: 16, alignItems: 'center', marginBottom: 10 },
  submitText: { color: C.white, fontWeight: '700', fontSize: 15 },
  cancelBtn: { backgroundColor: C.white, borderRadius: 12, padding: 16, alignItems: 'center', borderWidth: 1, borderColor: C.border },
  cancelText: { color: C.text2, fontWeight: '600', fontSize: 15 },
});
