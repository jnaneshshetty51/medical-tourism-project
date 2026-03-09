/**
 * Hospital App - Doctor Details Screen
 */

import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal, Alert, FlatList, RefreshControl, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { doctorsService } from '../../../services/api/doctors';
import { casesService } from '../../../services/api/cases';
import { assignmentsService } from '../../../services/api/assignments';
import { availabilityService } from '../../../services/api/availability';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography, shadows } from '../../../theme';
import { useState } from 'react';

export default function DoctorDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [showMetricsModal, setShowMetricsModal] = useState(false);
  const [showAvailabilityModal, setShowAvailabilityModal] = useState(false);
  const [showTestimonialsModal, setShowTestimonialsModal] = useState(false);
  const [selectedCaseId, setSelectedCaseId] = useState<string>('');
  const [assignmentRole, setAssignmentRole] = useState<'PRIMARY' | 'ASSISTANT' | 'CONSULTANT'>('PRIMARY');

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['hospital-doctor', id],
    queryFn: () => doctorsService.getById(id!),
    enabled: !!id,
  });

  const { data: metricsData } = useQuery({
    queryKey: ['doctor-metrics', id],
    queryFn: () => doctorsService.getMetrics(id!),
    enabled: !!id && showMetricsModal,
  });

  const { data: assignmentsData } = useQuery({
    queryKey: ['doctor-assignments', id],
    queryFn: () => doctorsService.getAssignments(id!),
    enabled: !!id,
    retry: false,
  });

  const { data: testimonialsData } = useQuery({
    queryKey: ['doctor-testimonials', id],
    queryFn: () => doctorsService.getTestimonials(id!),
    enabled: !!id,
    retry: false,
  });

  const { data: availabilityData } = useQuery({
    queryKey: ['doctor-availability', id],
    queryFn: () => availabilityService.getAll({ doctorId: id }),
    enabled: !!id && showAvailabilityModal,
  });

  const { data: casesData } = useQuery({
    queryKey: ['hospital-cases'],
    queryFn: () => casesService.getAll(),
    enabled: showAssignModal,
  });

  const doctor = data?.doctor;

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([refetch()]);
    setRefreshing(false);
  };

  const handleAssignCase = async () => {
    if (!selectedCaseId) {
      Alert.alert('Error', 'Please select a case');
      return;
    }

    try {
      await assignmentsService.create(selectedCaseId, {
        doctorId: id!,
        role: assignmentRole,
      });
      Alert.alert('Success', 'Case assigned successfully');
      setShowAssignModal(false);
      setSelectedCaseId('');
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to assign case');
    }
  };

  if (isLoading && !data) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary.DEFAULT} />
      </View>
    );
  }

  if (error || !doctor) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>Error loading doctor</Text>
        <TouchableOpacity onPress={() => refetch()} style={styles.retryButton}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Ionicons name="medical" size={48} color={colors.primary.DEFAULT} />
        </View>
        <Text style={styles.name}>
          {doctor.title ? `${doctor.title} ` : ''}{doctor.name}
        </Text>
        <Text style={styles.specialty}>{doctor.specialization}</Text>
        <View style={[styles.statusBadge, { backgroundColor: doctor.isAvailable ? colors.status.success : colors.gray[300] }]}>
          <Text style={styles.statusText}>{doctor.isAvailable ? 'Available' : 'Busy'}</Text>
        </View>
        
        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => router.push(`/(pages)/doctors/${id}/edit`)}
          >
            <Ionicons name="create-outline" size={20} color={colors.primary.DEFAULT} />
            <Text style={styles.actionButtonText}>Edit Profile</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => setShowAssignModal(true)}
          >
            <Ionicons name="person-add-outline" size={20} color={colors.primary.DEFAULT} />
            <Text style={styles.actionButtonText}>Assign Case</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Professional Information</Text>
        {doctor.yearsExperience && (
          <View style={styles.infoRow}>
            <Ionicons name="time" size={20} color={colors.text.secondary} />
            <Text style={styles.infoLabel}>Experience:</Text>
            <Text style={styles.infoValue}>{doctor.yearsExperience} years</Text>
          </View>
        )}
        {doctor.consultationFee && (
          <View style={styles.infoRow}>
            <Ionicons name="cash" size={20} color={colors.text.secondary} />
            <Text style={styles.infoLabel}>Consultation Fee:</Text>
            <Text style={styles.infoValue}>${doctor.consultationFee}</Text>
          </View>
        )}
        {doctor.isVerified && (
          <View style={styles.infoRow}>
            <Ionicons name="checkmark-circle" size={20} color={colors.status.success} />
            <Text style={styles.infoLabel}>Verification:</Text>
            <Text style={styles.infoValue}>Verified</Text>
          </View>
        )}
      </View>

      {doctor.languages && doctor.languages.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Languages</Text>
          <View style={styles.tags}>
            {doctor.languages.map((lang: string, index: number) => (
              <View key={index} style={styles.tag}>
                <Text style={styles.tagText}>{lang}</Text>
              </View>
            ))}
          </View>
        </View>
      )}

      {doctor.certifications && doctor.certifications.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Certifications</Text>
          {doctor.certifications.map((cert: string, index: number) => (
            <View key={index} style={styles.listItem}>
              <Ionicons name="ribbon" size={16} color={colors.primary.DEFAULT} />
              <Text style={styles.listText}>{cert}</Text>
            </View>
          ))}
        </View>
      )}

      {/* Performance Metrics Section */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Performance Metrics</Text>
          <TouchableOpacity onPress={() => setShowMetricsModal(true)}>
            <Text style={styles.viewAllText}>View Details</Text>
          </TouchableOpacity>
        </View>
        {metricsData && (
          <View style={styles.metricsGrid}>
            <View style={styles.metricCard}>
              <Text style={styles.metricValue}>{metricsData.totalCases || 0}</Text>
              <Text style={styles.metricLabel}>Total Cases</Text>
            </View>
            <View style={styles.metricCard}>
              <Text style={styles.metricValue}>{metricsData.activeCases || 0}</Text>
              <Text style={styles.metricLabel}>Active Cases</Text>
            </View>
            <View style={styles.metricCard}>
              <Text style={styles.metricValue}>{metricsData.completedCases || 0}</Text>
              <Text style={styles.metricLabel}>Completed</Text>
            </View>
            {metricsData.satisfactionRating && (
              <View style={styles.metricCard}>
                <Text style={styles.metricValue}>{metricsData.satisfactionRating.toFixed(1)}</Text>
                <Text style={styles.metricLabel}>Rating</Text>
              </View>
            )}
          </View>
        )}
      </View>

      {/* Assigned Cases Section */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Assigned Cases</Text>
          <Text style={styles.countText}>
            {assignmentsData?.assignments?.length || 0}
          </Text>
        </View>
        {assignmentsData?.assignments && assignmentsData.assignments.length > 0 ? (
          <FlatList
            data={assignmentsData.assignments.slice(0, 5)}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.caseItem}
                onPress={() => router.push(`/(tabs)/cases/${item.caseId}`)}
              >
                <View style={styles.caseItemHeader}>
                  <Text style={styles.caseReference}>{item.case.caseReference}</Text>
                  <View style={[styles.roleBadge, { backgroundColor: item.role === 'PRIMARY' ? colors.primary.DEFAULT : colors.gray[300] }]}>
                    <Text style={styles.roleText}>{item.role}</Text>
                  </View>
                </View>
                <Text style={styles.caseTreatment}>{item.case.treatmentType}</Text>
                <Text style={styles.casePatient}>Patient: {item.case.patient.name}</Text>
                <Text style={styles.caseDate}>
                  Assigned: {new Date(item.assignedAt).toLocaleDateString()}
                </Text>
              </TouchableOpacity>
            )}
          />
        ) : (
          <Text style={styles.emptyText}>No assigned cases</Text>
        )}
      </View>

      {/* Availability Schedule Section */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Availability Schedule</Text>
          <TouchableOpacity onPress={() => setShowAvailabilityModal(true)}>
            <Text style={styles.viewAllText}>View Calendar</Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity
          style={styles.scheduleButton}
          onPress={() => router.push(`/(tabs)/availability?doctorId=${id}`)}
        >
          <Ionicons name="calendar-outline" size={20} color={colors.primary.DEFAULT} />
          <Text style={styles.scheduleButtonText}>Manage Availability</Text>
        </TouchableOpacity>
      </View>

      {/* Reviews & Testimonials Section */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Reviews & Testimonials</Text>
          {testimonialsData?.testimonials && testimonialsData.testimonials.length > 0 && (
            <Text style={styles.countText}>
              {testimonialsData.testimonials.length}
            </Text>
          )}
        </View>
        {testimonialsData?.testimonials && testimonialsData.testimonials.length > 0 ? (
          <>
            <FlatList
              data={testimonialsData.testimonials.slice(0, 3)}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
              renderItem={({ item }) => (
                <View style={styles.testimonialItem}>
                  <View style={styles.testimonialHeader}>
                    <Text style={styles.testimonialName}>{item.patientName}</Text>
                    <View style={styles.rating}>
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Ionicons
                          key={star}
                          name={star <= item.rating ? 'star' : 'star-outline'}
                          size={14}
                          color={star <= item.rating ? colors.secondary.DEFAULT : colors.gray[300]}
                        />
                      ))}
                    </View>
                  </View>
                  {item.title && (
                    <Text style={styles.testimonialTitle}>{item.title}</Text>
                  )}
                  <Text style={styles.testimonialContent} numberOfLines={2}>
                    {item.content}
                  </Text>
                  <Text style={styles.testimonialDate}>
                    {new Date(item.createdAt).toLocaleDateString()}
                  </Text>
                </View>
              )}
            />
            {testimonialsData.testimonials.length > 3 && (
              <TouchableOpacity
                style={styles.viewAllButton}
                onPress={() => setShowTestimonialsModal(true)}
              >
                <Text style={styles.viewAllButtonText}>
                  View All {testimonialsData.testimonials.length} Testimonials
                </Text>
              </TouchableOpacity>
            )}
          </>
        ) : (
          <Text style={styles.emptyText}>No testimonials yet</Text>
        )}
      </View>

      {/* Assign Case Modal */}
      <Modal
        visible={showAssignModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowAssignModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Assign Case</Text>
              <TouchableOpacity onPress={() => setShowAssignModal(false)}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalBody}>
              <Text style={styles.modalLabel}>Select Case</Text>
              {casesData?.cases && casesData.cases.length > 0 ? (
                <FlatList
                  data={casesData.cases}
                  keyExtractor={(item) => item.id}
                  renderItem={({ item }) => (
                    <TouchableOpacity
                      style={[
                        styles.caseOption,
                        selectedCaseId === item.id && styles.caseOptionSelected,
                      ]}
                      onPress={() => setSelectedCaseId(item.id)}
                    >
                      <Text style={styles.caseOptionText}>{item.caseReference}</Text>
                      <Text style={styles.caseOptionSubtext}>{item.treatmentType}</Text>
                    </TouchableOpacity>
                  )}
                />
              ) : (
                <Text style={styles.emptyText}>No cases available</Text>
              )}
              <Text style={styles.modalLabel}>Role</Text>
              <View style={styles.roleOptions}>
                {(['PRIMARY', 'ASSISTANT', 'CONSULTANT'] as const).map((role) => (
                  <TouchableOpacity
                    key={role}
                    style={[
                      styles.roleOption,
                      assignmentRole === role && styles.roleOptionSelected,
                    ]}
                    onPress={() => setAssignmentRole(role)}
                  >
                    <Text
                      style={[
                        styles.roleOptionText,
                        assignmentRole === role && styles.roleOptionTextSelected,
                      ]}
                    >
                      {role}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              <TouchableOpacity style={styles.modalButton} onPress={handleAssignCase}>
                <Text style={styles.modalButtonText}>Assign Case</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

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
              <Text style={styles.modalTitle}>Performance Metrics</Text>
              <TouchableOpacity onPress={() => setShowMetricsModal(false)}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalBody}>
              {metricsData ? (
                <View style={styles.metricsContainer}>
                  <View style={styles.metricCardLarge}>
                    <Text style={styles.metricValueLarge}>{metricsData.totalCases || 0}</Text>
                    <Text style={styles.metricLabelLarge}>Total Cases</Text>
                  </View>
                  <View style={styles.metricCardLarge}>
                    <Text style={styles.metricValueLarge}>{metricsData.activeCases || 0}</Text>
                    <Text style={styles.metricLabelLarge}>Active Cases</Text>
                  </View>
                  <View style={styles.metricCardLarge}>
                    <Text style={styles.metricValueLarge}>{metricsData.completedCases || 0}</Text>
                    <Text style={styles.metricLabelLarge}>Completed Cases</Text>
                  </View>
                  {metricsData.avgResponseTime && (
                    <View style={styles.metricCardLarge}>
                      <Text style={styles.metricValueLarge}>
                        {metricsData.avgResponseTime} days
                      </Text>
                      <Text style={styles.metricLabelLarge}>Avg Response Time</Text>
                    </View>
                  )}
                  {metricsData.satisfactionRating && (
                    <View style={styles.metricCardLarge}>
                      <Text style={styles.metricValueLarge}>
                        {metricsData.satisfactionRating.toFixed(1)}/5.0
                      </Text>
                      <Text style={styles.metricLabelLarge}>Satisfaction Rating</Text>
                    </View>
                  )}
                </View>
              ) : (
                <Text style={styles.emptyText}>No metrics available</Text>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Testimonials Modal */}
      <Modal
        visible={showTestimonialsModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowTestimonialsModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Reviews & Testimonials</Text>
              <TouchableOpacity onPress={() => setShowTestimonialsModal(false)}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalBody}>
              {testimonialsData?.testimonials && testimonialsData.testimonials.length > 0 ? (
                testimonialsData.testimonials.map((item) => (
                  <View key={item.id} style={styles.testimonialCard}>
                    <View style={styles.testimonialHeader}>
                      <Text style={styles.testimonialName}>{item.patientName}</Text>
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
                    {item.title && (
                      <Text style={styles.testimonialTitle}>{item.title}</Text>
                    )}
                    <Text style={styles.testimonialContent}>{item.content}</Text>
                    {item.treatmentType && (
                      <Text style={styles.testimonialTreatment}>
                        Treatment: {item.treatmentType}
                      </Text>
                    )}
                    <Text style={styles.testimonialDate}>
                      {new Date(item.createdAt).toLocaleDateString()}
                    </Text>
                  </View>
                ))
              ) : (
                <Text style={styles.emptyText}>No testimonials available</Text>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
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
  },
  statusText: {
    color: '#fff',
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
  },
  sectionTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    marginBottom: spacing.base,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.base,
    gap: spacing.sm,
  },
  infoLabel: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
    fontWeight: typography.fontWeight.medium,
    minWidth: 120,
  },
  infoValue: {
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
    flex: 1,
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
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
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
    gap: spacing.sm,
  },
  listText: {
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
    flex: 1,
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
  actionButtons: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.base,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.primary.DEFAULT,
  },
  actionButtonText: {
    fontSize: typography.fontSize.sm,
    color: colors.primary.DEFAULT,
    fontWeight: typography.fontWeight.medium,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.base,
  },
  viewAllText: {
    fontSize: typography.fontSize.sm,
    color: colors.primary.DEFAULT,
    fontWeight: typography.fontWeight.medium,
  },
  countText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    fontWeight: typography.fontWeight.medium,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  metricCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: colors.background.secondary,
    padding: spacing.base,
    borderRadius: 12,
    alignItems: 'center',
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
    textAlign: 'center',
  },
  caseItem: {
    backgroundColor: colors.background.secondary,
    padding: spacing.base,
    borderRadius: 12,
    marginBottom: spacing.sm,
  },
  caseItemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  caseReference: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
  },
  roleBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 8,
  },
  roleText: {
    fontSize: typography.fontSize.xs,
    color: '#fff',
    fontWeight: typography.fontWeight.medium,
  },
  caseTreatment: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  casePatient: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  caseDate: {
    fontSize: typography.fontSize.xs,
    color: colors.text.secondary,
  },
  scheduleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.base,
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  scheduleButtonText: {
    fontSize: typography.fontSize.base,
    color: colors.primary.DEFAULT,
    fontWeight: typography.fontWeight.medium,
  },
  testimonialItem: {
    backgroundColor: colors.background.secondary,
    padding: spacing.base,
    borderRadius: 12,
    marginBottom: spacing.sm,
  },
  testimonialCard: {
    backgroundColor: colors.background.secondary,
    padding: spacing.base,
    borderRadius: 12,
    marginBottom: spacing.base,
  },
  testimonialHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  testimonialName: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
  },
  rating: {
    flexDirection: 'row',
    gap: 2,
  },
  testimonialTitle: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  testimonialContent: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  testimonialTreatment: {
    fontSize: typography.fontSize.xs,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  testimonialDate: {
    fontSize: typography.fontSize.xs,
    color: colors.text.secondary,
  },
  viewAllButton: {
    marginTop: spacing.sm,
    padding: spacing.sm,
    alignItems: 'center',
  },
  viewAllButtonText: {
    fontSize: typography.fontSize.sm,
    color: colors.primary.DEFAULT,
    fontWeight: typography.fontWeight.medium,
  },
  emptyText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    textAlign: 'center',
    padding: spacing.base,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: colors.background.primary,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '90%',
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
  },
  modalBody: {
    padding: spacing.base,
  },
  modalLabel: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.primary,
    marginBottom: spacing.sm,
    marginTop: spacing.base,
  },
  caseOption: {
    padding: spacing.base,
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    marginBottom: spacing.sm,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  caseOptionSelected: {
    borderColor: colors.primary.DEFAULT,
  },
  caseOptionText: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  caseOptionSubtext: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  roleOptions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.base,
  },
  roleOption: {
    flex: 1,
    padding: spacing.base,
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'transparent',
    alignItems: 'center',
  },
  roleOptionSelected: {
    borderColor: colors.primary.DEFAULT,
    backgroundColor: colors.primary.subtle,
  },
  roleOptionText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    fontWeight: typography.fontWeight.medium,
  },
  roleOptionTextSelected: {
    color: colors.primary.DEFAULT,
    fontWeight: typography.fontWeight.semibold,
  },
  modalButton: {
    backgroundColor: colors.primary.DEFAULT,
    padding: spacing.base,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: spacing.base,
  },
  modalButtonText: {
    color: '#fff',
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
  },
  metricsContainer: {
    gap: spacing.base,
  },
  metricCardLarge: {
    backgroundColor: colors.background.secondary,
    padding: spacing.xl,
    borderRadius: 12,
    alignItems: 'center',
  },
  metricValueLarge: {
    fontSize: typography.fontSize['3xl'],
    fontWeight: typography.fontWeight.bold,
    color: colors.primary.DEFAULT,
    marginBottom: spacing.sm,
  },
  metricLabelLarge: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
    textAlign: 'center',
  },
});
