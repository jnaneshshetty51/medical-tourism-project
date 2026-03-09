/**
 * Hospital App - Doctors Screen
 */

import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl, TextInput, Modal, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { doctorsService } from '../../services/api/doctors';
import { Ionicons } from '@expo/vector-icons';
import { useState, useMemo } from 'react';
import { colors, spacing, typography, shadows } from '../../theme';

export default function DoctorsScreen() {
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);
  const [specializationFilter, setSpecializationFilter] = useState<string>('all');
  const [availabilityFilter, setAvailabilityFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showMetricsModal, setShowMetricsModal] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState<any>(null);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['hospital-doctors', specializationFilter, availabilityFilter],
    queryFn: () => doctorsService.getAll({
      specialization: specializationFilter !== 'all' ? specializationFilter : undefined,
      isAvailable: availabilityFilter === 'available' ? true : undefined,
    }),
  });

  // Get doctor metrics
  const { data: doctorMetrics } = useQuery({
    queryKey: ['doctor-metrics', selectedDoctor?.id],
    queryFn: () => selectedDoctor ? doctorsService.getMetrics(selectedDoctor.id) : null,
    enabled: !!selectedDoctor && showMetricsModal,
  });

  // Filter doctors by search query
  const filteredDoctors = useMemo(() => {
    if (!data?.doctors) return [];
    let doctors = [...data.doctors];
    
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      doctors = doctors.filter(doctor => 
        doctor.name?.toLowerCase().includes(query) ||
        doctor.specialization?.toLowerCase().includes(query) ||
        doctor.title?.toLowerCase().includes(query) ||
        doctor.languages?.some((lang: string) => lang.toLowerCase().includes(query))
      );
    }
    
    return doctors;
  }, [data?.doctors, searchQuery]);

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const handleViewMetrics = (doctor: any) => {
    setSelectedDoctor(doctor);
    setShowMetricsModal(true);
  };

  const handleViewCalendar = (doctorId: string) => {
    router.push(`/(tabs)/availability?doctorId=${doctorId}`);
  };

  const handleEditDoctor = (doctorId: string) => {
    router.push(`/(pages)/doctors/${doctorId}/edit`);
  };

  const renderDoctor = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={styles.doctorCard}
      onPress={() => router.push(`/(pages)/doctors/${item.id}`)}
    >
      <View style={styles.doctorHeader}>
        <View style={styles.doctorInfo}>
          <View style={styles.avatar}>
            <Ionicons name="medical" size={24} color={colors.primary.DEFAULT} />
          </View>
          <View style={styles.doctorDetails}>
            <Text style={styles.doctorName}>
              {item.title ? `${item.title} ` : ''}{item.name}
            </Text>
            <Text style={styles.doctorSpecialty}>{item.specialization}</Text>
            {item.yearsExperience && (
              <Text style={styles.doctorExp}>{item.yearsExperience} years experience</Text>
            )}
          </View>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: item.isAvailable ? colors.status.success : colors.gray[300] }]}>
          <Text style={styles.statusText}>{item.isAvailable ? 'Available' : 'Busy'}</Text>
        </View>
      </View>
      
      {/* Performance Metrics Quick View */}
      {(item.totalCases || item.activeCases) && (
        <View style={styles.metricsRow}>
          {item.totalCases !== undefined && (
            <View style={styles.metricItem}>
              <Ionicons name="briefcase" size={14} color={colors.text.secondary} />
              <Text style={styles.metricText}>{item.totalCases} cases</Text>
            </View>
          )}
          {item.activeCases !== undefined && (
            <View style={styles.metricItem}>
              <Ionicons name="checkmark-circle" size={14} color={colors.status.success} />
              <Text style={styles.metricText}>{item.activeCases} active</Text>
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
          onPress={() => handleViewCalendar(item.id)}
        >
          <Ionicons name="calendar" size={16} color={colors.primary.DEFAULT} />
          <Text style={styles.quickActionText}>Calendar</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.quickActionButton}
          onPress={() => handleEditDoctor(item.id)}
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
        <Text style={styles.error}>Error loading doctors</Text>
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
            placeholder="Search doctors by name, specialty, or language..."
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
          onPress={() => router.push('/(pages)/doctors/add')}
        >
          <Ionicons name="add" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Filters */}
      <View style={styles.filters}>
        <TouchableOpacity
          style={[styles.filterButton, specializationFilter === 'all' && styles.filterButtonActive]}
          onPress={() => setSpecializationFilter('all')}
        >
          <Text style={[styles.filterText, specializationFilter === 'all' && styles.filterTextActive]}>
            All Specialties
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterButton, availabilityFilter === 'available' && styles.filterButtonActive]}
          onPress={() => setAvailabilityFilter(availabilityFilter === 'available' ? 'all' : 'available')}
        >
          <Ionicons
            name={availabilityFilter === 'available' ? 'checkmark-circle' : 'ellipse-outline'}
            size={16}
            color={availabilityFilter === 'available' ? '#fff' : colors.text.secondary}
          />
          <Text style={[styles.filterText, availabilityFilter === 'available' && styles.filterTextActive]}>
            Available
          </Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={filteredDoctors}
        renderItem={renderDoctor}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="medical-outline" size={64} color={colors.gray[300]} />
            <Text style={styles.emptyText}>
              {searchQuery ? 'No doctors match your search' : 'No doctors found'}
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
                {selectedDoctor?.name} - Performance Metrics
              </Text>
              <TouchableOpacity onPress={() => setShowMetricsModal(false)}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalBody}>
              {doctorMetrics ? (
                <View style={styles.metricsContainer}>
                  <View style={styles.metricCard}>
                    <Text style={styles.metricLabel}>Total Cases</Text>
                    <Text style={styles.metricValue}>{doctorMetrics.totalCases || 0}</Text>
                  </View>
                  <View style={styles.metricCard}>
                    <Text style={styles.metricLabel}>Active Cases</Text>
                    <Text style={styles.metricValue}>{doctorMetrics.activeCases || 0}</Text>
                  </View>
                  <View style={styles.metricCard}>
                    <Text style={styles.metricLabel}>Completed Cases</Text>
                    <Text style={styles.metricValue}>{doctorMetrics.completedCases || 0}</Text>
                  </View>
                  <View style={styles.metricCard}>
                    <Text style={styles.metricLabel}>Average Response Time</Text>
                    <Text style={styles.metricValue}>
                      {doctorMetrics.avgResponseTime ? `${doctorMetrics.avgResponseTime} days` : 'N/A'}
                    </Text>
                  </View>
                  <View style={styles.metricCard}>
                    <Text style={styles.metricLabel}>Patient Satisfaction</Text>
                    <Text style={styles.metricValue}>
                      {doctorMetrics.satisfactionRating ? `${doctorMetrics.satisfactionRating}/5` : 'N/A'}
                    </Text>
                  </View>
                  {doctorMetrics.recentAssignments && doctorMetrics.recentAssignments.length > 0 && (
                    <View style={styles.assignmentsSection}>
                      <Text style={styles.sectionTitle}>Recent Case Assignments</Text>
                      {doctorMetrics.recentAssignments.map((assignment: any, index: number) => (
                        <View key={index} style={styles.assignmentItem}>
                          <Text style={styles.assignmentCase}>
                            {assignment.case?.treatmentType || 'Case'} - {assignment.case?.caseReference || ''}
                          </Text>
                          <Text style={styles.assignmentDate}>
                            {new Date(assignment.assignedAt).toLocaleDateString()}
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
                  if (selectedDoctor) {
                    router.push(`/(pages)/doctors/${selectedDoctor.id}`);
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
  filters: {
    flexDirection: 'row',
    padding: spacing.base,
    gap: spacing.sm,
    backgroundColor: colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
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
  doctorCard: {
    backgroundColor: colors.background.primary,
    padding: spacing.base,
    borderRadius: 16,
    marginBottom: spacing.base,
    borderWidth: 1,
    borderColor: colors.border.light,
    ...shadows.md,
  },
  doctorHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  doctorInfo: {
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
  doctorDetails: {
    flex: 1,
  },
  doctorName: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  doctorSpecialty: {
    fontSize: typography.fontSize.base,
    color: colors.primary.DEFAULT,
    fontWeight: typography.fontWeight.medium,
    marginBottom: spacing.xs,
  },
  doctorExp: {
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
  assignmentsSection: {
    marginTop: spacing.base,
  },
  sectionTitle: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    marginBottom: spacing.sm,
  },
  assignmentItem: {
    backgroundColor: colors.background.secondary,
    padding: spacing.base,
    borderRadius: 8,
    marginBottom: spacing.sm,
  },
  assignmentCase: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  assignmentDate: {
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
