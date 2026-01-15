/**
 * Admin App - Feature Toggles Screen
 * Enable/disable features across the platform
 */

import { useState } from 'react';
import { View, Text, StyleSheet, FlatList, Switch, RefreshControl, TouchableOpacity } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { systemService, FeatureToggle } from '../../../services/api/system';
import { colors, spacing, typography, shadows } from '../../../theme';
import { useAuthStore } from '../../../store/authStore';
import { AdminRole } from '../../../config/roles';

const CATEGORY_ICONS: Record<string, string> = {
  core: 'cube',
  payment: 'card',
  communication: 'chatbubbles',
  analytics: 'stats-chart',
  compliance: 'shield-checkmark',
};

const CATEGORY_COLORS: Record<string, string> = {
  core: colors.primary.DEFAULT,
  payment: colors.status.success,
  communication: colors.status.info,
  analytics: colors.secondary.DEFAULT,
  compliance: colors.status.warning,
};

export default function FeatureTogglesScreen() {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const { data: features, isLoading } = useQuery({
    queryKey: ['feature-toggles'],
    queryFn: () => systemService.getFeatureToggles(),
  });

  const updateMutation = useMutation({
    mutationFn: ({ featureId, enabled }: { featureId: string; enabled: boolean }) =>
      systemService.updateFeatureToggle(featureId, enabled),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feature-toggles'] });
    },
    onError: (error: any) => {
      console.error('Failed to update feature toggle:', error);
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

  const filteredFeatures = features?.filter(
    (feature) =>
      feature.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      feature.description.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  const groupedFeatures = filteredFeatures.reduce((acc, feature) => {
    if (!acc[feature.category]) {
      acc[feature.category] = [];
    }
    acc[feature.category].push(feature);
    return acc;
  }, {} as Record<string, FeatureToggle[]>);

  const onRefresh = async () => {
    setRefreshing(true);
    await queryClient.invalidateQueries({ queryKey: ['feature-toggles'] });
    setRefreshing(false);
  };

  const handleToggle = (featureId: string, enabled: boolean) => {
    updateMutation.mutate({ featureId, enabled });
  };

  const renderFeature = ({ item }: { item: FeatureToggle }) => (
    <View style={styles.featureCard}>
      <View style={styles.featureHeader}>
        <View style={styles.featureInfo}>
          <Text style={styles.featureName}>{item.name}</Text>
          <Text style={styles.featureDescription}>{item.description}</Text>
        </View>
        <Switch
          value={item.enabled}
          onValueChange={(enabled) => handleToggle(item.id, enabled)}
          trackColor={{ false: colors.border.light, true: colors.primary.DEFAULT }}
          disabled={updateMutation.isPending}
        />
      </View>
      <View style={styles.featureMeta}>
        <View style={[styles.badge, { backgroundColor: CATEGORY_COLORS[item.category] + '20' }]}>
          <Ionicons
            name={CATEGORY_ICONS[item.category] as any}
            size={12}
            color={CATEGORY_COLORS[item.category]}
          />
          <Text style={[styles.badgeText, { color: CATEGORY_COLORS[item.category] }]}>
            {item.category}
          </Text>
        </View>
        <Text style={styles.metaText}>
          Updated {new Date(item.updatedAt).toLocaleDateString()}
        </Text>
      </View>
    </View>
  );

  const renderCategory = (category: string, categoryFeatures: FeatureToggle[]) => (
    <View key={category} style={styles.categorySection}>
      <View style={styles.categoryHeader}>
        <Ionicons
          name={CATEGORY_ICONS[category] as any}
          size={20}
          color={CATEGORY_COLORS[category]}
        />
        <Text style={styles.categoryTitle}>{category.toUpperCase()}</Text>
        <View style={styles.categoryBadge}>
          <Text style={styles.categoryBadgeText}>
            {categoryFeatures.filter((f) => f.enabled).length}/{categoryFeatures.length}
          </Text>
        </View>
      </View>
      {categoryFeatures.map((feature) => (
        <View key={feature.id}>{renderFeature({ item: feature })}</View>
      ))}
    </View>
  );

  if (isLoading) {
    return (
      <View style={styles.center}>
        <Text style={styles.loadingText}>Loading feature toggles...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={Object.entries(groupedFeatures)}
        renderItem={({ item: [category, features] }) => renderCategory(category, features)}
        keyExtractor={([category]) => category}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="toggle-outline" size={64} color={colors.text.tertiary} />
            <Text style={styles.emptyText}>No features found</Text>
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
  categorySection: {
    marginBottom: spacing.l,
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s,
    marginBottom: spacing.m,
    paddingBottom: spacing.s,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  categoryTitle: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.secondary,
    letterSpacing: 1,
  },
  categoryBadge: {
    backgroundColor: colors.background.secondary,
    paddingHorizontal: spacing.s,
    paddingVertical: 2,
    borderRadius: 12,
    marginLeft: 'auto',
  },
  categoryBadgeText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.primary,
  },
  featureCard: {
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    padding: spacing.m,
    marginBottom: spacing.s,
    borderWidth: 1,
    borderColor: colors.border.light,
    ...shadows.sm,
  },
  featureHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: spacing.s,
  },
  featureInfo: {
    flex: 1,
    marginRight: spacing.m,
  },
  featureName: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  featureDescription: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    lineHeight: typography.lineHeight.relaxed,
  },
  featureMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.s,
    paddingTop: spacing.s,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.s,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  badgeText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.medium,
    textTransform: 'capitalize',
  },
  metaText: {
    fontSize: typography.fontSize.xs,
    color: colors.text.tertiary,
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
  },
});
