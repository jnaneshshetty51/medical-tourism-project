/**
 * Admin App - Policy & Rule Engine Screen
 * Create, edit, and manage policy rules
 */

import { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl, Alert, Modal, TextInput, Switch } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { systemService, PolicyRule } from '../../../services/api/system';
import { colors, spacing, typography, shadows } from '../../../theme';
import { useAuthStore } from '../../../store/authStore';
import { AdminRole } from '../../../config/roles';

const RULE_TYPE_COLORS: Record<string, string> = {
  eligibility: colors.status.info,
  pricing: colors.status.success,
  sla: colors.status.warning,
  compliance: colors.status.error,
  workflow: colors.secondary.DEFAULT,
};

const RULE_TYPE_ICONS: Record<string, string> = {
  eligibility: 'checkmark-circle',
  pricing: 'cash',
  sla: 'time',
  compliance: 'shield-checkmark',
  workflow: 'git-branch',
};

export default function PolicyRuleEngineScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const [refreshing, setRefreshing] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);

  const { data: rules, isLoading } = useQuery({
    queryKey: ['policy-rules'],
    queryFn: () => systemService.getPolicyRules(),
  });

  const deleteMutation = useMutation({
    mutationFn: (ruleId: string) => systemService.deletePolicyRule(ruleId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['policy-rules'] });
      Alert.alert('Success', 'Policy rule deleted successfully');
    },
    onError: (error: any) => {
      Alert.alert('Error', error.message || 'Failed to delete policy rule');
    },
  });

  const toggleMutation = useMutation({
    mutationFn: ({ ruleId, enabled }: { ruleId: string; enabled: boolean }) =>
      systemService.updatePolicyRule(ruleId, { enabled }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['policy-rules'] });
    },
  });

  // Only Super Admin can access
  if (user?.role !== AdminRole.SUPER_ADMIN) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Access Denied. Super Admin only.</Text>
      </View>
    );
  }

  const onRefresh = async () => {
    setRefreshing(true);
    await queryClient.invalidateQueries({ queryKey: ['policy-rules'] });
    setRefreshing(false);
  };

  const handleDelete = (rule: PolicyRule) => {
    Alert.alert(
      'Delete Policy Rule',
      `Are you sure you want to delete "${rule.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deleteMutation.mutate(rule.id),
        },
      ]
    );
  };

  const handleToggle = (ruleId: string, enabled: boolean) => {
    toggleMutation.mutate({ ruleId, enabled });
  };

  const sortedRules = [...(rules || [])].sort((a, b) => b.priority - a.priority);

  const renderRule = ({ item }: { item: PolicyRule }) => (
    <View style={styles.ruleCard}>
      <View style={styles.ruleHeader}>
        <View style={styles.ruleInfo}>
          <View style={[styles.typeBadge, { backgroundColor: RULE_TYPE_COLORS[item.type] + '20' }]}>
            <Ionicons
              name={RULE_TYPE_ICONS[item.type] as any}
              size={16}
              color={RULE_TYPE_COLORS[item.type]}
            />
            <Text style={[styles.typeText, { color: RULE_TYPE_COLORS[item.type] }]}>
              {item.type}
            </Text>
          </View>
          <Text style={styles.ruleName}>{item.name}</Text>
          <Text style={styles.ruleDescription}>{item.description}</Text>
        </View>
        <Switch
          value={item.enabled}
          onValueChange={(enabled) => handleToggle(item.id, enabled)}
          trackColor={{ false: colors.border.light, true: colors.primary.DEFAULT }}
        />
      </View>
      <View style={styles.ruleMeta}>
        <View style={styles.priorityBadge}>
          <Ionicons name="flag" size={12} color={colors.text.secondary} />
          <Text style={styles.priorityText}>Priority: {item.priority}</Text>
        </View>
        <Text style={styles.metaText}>
          Updated {new Date(item.updatedAt).toLocaleDateString()}
        </Text>
      </View>
      <View style={styles.ruleActions}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => router.push(`/(pages)/settings/policies/${item.id}` as any)}
        >
          <Ionicons name="create" size={16} color={colors.primary.DEFAULT} />
          <Text style={styles.actionButtonText}>Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionButton, styles.deleteButton]}
          onPress={() => handleDelete(item)}
        >
          <Ionicons name="trash" size={16} color={colors.status.error} />
          <Text style={[styles.actionButtonText, styles.deleteButtonText]}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (isLoading) {
    return (
      <View style={styles.center}>
        <Text style={styles.loadingText}>Loading policy rules...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={sortedRules}
        renderItem={renderRule}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListHeaderComponent={
          <TouchableOpacity
            style={styles.createButton}
            onPress={() => router.push('/(pages)/settings/policies/create' as any)}
          >
            <Ionicons name="add-circle" size={24} color={colors.primary.DEFAULT} />
            <Text style={styles.createButtonText}>Create New Policy Rule</Text>
          </TouchableOpacity>
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="document-text-outline" size={64} color={colors.text.tertiary} />
            <Text style={styles.emptyText}>No policy rules found</Text>
            <TouchableOpacity
              style={styles.emptyButton}
              onPress={() => router.push('/(pages)/settings/policies/create' as any)}
            >
              <Text style={styles.emptyButtonText}>Create Your First Rule</Text>
            </TouchableOpacity>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.m,
  },
  loadingText: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
  },
  errorText: {
    fontSize: typography.fontSize.base,
    color: colors.status.error,
    textAlign: 'center',
    padding: spacing.m,
  },
  list: {
    padding: spacing.m,
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background.secondary,
    padding: spacing.m,
    borderRadius: 12,
    marginBottom: spacing.m,
    gap: spacing.s,
    borderWidth: 2,
    borderColor: colors.primary.DEFAULT,
    borderStyle: 'dashed',
  },
  createButtonText: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary.DEFAULT,
  },
  ruleCard: {
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    padding: spacing.m,
    marginBottom: spacing.m,
    borderWidth: 1,
    borderColor: colors.border.light,
    ...shadows.sm,
  },
  ruleHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: spacing.s,
  },
  ruleInfo: {
    flex: 1,
    marginRight: spacing.m,
  },
  typeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.s,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
    marginBottom: spacing.s,
  },
  typeText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.bold,
    textTransform: 'uppercase',
  },
  ruleName: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  ruleDescription: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    lineHeight: typography.lineHeight.relaxed,
  },
  ruleMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.s,
    paddingTop: spacing.s,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  priorityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  priorityText: {
    fontSize: typography.fontSize.xs,
    color: colors.text.secondary,
  },
  metaText: {
    fontSize: typography.fontSize.xs,
    color: colors.text.tertiary,
  },
  ruleActions: {
    flexDirection: 'row',
    gap: spacing.s,
    marginTop: spacing.s,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.s,
    borderRadius: 8,
    backgroundColor: colors.background.primary,
    gap: spacing.xs,
    borderWidth: 1,
    borderColor: colors.primary.DEFAULT,
  },
  deleteButton: {
    borderColor: colors.status.error,
  },
  actionButtonText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
    color: colors.primary.DEFAULT,
  },
  deleteButtonText: {
    color: colors.status.error,
  },
  empty: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxl,
  },
  emptyText: {
    fontSize: typography.fontSize.base,
    color: colors.text.tertiary,
    marginTop: spacing.m,
    marginBottom: spacing.m,
  },
  emptyButton: {
    paddingHorizontal: spacing.m,
    paddingVertical: spacing.s,
    borderRadius: 8,
    backgroundColor: colors.primary.DEFAULT,
  },
  emptyButtonText: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.inverse,
  },
});
