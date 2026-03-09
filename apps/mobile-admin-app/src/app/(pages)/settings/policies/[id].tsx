/**
 * Admin App - Edit Policy Rule Screen
 */

import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity,
  Alert, ActivityIndicator, Switch,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { systemService, PolicyRule } from '../../../../services/api/system';

const C = {
  bg: '#F8FAFC', white: '#FFFFFF', primary: '#6366f1',
  text1: '#0F172A', text2: '#64748B', text3: '#94A3B8', border: '#E2E8F0',
  success: '#10b981', error: '#ef4444', warning: '#f59e0b',
};

const RULE_TYPES: Array<{ value: PolicyRule['type']; label: string; icon: string; color: string }> = [
  { value: 'eligibility', label: 'Eligibility', icon: 'checkmark-circle', color: '#3b82f6' },
  { value: 'pricing', label: 'Pricing', icon: 'cash', color: C.success },
  { value: 'sla', label: 'SLA', icon: 'time', color: C.warning },
  { value: 'compliance', label: 'Compliance', icon: 'shield-checkmark', color: C.error },
  { value: 'workflow', label: 'Workflow', icon: 'git-branch', color: '#8b5cf6' },
];

export default function EditPolicyRuleScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { id } = useLocalSearchParams<{ id: string }>();

  const [form, setForm] = useState({
    name: '',
    description: '',
    type: 'workflow' as PolicyRule['type'],
    condition: '',
    action: '',
    priority: '10',
    enabled: true,
  });

  const { data: rule, isLoading } = useQuery({
    queryKey: ['policy-rule', id],
    queryFn: () => systemService.getPolicyRule(id!),
    enabled: !!id,
  });

  useEffect(() => {
    if (rule) {
      setForm({
        name: rule.name,
        description: rule.description || '',
        type: rule.type,
        condition: typeof rule.condition === 'string' ? rule.condition : JSON.stringify(rule.condition, null, 2),
        action: typeof rule.action === 'string' ? rule.action : JSON.stringify(rule.action, null, 2),
        priority: String(rule.priority),
        enabled: rule.enabled,
      });
    }
  }, [rule]);

  const updateMutation = useMutation({
    mutationFn: () => systemService.updatePolicyRule(id!, {
      name: form.name.trim(),
      description: form.description.trim(),
      type: form.type,
      condition: form.condition.trim(),
      action: form.action.trim(),
      priority: parseInt(form.priority) || 10,
      enabled: form.enabled,
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['policy-rules'] });
      queryClient.invalidateQueries({ queryKey: ['policy-rule', id] });
      Alert.alert('Success', 'Policy rule updated', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    },
    onError: (error: any) => {
      Alert.alert('Error', error.message || 'Failed to update policy rule');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => systemService.deletePolicyRule(id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['policy-rules'] });
      router.back();
    },
    onError: (error: any) => {
      Alert.alert('Error', error.message || 'Failed to delete policy rule');
    },
  });

  const handleSubmit = () => {
    if (!form.name.trim()) {
      Alert.alert('Validation', 'Name is required');
      return;
    }
    if (!form.condition.trim()) {
      Alert.alert('Validation', 'Condition is required');
      return;
    }
    if (!form.action.trim()) {
      Alert.alert('Validation', 'Action is required');
      return;
    }
    updateMutation.mutate();
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Policy Rule',
      `Are you sure you want to delete "${rule?.name}"? This cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => deleteMutation.mutate() },
      ]
    );
  };

  if (isLoading) {
    return (
      <View style={s.center}>
        <ActivityIndicator size="large" color={C.primary} />
        <Text style={s.loadingText}>Loading policy rule...</Text>
      </View>
    );
  }

  if (!rule && !isLoading) {
    return (
      <View style={s.center}>
        <Ionicons name="alert-circle-outline" size={48} color={C.error} />
        <Text style={s.errorText}>Policy rule not found</Text>
        <TouchableOpacity style={s.retryBtn} onPress={() => router.back()}>
          <Text style={s.retryText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={s.root} contentContainerStyle={{ paddingBottom: 60 }} showsVerticalScrollIndicator={false}>
      {/* Metadata row */}
      {rule && (
        <View style={s.metaCard}>
          <Text style={s.metaText}>ID: {rule.id.substring(0, 8)}…</Text>
          {rule.createdAt && (
            <Text style={s.metaText}>Created {new Date(rule.createdAt).toLocaleDateString()}</Text>
          )}
        </View>
      )}

      {/* Name */}
      <View style={s.section}>
        <Text style={s.label}>Rule Name *</Text>
        <TextInput
          style={s.input}
          value={form.name}
          onChangeText={v => setForm({ ...form, name: v })}
          placeholder="e.g. Block high-risk countries"
          placeholderTextColor={C.text3}
        />
      </View>

      {/* Description */}
      <View style={s.section}>
        <Text style={s.label}>Description</Text>
        <TextInput
          style={[s.input, s.textArea]}
          value={form.description}
          onChangeText={v => setForm({ ...form, description: v })}
          placeholder="Describe what this rule does..."
          placeholderTextColor={C.text3}
          multiline
          numberOfLines={3}
        />
      </View>

      {/* Type */}
      <View style={s.section}>
        <Text style={s.label}>Rule Type *</Text>
        <View style={s.typeGrid}>
          {RULE_TYPES.map(t => (
            <TouchableOpacity
              key={t.value}
              style={[s.typeBtn, form.type === t.value && { borderColor: t.color, backgroundColor: t.color + '12' }]}
              onPress={() => setForm({ ...form, type: t.value })}
            >
              <Ionicons name={t.icon as any} size={16} color={form.type === t.value ? t.color : C.text3} />
              <Text style={[s.typeBtnText, form.type === t.value && { color: t.color, fontWeight: '700' }]}>
                {t.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Priority */}
      <View style={s.section}>
        <Text style={s.label}>Priority (higher = runs first)</Text>
        <TextInput
          style={s.input}
          value={form.priority}
          onChangeText={v => setForm({ ...form, priority: v.replace(/[^0-9]/g, '') })}
          placeholder="10"
          placeholderTextColor={C.text3}
          keyboardType="numeric"
        />
      </View>

      {/* Condition */}
      <View style={s.section}>
        <Text style={s.label}>Condition (JSON or expression) *</Text>
        <TextInput
          style={[s.input, s.codeArea]}
          value={form.condition}
          onChangeText={v => setForm({ ...form, condition: v })}
          placeholder={'{ "field": "country", "operator": "in", "value": ["US","UK"] }'}
          placeholderTextColor={C.text3}
          multiline
          numberOfLines={4}
          autoCapitalize="none"
          autoCorrect={false}
        />
      </View>

      {/* Action */}
      <View style={s.section}>
        <Text style={s.label}>Action (JSON or expression) *</Text>
        <TextInput
          style={[s.input, s.codeArea]}
          value={form.action}
          onChangeText={v => setForm({ ...form, action: v })}
          placeholder={'{ "type": "BLOCK", "reason": "Country not supported" }'}
          placeholderTextColor={C.text3}
          multiline
          numberOfLines={4}
          autoCapitalize="none"
          autoCorrect={false}
        />
      </View>

      {/* Enabled toggle */}
      <View style={s.section}>
        <View style={s.toggleRow}>
          <View>
            <Text style={s.label}>Enable Rule</Text>
            <Text style={s.toggleSubtitle}>Rule will be active immediately</Text>
          </View>
          <Switch
            value={form.enabled}
            onValueChange={v => setForm({ ...form, enabled: v })}
            trackColor={{ false: C.border, true: C.primary }}
          />
        </View>
      </View>

      {/* Submit */}
      <View style={s.section}>
        <TouchableOpacity
          style={[s.submitBtn, updateMutation.isPending && { opacity: 0.6 }]}
          onPress={handleSubmit}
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
        <TouchableOpacity
          style={[s.deleteBtn, deleteMutation.isPending && { opacity: 0.6 }]}
          onPress={handleDelete}
          disabled={deleteMutation.isPending}
        >
          {deleteMutation.isPending
            ? <ActivityIndicator color={C.error} />
            : (
              <View style={s.deleteBtnInner}>
                <Ionicons name="trash-outline" size={16} color={C.error} />
                <Text style={s.deleteText}>Delete Rule</Text>
              </View>
            )
          }
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12, backgroundColor: C.bg },
  loadingText: { fontSize: 14, color: C.text2 },
  errorText: { fontSize: 14, color: C.error },
  retryBtn: { backgroundColor: C.primary, borderRadius: 8, paddingHorizontal: 20, paddingVertical: 10 },
  retryText: { color: C.white, fontWeight: '600' },
  metaCard: {
    flexDirection: 'row', justifyContent: 'space-between',
    backgroundColor: C.white, paddingHorizontal: 20, paddingVertical: 10,
    borderBottomWidth: 1, borderBottomColor: C.border,
  },
  metaText: { fontSize: 11, color: C.text3 },
  section: { paddingHorizontal: 20, marginTop: 20 },
  label: { fontSize: 13, fontWeight: '600', color: C.text2, marginBottom: 8 },
  input: {
    backgroundColor: C.white, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12,
    fontSize: 14, color: C.text1, borderWidth: 1, borderColor: C.border,
  },
  textArea: { minHeight: 80, textAlignVertical: 'top' },
  codeArea: { minHeight: 100, textAlignVertical: 'top', fontFamily: 'monospace', fontSize: 12 },
  typeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  typeBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10,
    borderWidth: 1.5, borderColor: C.border, backgroundColor: C.white,
  },
  typeBtnText: { fontSize: 13, color: C.text3, fontWeight: '500' },
  toggleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: C.white, borderRadius: 12, padding: 16, borderWidth: 1, borderColor: C.border },
  toggleSubtitle: { fontSize: 11, color: C.text3, marginTop: 2 },
  submitBtn: { backgroundColor: C.primary, borderRadius: 12, padding: 16, alignItems: 'center', marginBottom: 10 },
  submitText: { color: C.white, fontWeight: '700', fontSize: 15 },
  cancelBtn: { backgroundColor: C.white, borderRadius: 12, padding: 16, alignItems: 'center', borderWidth: 1, borderColor: C.border, marginBottom: 10 },
  cancelText: { color: C.text2, fontWeight: '600', fontSize: 15 },
  deleteBtn: { borderRadius: 12, padding: 16, alignItems: 'center', borderWidth: 1, borderColor: C.error + '40' },
  deleteBtnInner: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  deleteText: { color: C.error, fontWeight: '600', fontSize: 15 },
});
