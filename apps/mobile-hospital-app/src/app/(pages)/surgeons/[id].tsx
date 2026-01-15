/**
 * Hospital App - Surgeon Details Screen
 */

import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, ActivityIndicator, RefreshControl } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { surgeonsService } from '../../../services/api/surgeons';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { colors, spacing, typography, shadows } from '../../../theme';

export default function SurgeonDetailsScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [refreshing, setRefreshing] = useState(false);

  const { 
    data: surgeonData, 
    isLoading: isLoadingSurgeon, 
    error: surgeonError,
    refetch: refetchSurgeon
  } = useQuery({
    queryKey: ['hospital-surgeon', id],
    queryFn: () => surgeonsService.getById(id!),
    enabled: !!id,
    retry: 2,
  });

  const { 
    data: metricsData,
    isLoading: isLoadingMetrics,
    error: metricsError,
    refetch: refetchMetrics
  } = useQuery({
    queryKey: ['hospital-surgeon-metrics', id],
    queryFn: () => surgeonsService.getMetrics(id!),
    enabled: !!id,
    retry: 2,
  });

  const surgeon = surgeonData?.surgeon;
  const metrics = metricsData;
  const recentBookings = metrics?.recentBookings || [];
  const isLoading = isLoadingSurgeon || isLoadingMetrics;
  const hasError = surgeonError || metricsError;

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([refetchSurgeon(), refetchMetrics()]);
    setRefreshing(false);
  };

  if (isLoadingSurgeon && !surgeonData) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary.DEFAULT} />
        <Text style={styles.loading}>Loading surgeon details...</Text>
      </View>
    );
  }

  if (surgeonError || !surgeon) {
    return (
      <View style={styles.center}>
        <Ionicons name="alert-circle-outline" size={64} color={colors.status.error} />
        <Text style={styles.error}>Error loading surgeon</Text>
        <Text style={styles.errorSubtext}>
          {surgeonError instanceof Error ? surgeonError.message : 'Unable to load surgeon information'}
        </Text>
        <TouchableOpacity style={styles.retryButton} onPress={() => refetchSurgeon()}>
          <Ionicons name="refresh" size={20} color="#fff" />
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <ScrollView 
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
      contentContainerStyle={styles.scrollContent}
    >
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Ionicons name="medical" size={48} color={colors.primary.DEFAULT} />
        </View>
        <Text style={styles.name}>{surgeon.name}</Text>
        <Text style={styles.specialty}>{surgeon.specialization}</Text>
        <View style={[styles.statusBadge, { backgroundColor: surgeon.isActive ? colors.status.success : colors.gray[300] }]}>
          <Text style={styles.statusText}>{surgeon.isActive ? 'Active' : 'Inactive'}</Text>
        </View>
        
        <TouchableOpacity
          style={styles.editButton}
          onPress={() => router.push(`/(pages)/surgeons/${id}/edit`)}
        >
          <Ionicons name="create-outline" size={20} color={colors.primary.DEFAULT} />
          <Text style={styles.editButtonText}>Edit Profile</Text>
        </TouchableOpacity>
      </View>

      {/* Performance Metrics */}
      {isLoadingMetrics ? (
        <View style={styles.section}>
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="small" color={colors.primary.DEFAULT} />
            <Text style={styles.loadingText}>Loading metrics...</Text>
          </View>
        </View>
      ) : metricsError ? (
        <View style={styles.section}>
          <View style={styles.errorContainer}>
            <Ionicons name="alert-circle-outline" size={24} color={colors.status.error} />
            <Text style={styles.errorText}>Failed to load metrics</Text>
            <TouchableOpacity onPress={() => refetchMetrics()}>
              <Text style={styles.retryLinkText}>Tap to retry</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : metrics ? (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Performance Metrics</Text>
          </View>
          <View style={styles.metricsGrid}>
            <View style={styles.metricCard}>
              <Text style={styles.metricValue}>{metrics.totalBookings}</Text>
              <Text style={styles.metricLabel}>Total Bookings</Text>
            </View>
            <View style={styles.metricCard}>
              <Text style={styles.metricValue}>{metrics.activeBookings}</Text>
              <Text style={styles.metricLabel}>Active</Text>
            </View>
            <View style={styles.metricCard}>
              <Text style={styles.metricValue}>{metrics.completedBookings}</Text>
              <Text style={styles.metricLabel}>Completed</Text>
            </View>
            <View style={styles.metricCard}>
              <Text style={styles.metricValue}>{metrics.availableSlots}</Text>
              <Text style={styles.metricLabel}>Available Slots</Text>
            </View>
          </View>
          {metrics.satisfactionRating !== null && (
            <View style={styles.ratingContainer}>
              <Ionicons name="star" size={20} color={colors.primary.DEFAULT} />
              <Text style={styles.ratingText}>
                Satisfaction Rating: {metrics.satisfactionRating.toFixed(1)}/5.0
              </Text>
            </View>
          )}
        </View>
      ) : null}

      {/* Professional Information */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Professional Information</Text>
        {surgeon.experience && (
          <View style={styles.infoRow}>
            <Ionicons name="time" size={20} color={colors.text.secondary} />
            <Text style={styles.infoLabel}>Experience:</Text>
            <Text style={styles.infoValue}>{surgeon.experience} years</Text>
          </View>
        )}
        {surgeon.qualifications && (
          <View style={styles.infoRow}>
            <Ionicons name="school" size={20} color={colors.text.secondary} />
            <Text style={styles.infoLabel}>Qualifications:</Text>
            <Text style={styles.infoValue}>{surgeon.qualifications}</Text>
          </View>
        )}
        {(surgeon as any).licenseNumber && (
          <View style={styles.infoRow}>
            <Ionicons name="document-text" size={20} color={colors.text.secondary} />
            <Text style={styles.infoLabel}>License:</Text>
            <Text style={styles.infoValue}>{(surgeon as any).licenseNumber}</Text>
          </View>
        )}
      </View>

      {/* Contact Information */}
      {(surgeon.email || surgeon.phone) && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Contact Information</Text>
          {surgeon.email && (
            <View style={styles.infoRow}>
              <Ionicons name="mail" size={20} color={colors.text.secondary} />
              <Text style={styles.infoLabel}>Email:</Text>
              <Text style={styles.infoValue}>{surgeon.email}</Text>
            </View>
          )}
          {surgeon.phone && (
            <View style={styles.infoRow}>
              <Ionicons name="call" size={20} color={colors.text.secondary} />
              <Text style={styles.infoLabel}>Phone:</Text>
              <Text style={styles.infoValue}>{surgeon.phone}</Text>
            </View>
          )}
        </View>
      )}

      {/* Bio Display */}
      {surgeonData?.surgeon && (surgeonData.surgeon as any).bio && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About</Text>
          <View style={styles.bioContainer}>
            <Text style={styles.bioText}>{(surgeonData.surgeon as any).bio}</Text>
          </View>
        </View>
      )}

      {/* Availability Management */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Availability</Text>
          <TouchableOpacity
            onPress={() => router.push(`/(pages)/availability?surgeonId=${id}`)}
          >
            <Text style={styles.linkText}>Manage</Text>
          </TouchableOpacity>
        </View>
        {surgeon.workingDays && surgeon.workingDays.length > 0 && (
          <View style={styles.workingDaysContainer}>
            <Text style={styles.infoLabel}>Working Days:</Text>
            <View style={styles.tags}>
              {surgeon.workingDays.map((day: string, index: number) => (
                <View key={index} style={styles.tag}>
                  <Text style={styles.tagText}>{day.substring(0, 3).toUpperCase()}</Text>
                </View>
              ))}
            </View>
          </View>
        )}
        {metrics && metrics.availableSlots !== undefined && (
          <View style={styles.infoRow}>
            <Ionicons name="calendar-outline" size={20} color={colors.text.secondary} />
            <Text style={styles.infoLabel}>Available Slots:</Text>
            <Text style={styles.infoValue}>
              {metrics.availableSlots > 0 ? metrics.availableSlots : 'No available slots'}
            </Text>
          </View>
        )}
        {!metrics && !isLoadingMetrics && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>Availability information not available</Text>
          </View>
        )}
      </View>

      {/* Languages */}
      {surgeon.languages && surgeon.languages.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Languages</Text>
          <View style={styles.tags}>
            {surgeon.languages.map((lang: string, index: number) => (
              <View key={index} style={styles.tag}>
                <Text style={styles.tagText}>{lang}</Text>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* Recent Bookings / Case Assignments */}
      {isLoadingMetrics ? (
        <View style={styles.section}>
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="small" color={colors.primary.DEFAULT} />
            <Text style={styles.loadingText}>Loading bookings...</Text>
          </View>
        </View>
      ) : recentBookings.length > 0 ? (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Bookings</Text>
          </View>
          {recentBookings.slice(0, 5).map((booking: any) => (
            <View key={booking.id} style={styles.bookingCard}>
              <View style={styles.bookingHeader}>
                <Text style={styles.bookingDate}>{formatDate(booking.createdAt)}</Text>
                <View style={styles.bookingBadge}>
                  <Ionicons name="document-text" size={16} color={colors.primary.DEFAULT} />
                </View>
              </View>
              <View style={styles.bookingInfo}>
                <Text style={styles.bookingReference}>{booking.bookingReference}</Text>
                <Text style={styles.treatmentType}>{booking.treatmentType}</Text>
              </View>
            </View>
          ))}
        </View>
      ) : metrics && !isLoadingMetrics ? (
        <View style={styles.section}>
          <View style={styles.emptyState}>
            <Ionicons name="calendar-outline" size={48} color={colors.gray[300]} />
            <Text style={styles.emptyStateText}>No recent bookings</Text>
          </View>
        </View>
      ) : null}

      {/* Quick Action Buttons */}
      <View style={styles.actionsSection}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => {
            Alert.alert(
              'Assign Case',
              'This will open the case assignment screen. Select a case to assign to this surgeon.',
              [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Continue', onPress: () => router.push(`/(tabs)/cases?assignSurgeon=${id}`) },
              ]
            );
          }}
        >
          <Ionicons name="add-circle-outline" size={24} color="#fff" />
          <Text style={styles.actionButtonText}>Assign Case</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.actionButton, styles.secondaryButton]}
          onPress={() => router.push(`/(pages)/availability?surgeonId=${id}`)}
        >
          <Ionicons name="calendar-outline" size={24} color={colors.primary.DEFAULT} />
          <Text style={[styles.actionButtonText, styles.secondaryButtonText]}>Manage Availability</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.secondary,
  },
  scrollContent: {
    paddingBottom: spacing.xl,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  header: {
    backgroundColor: colors.background.primary,
    padding: spacing.xl,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
    ...shadows.sm,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: colors.primary.subtle,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.base,
  },
  name: {
    fontSize: typography.fontSize['2xl'],
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
    textAlign: 'center',
  },
  specialty: {
    fontSize: typography.fontSize.lg,
    color: colors.primary.DEFAULT,
    fontWeight: typography.fontWeight.semibold,
    marginBottom: spacing.base,
  },
  statusBadge: {
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.xs,
    borderRadius: 16,
    marginBottom: spacing.base,
  },
  statusText: {
    color: '#fff',
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    backgroundColor: colors.primary.subtle,
    borderRadius: 12,
    marginTop: spacing.sm,
  },
  editButtonText: {
    color: colors.primary.DEFAULT,
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
  },
  section: {
    backgroundColor: colors.background.primary,
    marginTop: spacing.md,
    padding: spacing.xl,
    borderRadius: 16,
    marginHorizontal: spacing.base,
    ...shadows.sm,
    minHeight: 60, // Ensure minimum height for better layout
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.base,
  },
  sectionTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
  },
  subSectionTitle: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    marginTop: spacing.base,
    marginBottom: spacing.sm,
  },
  linkText: {
    color: colors.primary.DEFAULT,
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.base,
    justifyContent: 'space-between',
  },
  metricCard: {
    flex: 1,
    minWidth: '47%',
    maxWidth: '47%',
    backgroundColor: colors.background.secondary,
    padding: spacing.base,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  metricValue: {
    fontSize: typography.fontSize['2xl'],
    fontWeight: typography.fontWeight.bold,
    color: colors.primary.DEFAULT,
    marginBottom: spacing.xs,
  },
  metricLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.base,
    padding: spacing.base,
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
  },
  ratingText: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.base,
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  infoLabel: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
    fontWeight: typography.fontWeight.medium,
    minWidth: 120,
    flexShrink: 0,
  },
  infoValue: {
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
    flex: 1,
    flexShrink: 1,
  },
  bioContainer: {
    marginTop: spacing.base,
    padding: spacing.base,
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
  },
  bioText: {
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
    lineHeight: 20,
  },
  workingDaysContainer: {
    marginTop: spacing.base,
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  tag: {
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.xs,
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
  },
  tagText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  upcomingAvailability: {
    marginTop: spacing.base,
  },
  availabilitySlot: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.base,
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    marginBottom: spacing.sm,
  },
  slotDate: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.primary,
  },
  slotTime: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  bookingCard: {
    padding: spacing.base,
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    marginBottom: spacing.sm,
  },
  bookingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  bookingDate: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
  },
  statusBadgeSmall: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusTextSmall: {
    color: '#fff',
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.semibold,
  },
  bookingInfo: {
    marginTop: spacing.xs,
  },
  bookingReference: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  treatmentType: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  bookingBadge: {
    padding: spacing.xs,
    backgroundColor: colors.primary.subtle,
    borderRadius: 8,
  },
  actionsSection: {
    padding: spacing.base,
    marginTop: spacing.md,
    marginBottom: spacing.xl,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.primary.DEFAULT,
    padding: spacing.md,
    borderRadius: 12,
    ...shadows.md,
  },
  actionButtonText: {
    color: '#fff',
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
  },
  secondaryButton: {
    backgroundColor: colors.background.primary,
    borderWidth: 1,
    borderColor: colors.primary.DEFAULT,
    marginTop: spacing.base,
  },
  secondaryButtonText: {
    color: colors.primary.DEFAULT,
  },
  loading: {
    fontSize: typography.fontSize.md,
    color: colors.text.secondary,
    marginTop: spacing.base,
  },
  loadingText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginTop: spacing.sm,
  },
  loadingContainer: {
    alignItems: 'center',
    padding: spacing.xl,
  },
  error: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.semibold,
    color: colors.status.error,
    marginTop: spacing.base,
    textAlign: 'center',
  },
  errorSubtext: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginTop: spacing.sm,
    textAlign: 'center',
    paddingHorizontal: spacing.base,
  },
  errorContainer: {
    alignItems: 'center',
    padding: spacing.xl,
  },
  errorText: {
    fontSize: typography.fontSize.base,
    color: colors.status.error,
    marginTop: spacing.sm,
  },
  retryLinkText: {
    fontSize: typography.fontSize.sm,
    color: colors.primary.DEFAULT,
    marginTop: spacing.xs,
    textDecorationLine: 'underline',
  },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.base,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    backgroundColor: colors.primary.DEFAULT,
    borderRadius: 12,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
  },
  backButton: {
    marginTop: spacing.base,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    backgroundColor: colors.background.primary,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  backButtonText: {
    color: colors.text.primary,
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
  },
  emptyState: {
    padding: spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 120,
  },
  emptyStateText: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
    fontStyle: 'italic',
    marginTop: spacing.sm,
    textAlign: 'center',
  },
});
