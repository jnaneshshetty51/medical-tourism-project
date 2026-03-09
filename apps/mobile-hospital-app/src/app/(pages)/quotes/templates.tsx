/**
 * Hospital App - Quote Templates Management Screen
 */

import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { quoteTemplatesService, QuoteTemplate } from '@/services/api/quote-templates';
import { Ionicons } from '@expo/vector-icons';
import { useState, useMemo } from 'react';
import { colors, spacing, typography, shadows } from '@/theme';
import { PremiumCard } from '@/components/PremiumCard';

const CATEGORIES = [
  'CARDIOLOGY',
  'ORTHOPEDIC',
  'ONCOLOGY',
  'NEUROLOGY',
  'COSMETIC',
  'DENTAL',
  'FERTILITY',
  'GENERAL',
  'Consultation',
  'Surgery',
];

export default function QuoteTemplatesScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [refreshing, setRefreshing] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['quote-templates', categoryFilter, statusFilter],
    queryFn: () => {
      const params: any = {};
      if (categoryFilter !== 'all') {
        params.category = categoryFilter;
      }
      if (statusFilter === 'active') {
        params.isActive = true;
      } else if (statusFilter === 'inactive') {
        params.isActive = false;
      }
      return quoteTemplatesService.getAll(params);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => quoteTemplatesService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['quote-templates'] });
      Alert.alert('Success', 'Template deleted successfully');
    },
    onError: (error: any) => {
      Alert.alert('Error', error.message || 'Failed to delete template');
    },
  });

  const templates = data?.templates || [];

  const handleRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const handleDelete = (template: QuoteTemplate) => {
    Alert.alert(
      'Delete Template',
      `Are you sure you want to delete "${template.name}"? This action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deleteMutation.mutate(template.id),
        },
      ]
    );
  };

  const getCategoryColor = (category: string) => {
    const categoryColors: Record<string, string> = {
      CARDIOLOGY: colors.status.error,
      ORTHOPEDIC: colors.primary.DEFAULT,
      ONCOLOGY: colors.status.warning,
      NEUROLOGY: colors.primary[100],
      COSMETIC: colors.secondary.DEFAULT,
      DENTAL: colors.status.success,
      FERTILITY: colors.status.info,
      GENERAL: colors.gray[400],
    };
    return categoryColors[category] || colors.gray[400];
  };

  const renderTemplate = ({ item }: { item: QuoteTemplate }) => {
    const categoryColor = getCategoryColor(item.category);

    return (
      <PremiumCard style={styles.templateCard}>
        <TouchableOpacity
          onPress={() => router.push(`/(pages)/quotes/templates/${item.id}`)}
          activeOpacity={0.7}
        >
          <View style={styles.templateHeader}>
            <View style={styles.templateHeaderLeft}>
              <Text style={styles.templateName}>{item.name}</Text>
              <View style={styles.badges}>
                <View style={[styles.categoryBadge, { backgroundColor: categoryColor + '20' }]}>
                  <Text style={[styles.categoryBadgeText, { color: categoryColor }]}>
                    {item.category}
                  </Text>
                </View>
                {item.isDefault && (
                  <View style={styles.defaultBadge}>
                    <Ionicons name="star" size={12} color={colors.primary.DEFAULT} />
                    <Text style={styles.defaultBadgeText}>Default</Text>
                  </View>
                )}
                {!item.isActive && (
                  <View style={styles.inactiveBadge}>
                    <Text style={styles.inactiveBadgeText}>Inactive</Text>
                  </View>
                )}
              </View>
            </View>
            <TouchableOpacity
              onPress={(e) => {
                e.stopPropagation();
                handleDelete(item);
              }}
              style={styles.deleteButton}
            >
              <Ionicons name="trash-outline" size={20} color={colors.status.error} />
            </TouchableOpacity>
          </View>

          {item.description && (
            <Text style={styles.description} numberOfLines={2}>
              {item.description}
            </Text>
          )}

          <View style={styles.details}>
            <View style={styles.detailRow}>
              <Ionicons name="medical-outline" size={16} color={colors.text.secondary} />
              <Text style={styles.detailText}>{item.procedureName}</Text>
            </View>
            <View style={styles.detailRow}>
              <Ionicons name="cash-outline" size={16} color={colors.text.secondary} />
              <Text style={styles.detailText}>{item.currency}</Text>
            </View>
            {item.packages && item.packages.length > 0 && (
              <View style={styles.detailRow}>
                <Ionicons name="cube-outline" size={16} color={colors.text.secondary} />
                <Text style={styles.detailText}>{item.packages.length} packages</Text>
              </View>
            )}
          </View>

          <View style={styles.footer}>
            <Text style={styles.usageText}>
              Used {(item as any).usageCount || 0} {(item as any).usageCount === 1 ? 'time' : 'times'}
            </Text>
            <TouchableOpacity
              onPress={(e) => {
                e.stopPropagation();
                router.push(`/(pages)/quotes/templates/${item.id}`);
              }}
              style={styles.viewButton}
            >
              <Text style={styles.viewButtonText}>View / Edit</Text>
              <Ionicons name="chevron-forward" size={16} color={colors.primary.DEFAULT} />
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </PremiumCard>
    );
  };

  if (isLoading && !data) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary.DEFAULT} />
        <Text style={styles.loadingText}>Loading templates...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Ionicons name="alert-circle-outline" size={48} color={colors.status.error} />
        <Text style={styles.errorText}>Failed to load templates</Text>
        <TouchableOpacity onPress={() => refetch()} style={styles.retryButton}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
          </TouchableOpacity>
          <View style={styles.headerTitleContainer}>
            <Text style={styles.title}>Quote Templates</Text>
            <Text style={styles.subtitle}>Create reusable templates for faster quotes</Text>
          </View>
          <TouchableOpacity
            onPress={() => router.push('/(pages)/quotes/templates/new')}
            style={styles.addButton}
          >
            <Ionicons name="add" size={24} color={colors.primary.DEFAULT} />
          </TouchableOpacity>
        </View>

        {/* Filters */}
        <View style={styles.filters}>
          <View style={styles.filterRow}>
            <Text style={styles.filterLabel}>Category:</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
              <TouchableOpacity
                style={[styles.filterChip, categoryFilter === 'all' && styles.filterChipActive]}
                onPress={() => setCategoryFilter('all')}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    categoryFilter === 'all' && styles.filterChipTextActive,
                  ]}
                >
                  All
                </Text>
              </TouchableOpacity>
              {CATEGORIES.map((cat) => (
                <TouchableOpacity
                  key={cat}
                  style={[styles.filterChip, categoryFilter === cat && styles.filterChipActive]}
                  onPress={() => setCategoryFilter(cat)}
                >
                  <Text
                    style={[
                      styles.filterChipText,
                      categoryFilter === cat && styles.filterChipTextActive,
                    ]}
                  >
                    {cat}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          <View style={styles.filterRow}>
            <Text style={styles.filterLabel}>Status:</Text>
            <View style={styles.statusFilters}>
              {['all', 'active', 'inactive'].map((status) => (
                <TouchableOpacity
                  key={status}
                  style={[styles.filterChip, statusFilter === status && styles.filterChipActive]}
                  onPress={() => setStatusFilter(status)}
                >
                  <Text
                    style={[
                      styles.filterChipText,
                      statusFilter === status && styles.filterChipTextActive,
                    ]}
                  >
                    {status.charAt(0).toUpperCase() + status.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
      </View>

      {templates.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="document-text-outline" size={64} color={colors.text.tertiary} />
          <Text style={styles.emptyStateTitle}>No templates found</Text>
          <Text style={styles.emptyStateText}>
            Create your first template to speed up quote generation
          </Text>
          <TouchableOpacity
            onPress={() => router.push('/(pages)/quotes/templates/new')}
            style={styles.createFirstButton}
          >
            <Ionicons name="add-circle" size={20} color="#fff" />
            <Text style={styles.createFirstButtonText}>Create Template</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={templates}
          renderItem={renderTemplate}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.secondary,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.md,
  },
  loadingText: {
    fontSize: typography.fontSize.md,
    color: colors.text.secondary,
    marginTop: spacing.md,
  },
  errorText: {
    fontSize: typography.fontSize.md,
    color: colors.status.error,
    marginTop: spacing.md,
  },
  retryButton: {
    marginTop: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    backgroundColor: colors.primary.DEFAULT,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#fff',
    fontWeight: typography.fontWeight.bold,
  },
  header: {
    backgroundColor: colors.background.primary,
    padding: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  backButton: {
    padding: 8,
    marginLeft: -8,
  },
  headerTitleContainer: {
    flex: 1,
    marginLeft: spacing.sm,
  },
  title: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  subtitle: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginTop: 2,
  },
  addButton: {
    padding: 8,
  },
  filters: {
    gap: spacing.md,
  },
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  filterLabel: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.secondary,
    minWidth: 80,
  },
  filterScroll: {
    flex: 1,
  },
  statusFilters: {
    flexDirection: 'row',
    gap: spacing.xs,
    flex: 1,
  },
  filterChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 16,
    backgroundColor: colors.background.secondary,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  filterChipActive: {
    backgroundColor: colors.primary.DEFAULT,
    borderColor: colors.primary.DEFAULT,
  },
  filterChipText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  filterChipTextActive: {
    color: '#fff',
    fontWeight: typography.fontWeight.bold,
  },
  listContent: {
    padding: spacing.base,
    paddingBottom: spacing.xl * 2,
  },
  templateCard: {
    marginBottom: spacing.base,
    padding: spacing.lg,
  },
  templateHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  templateHeaderLeft: {
    flex: 1,
  },
  templateName: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  categoryBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: 4,
  },
  categoryBadgeText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.bold,
  },
  defaultBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: 4,
    backgroundColor: colors.primary.DEFAULT + '20',
  },
  defaultBadgeText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary.DEFAULT,
  },
  inactiveBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: 4,
    backgroundColor: colors.text.tertiary + '20',
  },
  inactiveBadgeText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.tertiary,
  },
  deleteButton: {
    padding: 4,
  },
  description: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginBottom: spacing.md,
    lineHeight: 20,
  },
  details: {
    gap: spacing.xs,
    marginBottom: spacing.md,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  detailText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  usageText: {
    fontSize: typography.fontSize.xs,
    color: colors.text.tertiary,
  },
  viewButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  viewButtonText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary.DEFAULT,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  emptyStateTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginTop: spacing.md,
  },
  emptyStateText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    textAlign: 'center',
    marginTop: spacing.sm,
    marginBottom: spacing.lg,
  },
  createFirstButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.primary.DEFAULT,
    borderRadius: 12,
  },
  createFirstButtonText: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.bold,
    color: '#fff',
  },
});
