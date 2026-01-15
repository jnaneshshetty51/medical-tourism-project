/**
 * Hospital App - Testimonial Analytics Screen
 */

import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { qualityService } from '../../../../services/api/quality';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { TouchableOpacity } from 'react-native';
import { colors, spacing, typography, shadows } from '../../../../theme';

export default function TestimonialAnalyticsScreen() {
  const router = useRouter();

  const { data, isLoading, error } = useQuery({
    queryKey: ['hospital-testimonial-analytics'],
    queryFn: () => qualityService.getTestimonialAnalytics(),
  });

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary.DEFAULT} />
        <Text style={styles.loading}>Loading analytics...</Text>
      </View>
    );
  }

  if (error || !data) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>Error loading analytics</Text>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Testimonial Analytics</Text>
        <View style={{ width: 24 }} />
      </View>

      {/* Overview Metrics */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Overview</Text>
        <View style={styles.metricsGrid}>
          <View style={styles.metricCard}>
            <Text style={styles.metricValue}>{data.totalTestimonials}</Text>
            <Text style={styles.metricLabel}>Total Testimonials</Text>
          </View>
          <View style={styles.metricCard}>
            <View style={styles.rating}>
              {[1, 2, 3, 4, 5].map((star) => (
                <Ionicons
                  key={star}
                  name={star <= Math.round(data.averageRating) ? 'star' : 'star-outline'}
                  size={16}
                  color={star <= Math.round(data.averageRating) ? colors.secondary.DEFAULT : colors.gray[300]}
                />
              ))}
            </View>
            <Text style={styles.metricValue}>{data.averageRating.toFixed(1)}</Text>
            <Text style={styles.metricLabel}>Average Rating</Text>
          </View>
        </View>
      </View>

      {/* Rating Distribution */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Rating Distribution</Text>
        {data.ratingDistribution.map((item) => (
          <View key={item.rating} style={styles.distributionRow}>
            <View style={styles.ratingStars}>
              {[1, 2, 3, 4, 5].map((star) => (
                <Ionicons
                  key={star}
                  name={star <= item.rating ? 'star' : 'star-outline'}
                  size={14}
                  color={star <= item.rating ? colors.secondary.DEFAULT : colors.gray[300]}
                />
              ))}
            </View>
            <View style={styles.barContainer}>
              <View
                style={[
                  styles.bar,
                  {
                    width: `${(item.count / data.totalTestimonials) * 100}%`,
                    backgroundColor: colors.primary.DEFAULT,
                  },
                ]}
              />
            </View>
            <Text style={styles.countText}>{item.count}</Text>
          </View>
        ))}
      </View>

      {/* Status Breakdown */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Status Breakdown</Text>
        {data.statusBreakdown.map((item) => (
          <View key={item.status} style={styles.statusRow}>
            <View
              style={[
                styles.statusBadge,
                {
                  backgroundColor:
                    item.status === 'PUBLISHED' ? colors.status.success :
                    item.status === 'REJECTED' ? colors.status.error :
                    item.status === 'APPROVED' ? colors.primary.DEFAULT :
                    colors.status.warning,
                },
              ]}
            >
              <Text style={styles.statusText}>{item.status}</Text>
            </View>
            <Text style={styles.statusCount}>{item.count}</Text>
          </View>
        ))}
      </View>

      {/* Treatment Type Breakdown */}
      {data.treatmentTypeBreakdown.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>By Treatment Type</Text>
          {data.treatmentTypeBreakdown.slice(0, 10).map((item) => (
            <View key={item.treatmentType} style={styles.treatmentRow}>
              <View style={styles.treatmentInfo}>
                <Text style={styles.treatmentType}>{item.treatmentType}</Text>
                <View style={styles.rating}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Ionicons
                      key={star}
                      name={star <= Math.round(item.averageRating) ? 'star' : 'star-outline'}
                      size={12}
                      color={star <= Math.round(item.averageRating) ? colors.secondary.DEFAULT : colors.gray[300]}
                    />
                  ))}
                </View>
              </View>
              <View style={styles.treatmentStats}>
                <Text style={styles.treatmentCount}>{item.count} reviews</Text>
                <Text style={styles.treatmentRating}>{item.averageRating.toFixed(1)}</Text>
              </View>
            </View>
          ))}
        </View>
      )}

      {/* Engagement Metrics */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Engagement</Text>
        <View style={styles.engagementGrid}>
          <View style={styles.engagementCard}>
            <Ionicons name="eye" size={32} color={colors.primary.DEFAULT} />
            <Text style={styles.engagementValue}>{data.engagementMetrics.totalViews}</Text>
            <Text style={styles.engagementLabel}>Total Views</Text>
          </View>
          <View style={styles.engagementCard}>
            <Ionicons name="thumbs-up" size={32} color={colors.primary.DEFAULT} />
            <Text style={styles.engagementValue}>{data.engagementMetrics.totalHelpful}</Text>
            <Text style={styles.engagementLabel}>Helpful Votes</Text>
          </View>
          <View style={styles.engagementCard}>
            <Ionicons name="star" size={32} color={colors.secondary.DEFAULT} />
            <Text style={styles.engagementValue}>{data.engagementMetrics.featuredCount}</Text>
            <Text style={styles.engagementLabel}>Featured</Text>
          </View>
        </View>
      </View>

      {/* Monthly Trend */}
      {data.monthlyTrend.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Monthly Trend (Last 12 Months)</Text>
          {data.monthlyTrend.slice(-6).map((item) => (
            <View key={item.month} style={styles.trendRow}>
              <Text style={styles.trendMonth}>{item.month}</Text>
              <View style={styles.trendInfo}>
                <Text style={styles.trendCount}>{item.count} reviews</Text>
                <View style={styles.rating}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Ionicons
                      key={star}
                      name={star <= Math.round(item.averageRating) ? 'star' : 'star-outline'}
                      size={12}
                      color={star <= Math.round(item.averageRating) ? colors.secondary.DEFAULT : colors.gray[300]}
                    />
                  ))}
                </View>
                <Text style={styles.trendRating}>{item.averageRating.toFixed(1)}</Text>
              </View>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.base,
    backgroundColor: colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  headerTitle: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  section: {
    backgroundColor: colors.background.primary,
    marginTop: spacing.md,
    padding: spacing.xl,
    marginHorizontal: spacing.base,
    borderRadius: 16,
    ...shadows.sm,
  },
  sectionTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    marginBottom: spacing.base,
  },
  metricsGrid: {
    flexDirection: 'row',
    gap: spacing.base,
  },
  metricCard: {
    flex: 1,
    alignItems: 'center',
    padding: spacing.base,
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
  },
  metricValue: {
    fontSize: typography.fontSize['2xl'],
    fontWeight: typography.fontWeight.bold,
    color: colors.primary.DEFAULT,
    marginTop: spacing.xs,
  },
  metricLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginTop: spacing.xs,
  },
  rating: {
    flexDirection: 'row',
    gap: 2,
  },
  distributionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
    gap: spacing.sm,
  },
  ratingStars: {
    flexDirection: 'row',
    width: 80,
  },
  barContainer: {
    flex: 1,
    height: 20,
    backgroundColor: colors.background.secondary,
    borderRadius: 10,
    overflow: 'hidden',
  },
  bar: {
    height: '100%',
    borderRadius: 10,
  },
  countText: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    minWidth: 40,
    textAlign: 'right',
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
    padding: spacing.sm,
    backgroundColor: colors.background.secondary,
    borderRadius: 8,
  },
  statusBadge: {
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.xs,
    borderRadius: 12,
  },
  statusText: {
    color: '#fff',
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
  },
  statusCount: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  treatmentRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.base,
    padding: spacing.base,
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
  },
  treatmentInfo: {
    flex: 1,
  },
  treatmentType: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  treatmentStats: {
    alignItems: 'flex-end',
  },
  treatmentCount: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  treatmentRating: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary.DEFAULT,
  },
  engagementGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.base,
  },
  engagementCard: {
    flex: 1,
    minWidth: '30%',
    alignItems: 'center',
    padding: spacing.base,
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
  },
  engagementValue: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginTop: spacing.xs,
  },
  engagementLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginTop: spacing.xs,
  },
  trendRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
    padding: spacing.base,
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
  },
  trendMonth: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
  },
  trendInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  trendCount: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  trendRating: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary.DEFAULT,
  },
  loading: {
    fontSize: typography.fontSize.md,
    color: colors.text.secondary,
    marginTop: spacing.base,
  },
  error: {
    fontSize: typography.fontSize.md,
    color: colors.status.error,
  },
  backButton: {
    marginTop: spacing.base,
    padding: spacing.base,
    backgroundColor: colors.primary.DEFAULT,
    borderRadius: 12,
  },
  backButtonText: {
    color: '#fff',
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
  },
});
