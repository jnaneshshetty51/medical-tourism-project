/**
 * Hospital App - Quality Testimonials Screen
 */

import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl, ActivityIndicator } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { qualityService } from '../../../services/api/quality';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { colors, spacing, typography, shadows } from '@/theme';

export default function TestimonialsScreen() {
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['hospital-testimonials', statusFilter],
    queryFn: () => qualityService.getTestimonials({ status: statusFilter !== 'all' ? statusFilter : undefined }),
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const renderTestimonial = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={styles.testimonialCard}
      onPress={() => router.push(`/(tabs)/quality/testimonials/${item.id}`)}
    >
      <View style={styles.testimonialHeader}>
        <View style={styles.testimonialInfo}>
          <Text style={styles.patientName}>{item.patientName}</Text>
          <View style={styles.rating}>
            {[1, 2, 3, 4, 5].map((star) => (
              <Ionicons
                key={star}
                name={star <= item.rating ? 'star' : 'star-outline'}
                size={16}
                color={star <= item.rating ? colors.secondary.DEFAULT : colors.gray[300]}
              />
            ))}
          </View>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: item.status === 'PUBLISHED' ? colors.status.success : colors.status.warning }]}>
          <Text style={styles.statusText}>{item.status}</Text>
        </View>
      </View>
      {item.content && (
        <Text style={styles.comment} numberOfLines={3}>{item.content}</Text>
      )}
      <View style={styles.testimonialFooter}>
        <Text style={styles.date}>
          {new Date(item.createdAt).toLocaleDateString()}
        </Text>
        {item.isFeatured && (
          <View style={styles.featuredBadge}>
            <Ionicons name="star" size={12} color={colors.secondary.DEFAULT} />
            <Text style={styles.featuredText}>Featured</Text>
          </View>
        )}
        <Ionicons name="chevron-forward" size={20} color={colors.text.tertiary} />
      </View>
    </TouchableOpacity>
  );

  const statusFilters = [
    { label: 'All', value: 'all' },
    { label: 'Published', value: 'PUBLISHED' },
    { label: 'Pending', value: 'PENDING' },
  ];

  if (isLoading && !data) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary.DEFAULT} />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>Error loading testimonials</Text>
        <TouchableOpacity onPress={() => refetch()} style={styles.retryButton}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {data?.summary && (
        <View style={styles.summary}>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Average Rating</Text>
            <View style={styles.rating}>
              {[1, 2, 3, 4, 5].map((star) => (
                <Ionicons
                  key={star}
                  name={star <= Math.round(data.summary.averageRating) ? 'star' : 'star-outline'}
                  size={20}
                  color={star <= Math.round(data.summary.averageRating) ? colors.secondary.DEFAULT : colors.gray[300]}
                />
              ))}
            </View>
            <Text style={styles.summaryValue}>{data.summary.averageRating.toFixed(1)}</Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Published</Text>
            <Text style={styles.summaryValue}>{data.summary.published}</Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Pending</Text>
            <Text style={styles.summaryValue}>{data.summary.pending}</Text>
          </View>
        </View>
      )}

      <View style={styles.headerActions}>
        <TouchableOpacity
          style={styles.analyticsButton}
          onPress={() => router.push('/(tabs)/quality/testimonials/analytics')}
        >
          <Ionicons name="analytics-outline" size={20} color={colors.primary.DEFAULT} />
          <Text style={styles.analyticsButtonText}>View Analytics</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.filters}>
        {statusFilters.map((filter) => (
          <TouchableOpacity
            key={filter.value}
            style={[styles.filterButton, statusFilter === filter.value && styles.filterButtonActive]}
            onPress={() => setStatusFilter(filter.value)}
          >
            <Text
              style={[styles.filterText, statusFilter === filter.value && styles.filterTextActive]}
            >
              {filter.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={data?.testimonials || []}
        renderItem={renderTestimonial}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="chatbubbles-outline" size={64} color={colors.gray[300]} />
            <Text style={styles.emptyText}>No testimonials found</Text>
          </View>
        }
      />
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
  },
  summary: {
    flexDirection: 'row',
    padding: spacing.base,
    gap: spacing.sm,
    backgroundColor: colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  headerActions: {
    padding: spacing.base,
    backgroundColor: colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  analyticsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    backgroundColor: colors.primary.subtle,
    borderRadius: 12,
  },
  analyticsButtonText: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.primary.DEFAULT,
  },
  summaryCard: {
    flex: 1,
    alignItems: 'center',
    padding: spacing.base,
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
  },
  summaryLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  summaryValue: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginTop: spacing.xs,
  },
  rating: {
    flexDirection: 'row',
    gap: 2,
    marginTop: spacing.xs,
  },
  filters: {
    flexDirection: 'row',
    padding: spacing.base,
    gap: spacing.sm,
    backgroundColor: colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  filterButton: {
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    borderRadius: 20,
    backgroundColor: colors.background.secondary,
  },
  filterButtonActive: {
    backgroundColor: colors.primary.DEFAULT,
  },
  filterText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    fontWeight: typography.fontWeight.medium,
  },
  filterTextActive: {
    color: '#fff',
  },
  list: {
    padding: spacing.base,
  },
  testimonialCard: {
    backgroundColor: colors.background.primary,
    padding: spacing.base,
    borderRadius: 16,
    marginBottom: spacing.base,
    borderWidth: 1,
    borderColor: colors.border.light,
    ...shadows.md,
  },
  testimonialHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  testimonialInfo: {
    flex: 1,
  },
  patientName: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  statusBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  statusText: {
    fontSize: typography.fontSize.xs,
    color: '#fff',
    fontWeight: typography.fontWeight.semibold,
  },
  comment: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
    lineHeight: typography.lineHeight.relaxed * typography.fontSize.base,
    marginBottom: spacing.sm,
  },
  testimonialFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  date: {
    fontSize: typography.fontSize.sm,
    color: colors.text.tertiary,
  },
  featuredBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    backgroundColor: colors.secondary.light + '20',
    borderRadius: 8,
  },
  featuredText: {
    fontSize: typography.fontSize.xs,
    color: colors.secondary.dark,
    fontWeight: typography.fontWeight.medium,
  },
  empty: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing['3xl'],
  },
  emptyText: {
    fontSize: typography.fontSize.md,
    color: colors.text.tertiary,
    marginTop: spacing.base,
  },
  loading: {
    fontSize: typography.fontSize.md,
    color: colors.text.secondary,
  },
  error: {
    fontSize: typography.fontSize.md,
    color: colors.status.error,
    marginBottom: spacing.base,
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: colors.primary.DEFAULT,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: 8,
  },
  retryText: {
    color: '#fff',
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
  },
});
