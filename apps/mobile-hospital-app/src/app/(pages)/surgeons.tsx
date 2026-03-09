/**
 * Hospital App - Surgeons Screen
 */

import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl, TextInput, Modal, ScrollView, ActivityIndicator } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { surgeonsService } from '../../services/api/surgeons';
import { Ionicons } from '@expo/vector-icons';
import { useState, useMemo } from 'react';
import { colors, spacing, typography, shadows } from '../../theme';

export default function SurgeonsScreen() {
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);
  const [specializationFilter, setSpecializationFilter] = useState<string>('all');
  const [availabilityFilter, setAvailabilityFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showMetricsModal, setShowMetricsModal] = useState(false);
  const [selectedSurgeon, setSelectedSurgeon] = useState<any>(null);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['hospital-surgeons', specializationFilter, availabilityFilter],
    queryFn: () => surgeonsService.getAll({
      specialization: specializationFilter !== 'all' ? specializationFilter : undefined,
      isActive: availabilityFilter === 'active' ? true : availabilityFilter === 'inactive' ? false : undefined,
    }),
  });

  // Get surgeon metrics
  const { data: surgeonMetrics } = useQuery({
    queryKey: ['surgeon-metrics', selectedSurgeon?.id],
    queryFn: () => selectedSurgeon ? surgeonsService.getMetrics(selectedSurgeon.id) : null,
    enabled: !!selectedSurgeon && showMetricsModal,
  });

  // Get unique specializations for filter
  const specializations = useMemo(() => {
    if (!data?.surgeons) return [];
    const specs = new Set(data.surgeons.map((s: any) => s.specialization).filter(Boolean));
    return Array.from(specs).sort();
  }, [data?.surgeons]);

  // Filter surgeons by search query
  const filteredSurgeons = useMemo(() => {
    if (!data?.surgeons) return [];
    let surgeons = [...data.surgeons];
    
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      surgeons = surgeons.filter(surgeon => 
        surgeon.name?.toLowerCase().includes(query) ||
        surgeon.specialization?.toLowerCase().includes(query) ||
        surgeon.qualifications?.toLowerCase().includes(query) ||
        surgeon.languages?.some((lang: string) => lang.toLowerCase().includes(query))
      );
    }
    
    return surgeons;
  }, [data?.surgeons, searchQuery]);

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const handleViewMetrics = (surgeon: any) => {
    setSelectedSurgeon(surgeon);
    setShowMetricsModal(true);
  };

  const handleEditSurgeon = (surgeonId: string) => {
    router.push(`/(pages)/surgeons/${surgeonId}/edit`);
  };

  const renderSurgeon = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={styles.surgeonCard}
      onPress={() => router.push(`/(pages)/surgeons/${item.id}`)}
    >
      <View style={styles.surgeonHeader}>
        <View style={styles.surgeonInfo}>
          <View style={styles.avatar}>
            <Ionicons name="medical" size={24} color={colors.primary.DEFAULT} />
          </View>
          <View style={styles.surgeonDetails}>
            <Text style={styles.surgeonName}>{item.name}</Text>
            <Text style={styles.surgeonSpecialty}>{item.specialization}</Text>
            {item.experience && (
              <Text style={styles.surgeonExp}>{item.experience} years experience</Text>
            )}
          </View>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: item.isActive ? colors.status.success : colors.gray[300] }]}>
          <Text style={styles.statusText}>{item.isActive ? 'Active' : 'Inactive'}</Text>
        </View>
      </View>
      {item.qualifications && (
        <Text style={styles.qualifications}>{item.qualifications}</Text>
      )}

      {/* Performance Metrics Quick View */}
      {(item._count?.bookings !== undefined) && (
        <View style={styles.metricsRow}>
          {item._count.bookings !== undefined && (
            <View style={styles.metricItem}>
              <Ionicons name="briefcase" size={14} color={colors.text.secondary} />
              <Text style={styles.metricText}>{item._count.bookings} bookings</Text>
            </View>
          )}
          {item._count.availabilities !== undefined && (
            <View style={styles.metricItem}>
              <Ionicons name="calendar" size={14} color={colors.status.success} />
              <Text style={styles.metricText}>{item._count.availabilities} slots</Text>
            </View>
          )}
        </View>
      )}

      {item.languages && item.languages.length > 0 && (
        <View style={styles.languages}>
          {item.languages.slice(0, 3).map((lang: string, index: number) => (
            <View key={index} style={styles.languageTag}>
              <Text style={styles.languageText}>{lang}</Text>
            </View>
          ))}
        </View>
      )}

      {/* Quick Actions */}
      <View style={styles.quickActions}>
        <TouchableOpacity
          style={styles.quickActionButton}
          onPress={() => handleViewMetrics(item)}
        >
          <Ionicons name="stats-chart" size={16} color={colors.primary.DEFAULT} />
          <Text style={styles.quickActionText}>Metrics</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.quickActionButton}
          onPress={() => handleEditSurgeon(item.id)}
        >
          <Ionicons name="create-outline" size={16} color={colors.primary.DEFAULT} />
          <Text style={styles.quickActionText}>Edit</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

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
        <Text style={styles.error}>Error loading surgeons</Text>
        <TouchableOpacity onPress={() => refetch()} style={styles.retryButton}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={20} color={colors.text.secondary} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search surgeons by name, specialty, or language..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholderTextColor={colors.text.tertiary}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={20} color={colors.text.secondary} />
            </TouchableOpacity>
          )}
        </View>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => router.push('/(pages)/surgeons/add')}
        >
          <Ionicons name="add" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Filters */}
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        style={styles.filtersContainer}
        contentContainerStyle={styles.filters}
      >
        <TouchableOpacity
          style={[styles.filterButton, specializationFilter === 'all' && styles.filterButtonActive]}
          onPress={() => setSpecializationFilter('all')}
        >
          <Text style={[styles.filterText, specializationFilter === 'all' && styles.filterTextActive]}>
            All Specialties
          </Text>
        </TouchableOpacity>
        {specializations.map((spec) => (
          <TouchableOpacity
            key={spec}
            style={[styles.filterButton, specializationFilter === spec && styles.filterButtonActive]}
            onPress={() => setSpecializationFilter(specializationFilter === spec ? 'all' : spec)}
          >
            <Text style={[styles.filterText, specializationFilter === spec && styles.filterTextActive]}>
              {spec}
            </Text>
          </TouchableOpacity>
        ))}
        <TouchableOpacity
          style={[styles.filterButton, availabilityFilter === 'active' && styles.filterButtonActive]}
          onPress={() => setAvailabilityFilter(availabilityFilter === 'active' ? 'all' : 'active')}
        >
          <Ionicons
            name={availabilityFilter === 'active' ? 'checkmark-circle' : 'ellipse-outline'}
            size={16}
            color={availabilityFilter === 'active' ? '#fff' : colors.text.secondary}
          />
          <Text style={[styles.filterText, availabilityFilter === 'active' && styles.filterTextActive]}>
            Active
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterButton, availabilityFilter === 'inactive' && styles.filterButtonActive]}
          onPress={() => setAvailabilityFilter(availabilityFilter === 'inactive' ? 'all' : 'inactive')}
        >
          <Ionicons
            name={availabilityFilter === 'inactive' ? 'close-circle' : 'ellipse-outline'}
            size={16}
            color={availabilityFilter === 'inactive' ? '#fff' : colors.text.secondary}
          />
          <Text style={[styles.filterText, availabilityFilter === 'inactive' && styles.filterTextActive]}>
            Inactive
          </Text>
        </TouchableOpacity>
      </ScrollView>

      <FlatList
        data={filteredSurgeons}
        renderItem={renderSurgeon}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="medical-outline" size={64} color={colors.gray[300]} />
            <Text style={styles.emptyText}>
              {searchQuery ? 'No surgeons match your search' : 'No surgeons found'}
            </Text>
          </View>
        }
      />

      {/* Performance Metrics Modal */}
      <Modal
        visible={showMetricsModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowMetricsModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {selectedSurgeon?.name} - Performance Metrics
              </Text>
              <TouchableOpacity onPress={() => setShowMetricsModal(false)}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalBody}>
              {surgeonMetrics ? (
                <View style={styles.metricsContainer}>
                  <View style={styles.metricCard}>
                    <Text style={styles.metricLabel}>Total Bookings</Text>
                    <Text style={styles.metricValue}>{surgeonMetrics.totalBookings || 0}</Text>
                  </View>
                  <View style={styles.metricCard}>
                    <Text style={styles.metricLabel}>Active Bookings</Text>
                    <Text style={styles.metricValue}>{surgeonMetrics.activeBookings || 0}</Text>
                  </View>
                  <View style={styles.metricCard}>
                    <Text style={styles.metricLabel}>Completed Bookings</Text>
                    <Text style={styles.metricValue}>{surgeonMetrics.completedBookings || 0}</Text>
                  </View>
                  <View style={styles.metricCard}>
                    <Text style={styles.metricLabel}>Available Slots</Text>
                    <Text style={styles.metricValue}>{surgeonMetrics.availableSlots || 0}</Text>
                  </View>
                  <View style={styles.metricCard}>
                    <Text style={styles.metricLabel}>Patient Satisfaction</Text>
                    <Text style={styles.metricValue}>
                      {surgeonMetrics.satisfactionRating ? `${surgeonMetrics.satisfactionRating}/5` : 'N/A'}
                    </Text>
                  </View>
                  {surgeonMetrics.recentBookings && surgeonMetrics.recentBookings.length > 0 && (
                    <View style={styles.bookingsSection}>
                      <Text style={styles.sectionTitle}>Recent Bookings</Text>
                      {surgeonMetrics.recentBookings.map((booking: any, index: number) => (
                        <View key={index} style={styles.bookingItem}>
                          <Text style={styles.bookingTreatment}>
                            {booking.treatmentType || 'Treatment'} - {booking.bookingReference || ''}
                          </Text>
                          <Text style={styles.bookingDate}>
                            {new Date(booking.createdAt).toLocaleDateString()}
                          </Text>
                        </View>
                      ))}
                    </View>
                  )}
                </View>
              ) : (
                <View style={styles.loadingContainer}>
                  <Text style={styles.loadingText}>Loading metrics...</Text>
                </View>
              )}
            </ScrollView>
            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={styles.modalButton}
                onPress={() => {
                  setShowMetricsModal(false);
                  if (selectedSurgeon) {
                    router.push(`/(pages)/surgeons/${selectedSurgeon.id}`);
                  }
                }}
              >
                <Text style={styles.modalButtonText}>View Full Profile</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
  // Search Bar
  searchContainer: {
    flexDirection: 'row',
    padding: spacing.base,
    backgroundColor: colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
    gap: spacing.sm,
    alignItems: 'center',
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    gap: spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
  },
  addButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primary.DEFAULT,
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.md,
  },
  // Filters
  filtersContainer: {
    backgroundColor: colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  filters: {
    flexDirection: 'row',
    padding: spacing.base,
    gap: spacing.sm,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    borderRadius: 20,
    backgroundColor: colors.background.secondary,
    gap: spacing.xs,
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
  surgeonCard: {
    backgroundColor: colors.background.primary,
    padding: spacing.base,
    borderRadius: 16,
    marginBottom: spacing.base,
    borderWidth: 1,
    borderColor: colors.border.light,
    ...shadows.md,
  },
  surgeonHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  surgeonInfo: {
    flexDirection: 'row',
    flex: 1,
    gap: spacing.base,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary.subtle,
    justifyContent: 'center',
    alignItems: 'center',
  },
  surgeonDetails: {
    flex: 1,
  },
  surgeonName: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  surgeonSpecialty: {
    fontSize: typography.fontSize.base,
    color: colors.primary.DEFAULT,
    fontWeight: typography.fontWeight.medium,
    marginBottom: spacing.xs,
  },
  surgeonExp: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  statusBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 12,
  },
  statusText: {
    fontSize: typography.fontSize.xs,
    color: '#fff',
    fontWeight: typography.fontWeight.semibold,
  },
  qualifications: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    fontStyle: 'italic',
    marginTop: spacing.xs,
  },
  // Metrics
  metricsRow: {
    flexDirection: 'row',
    gap: spacing.base,
    marginTop: spacing.sm,
    marginBottom: spacing.xs,
  },
  metricItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  metricText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  languages: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginTop: spacing.sm,
  },
  languageTag: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    backgroundColor: colors.background.secondary,
    borderRadius: 8,
  },
  languageText: {
    fontSize: typography.fontSize.xs,
    color: colors.text.secondary,
  },
  // Quick Actions
  quickActions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  quickActionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.sm,
    backgroundColor: colors.background.secondary,
    borderRadius: 8,
  },
  quickActionText: {
    fontSize: typography.fontSize.xs,
    color: colors.primary.DEFAULT,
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
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: colors.background.primary,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.base,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  modalTitle: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    flex: 1,
  },
  modalBody: {
    padding: spacing.base,
    maxHeight: 400,
  },
  modalFooter: {
    padding: spacing.base,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  modalButton: {
    backgroundColor: colors.primary.DEFAULT,
    paddingVertical: spacing.md,
    borderRadius: 12,
    alignItems: 'center',
  },
  modalButtonText: {
    color: '#fff',
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
  },
  metricsContainer: {
    gap: spacing.base,
  },
  metricCard: {
    backgroundColor: colors.background.secondary,
    padding: spacing.base,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  metricLabel: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
  },
  metricValue: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.primary.DEFAULT,
  },
  bookingsSection: {
    marginTop: spacing.base,
  },
  sectionTitle: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    marginBottom: spacing.sm,
  },
  bookingItem: {
    backgroundColor: colors.background.secondary,
    padding: spacing.base,
    borderRadius: 8,
    marginBottom: spacing.sm,
  },
  bookingTreatment: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  bookingDate: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  loadingContainer: {
    padding: spacing.xl,
    alignItems: 'center',
  },
  loadingText: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
  },
});
