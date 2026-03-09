/**
 * Hospital App - Case Timeline Screen (Enhanced)
 */

import { View, Text, StyleSheet, ScrollView, RefreshControl, Modal, TouchableOpacity, TextInput, Alert, ActivityIndicator } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { timelineService, Milestone } from '@/services/api/timeline';
import { Ionicons } from '@expo/vector-icons';
import { useState, useMemo } from 'react';
import { colors, spacing, typography, shadows } from '@/theme';
import { Button, Input } from '@medical-tourism-project/mobile-shared';
import { PremiumCard } from '@/components/PremiumCard';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';

const STATUS_OPTIONS = ['ALL', 'COMPLETED', 'IN_PROGRESS', 'PENDING', 'SKIPPED'];
const CATEGORY_OPTIONS = ['ALL', 'CONSULTATION', 'TREATMENT', 'DOCUMENTATION', 'TRAVEL', 'PAYMENT', 'FOLLOW_UP', 'OTHER'];

export default function CaseTimelineScreen() {
  const { id: caseId } = useLocalSearchParams<{ id: string }>();
  const queryClient = useQueryClient();
  const [refreshing, setRefreshing] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showAddEventModal, setShowAddEventModal] = useState(false);
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [selectedMilestone, setSelectedMilestone] = useState<Milestone | null>(null);

  const [filters, setFilters] = useState({
    status: 'ALL',
    category: 'ALL',
    dateFrom: '',
    dateTo: '',
  });

  const [newEvent, setNewEvent] = useState({
    name: '',
    description: '',
    category: 'OTHER',
    expectedDate: '',
    isCritical: false,
  });

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['case-timeline', caseId],
    queryFn: () => timelineService.getByCaseId(caseId!),
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => timelineService.createMilestone(caseId!, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['case-timeline', caseId] });
      setShowAddEventModal(false);
      setNewEvent({
        name: '',
        description: '',
        category: 'OTHER',
        expectedDate: '',
        isCritical: false,
      });
      Alert.alert('Success', 'Event created successfully');
    },
    onError: (error: any) => {
      Alert.alert('Error', error.message || 'Failed to create event');
    },
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  // Filter milestones
  const filteredMilestones = useMemo(() => {
    if (!data?.milestones) return [];

    return data.milestones.filter((milestone: any) => {
      // Status filter
      if (filters.status !== 'ALL' && milestone.status !== filters.status) {
        return false;
      }

      // Category filter (assuming milestone has category field)
      if (filters.category !== 'ALL' && milestone.category !== filters.category) {
        return false;
      }

      // Date range filter
      if (filters.dateFrom) {
        const fromDate = new Date(filters.dateFrom);
        const milestoneDate = milestone.expectedDate ? new Date(milestone.expectedDate) : milestone.actualDate ? new Date(milestone.actualDate) : null;
        if (!milestoneDate || milestoneDate < fromDate) {
          return false;
        }
      }

      if (filters.dateTo) {
        const toDate = new Date(filters.dateTo);
        toDate.setHours(23, 59, 59, 999);
        const milestoneDate = milestone.expectedDate ? new Date(milestone.expectedDate) : milestone.actualDate ? new Date(milestone.actualDate) : null;
        if (!milestoneDate || milestoneDate > toDate) {
          return false;
        }
      }

      return true;
    });
  }, [data?.milestones, filters]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return { name: 'checkmark-circle', color: colors.status.success };
      case 'IN_PROGRESS':
        return { name: 'time', color: colors.status.warning };
      case 'PENDING':
        return { name: 'ellipse-outline', color: colors.text.tertiary };
      case 'SKIPPED':
        return { name: 'close-circle', color: colors.text.secondary };
      default:
        return { name: 'ellipse-outline', color: colors.text.tertiary };
    }
  };

  const handleExport = async () => {
    try {
      if (!data?.milestones || data.milestones.length === 0) {
        Alert.alert('No Data', 'No timeline events to export');
        return;
      }

      const headers = ['Title', 'Status', 'Category', 'Expected Date', 'Actual Date', 'Is Critical', 'Is Delayed', 'Delay Days', 'Description'];
      const rows = filteredMilestones.map((milestone: any) => [
        milestone.title || '',
        milestone.status || '',
        milestone.category || '',
        milestone.expectedDate ? new Date(milestone.expectedDate).toLocaleDateString() : '',
        milestone.actualDate ? new Date(milestone.actualDate).toLocaleDateString() : '',
        milestone.isCritical ? 'Yes' : 'No',
        milestone.isDelayed ? 'Yes' : 'No',
        milestone.delayDays?.toString() || '0',
        milestone.description || '',
      ]);

      const csvContent = [
        headers.join(','),
        ...rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      ].join('\n');

      const fileName = `timeline_export_${caseId}_${new Date().toISOString().split('T')[0]}.csv`;
      const FS = FileSystem as any;
      const fileUri = `${FS.documentDirectory ?? FS.cacheDirectory ?? ''}${fileName}`;

      await FS.writeAsStringAsync(fileUri, csvContent, {
        encoding: FS.EncodingType?.UTF8 ?? 'utf8',
      });

      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(fileUri, {
          mimeType: 'text/csv',
          dialogTitle: 'Export Timeline',
        });
      } else {
        Alert.alert('Export Complete', `File saved to: ${fileUri}`);
      }
    } catch (error: any) {
      console.error('Export error:', error);
      Alert.alert('Export Error', error.message || 'Failed to export timeline');
    }
  };

  const handleAddEvent = () => {
    if (!newEvent.name || !newEvent.category) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    createMutation.mutate({
      name: newEvent.name,
      description: newEvent.description,
      category: newEvent.category,
      expectedDate: newEvent.expectedDate || undefined,
      isCritical: newEvent.isCritical,
    });
  };

  const hasActiveFilters = filters.status !== 'ALL' || filters.category !== 'ALL' || filters.dateFrom || filters.dateTo;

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
        <Text style={styles.error}>Error loading timeline</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header Actions */}
      <View style={styles.headerActions}>
        <TouchableOpacity
          style={[styles.actionButton, hasActiveFilters && styles.actionButtonActive]}
          onPress={() => setShowFilterModal(true)}
        >
          <Ionicons name="filter" size={20} color={hasActiveFilters ? colors.primary.DEFAULT : colors.text.secondary} />
          <Text style={[styles.actionButtonText, hasActiveFilters && styles.actionButtonTextActive]}>
            Filter
          </Text>
          {hasActiveFilters && <View style={styles.filterBadge} />}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => setShowAddEventModal(true)}
        >
          <Ionicons name="add-circle" size={20} color={colors.primary.DEFAULT} />
          <Text style={styles.actionButtonText}>Add Event</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionButton}
          onPress={handleExport}
        >
          <Ionicons name="download" size={20} color={colors.primary.DEFAULT} />
          <Text style={styles.actionButtonText}>Export</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {data && (
          <>
            <View style={styles.progressSection}>
              <Text style={styles.progressTitle}>Overall Progress</Text>
              <View style={styles.progressBar}>
                <View
                  style={[styles.progressFill, { width: `${data.overallProgress}%` }]}
                />
              </View>
              <Text style={styles.progressText}>{data.overallProgress}% Complete</Text>
            </View>

            {hasActiveFilters && (
              <View style={styles.filterInfo}>
                <Text style={styles.filterInfoText}>
                  Showing {filteredMilestones.length} of {data.milestones.length} events
                </Text>
                <TouchableOpacity
                  onPress={() => setFilters({ status: 'ALL', category: 'ALL', dateFrom: '', dateTo: '' })}
                >
                  <Text style={styles.clearFiltersText}>Clear Filters</Text>
                </TouchableOpacity>
              </View>
            )}

            <View style={styles.milestonesSection}>
              <Text style={styles.sectionTitle}>Timeline Events</Text>
              {filteredMilestones.length === 0 ? (
                <View style={styles.emptyState}>
                  <Ionicons name="calendar-outline" size={48} color={colors.text.tertiary} />
                  <Text style={styles.emptyText}>No events found</Text>
                  {hasActiveFilters && (
                    <Text style={styles.emptySubtext}>Try adjusting your filters</Text>
                  )}
                </View>
              ) : (
                filteredMilestones.map((milestone: any, index: number) => {
                  const statusIcon = getStatusIcon(milestone.status);
                  const isLast = index === filteredMilestones.length - 1;

                  return (
                    <TouchableOpacity
                      key={milestone.id}
                      style={styles.milestoneContainer}
                      onPress={() => {
                        setSelectedMilestone(milestone);
                        setShowDetailsModal(true);
                      }}
                    >
                      <View style={styles.milestoneLine}>
                        {!isLast && <View style={styles.connectorLine} />}
                        <View style={[styles.milestoneIcon, milestone.isCritical && styles.criticalIcon]}>
                          <Ionicons
                            name={statusIcon.name as any}
                            size={24}
                            color={statusIcon.color}
                          />
                        </View>
                      </View>
                      <View style={styles.milestoneContent}>
                        <View style={styles.milestoneHeader}>
                          <Text style={styles.milestoneTitle}>{milestone.title}</Text>
                          {milestone.isCritical && (
                            <View style={styles.criticalBadge}>
                              <Text style={styles.criticalText}>Critical</Text>
                            </View>
                          )}
                        </View>
                        {milestone.description && (
                          <Text style={styles.milestoneDescription} numberOfLines={2}>
                            {milestone.description}
                          </Text>
                        )}
                        <View style={styles.milestoneDates}>
                          {milestone.expectedDate && (
                            <View style={styles.dateRow}>
                              <Ionicons name="calendar-outline" size={14} color={colors.text.secondary} />
                              <Text style={styles.dateText}>
                                Expected: {new Date(milestone.expectedDate).toLocaleDateString()}
                              </Text>
                            </View>
                          )}
                          {milestone.actualDate && (
                            <View style={styles.dateRow}>
                              <Ionicons name="checkmark-circle-outline" size={14} color={colors.status.success} />
                              <Text style={styles.dateText}>
                                Completed: {new Date(milestone.actualDate).toLocaleDateString()}
                              </Text>
                            </View>
                          )}
                          {milestone.isDelayed && (
                            <View style={styles.delayBadge}>
                              <Ionicons name="warning" size={14} color={colors.status.error} />
                              <Text style={styles.delayText}>
                                {milestone.delayDays} days delayed
                              </Text>
                            </View>
                          )}
                        </View>
                      </View>
                      <Ionicons name="chevron-forward" size={20} color={colors.text.tertiary} />
                    </TouchableOpacity>
                  );
                })
              )}
            </View>
          </>
        )}
      </ScrollView>

      {/* Event Details Modal */}
      <Modal
        visible={showDetailsModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowDetailsModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Event Details</Text>
              <TouchableOpacity onPress={() => setShowDetailsModal(false)}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalBody}>
              {selectedMilestone && (
                <PremiumCard>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Title</Text>
                    <Text style={styles.detailValue}>{selectedMilestone.title}</Text>
                  </View>

                  {selectedMilestone.description && (
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Description</Text>
                      <Text style={styles.detailValue}>{selectedMilestone.description}</Text>
                    </View>
                  )}

                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Status</Text>
                    <View style={[styles.statusBadge, { backgroundColor: getStatusIcon(selectedMilestone.status).color + '20' }]}>
                      <Text style={[styles.statusText, { color: getStatusIcon(selectedMilestone.status).color }]}>
                        {selectedMilestone.status}
                      </Text>
                    </View>
                  </View>

                  {selectedMilestone.expectedDate && (
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Expected Date</Text>
                      <Text style={styles.detailValue}>
                        {new Date(selectedMilestone.expectedDate).toLocaleDateString()}
                      </Text>
                    </View>
                  )}

                  {selectedMilestone.actualDate && (
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Actual Date</Text>
                      <Text style={styles.detailValue}>
                        {new Date(selectedMilestone.actualDate).toLocaleDateString()}
                      </Text>
                    </View>
                  )}

                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Critical</Text>
                    <Text style={styles.detailValue}>
                      {selectedMilestone.isCritical ? 'Yes' : 'No'}
                    </Text>
                  </View>

                  {selectedMilestone.isDelayed && (
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Delay</Text>
                      <Text style={[styles.detailValue, styles.delayValue]}>
                        {selectedMilestone.delayDays} days
                      </Text>
                    </View>
                  )}
                </PremiumCard>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Add Event Modal */}
      <Modal
        visible={showAddEventModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowAddEventModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Custom Event</Text>
              <TouchableOpacity onPress={() => setShowAddEventModal(false)}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalBody}>
              <Input
                label="Event Name *"
                placeholder="Enter event name"
                value={newEvent.name}
                onChangeText={(text: string) => setNewEvent({ ...newEvent, name: text })}
              />

              <Input
                label="Description"
                placeholder="Enter description"
                value={newEvent.description}
                onChangeText={(text: string) => setNewEvent({ ...newEvent, description: text })}
                multiline
                numberOfLines={3}
              />

              <View style={styles.pickerSection}>
                <Text style={styles.pickerLabel}>Category *</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryPicker}>
                  {CATEGORY_OPTIONS.filter(c => c !== 'ALL').map((category) => (
                    <TouchableOpacity
                      key={category}
                      style={[
                        styles.categoryChip,
                        newEvent.category === category && styles.categoryChipActive,
                      ]}
                      onPress={() => setNewEvent({ ...newEvent, category })}
                    >
                      <Text
                        style={[
                          styles.categoryChipText,
                          newEvent.category === category && styles.categoryChipTextActive,
                        ]}
                      >
                        {category}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>

              <Input
                label="Expected Date"
                placeholder="YYYY-MM-DD"
                value={newEvent.expectedDate}
                onChangeText={(text: string) => setNewEvent({ ...newEvent, expectedDate: text })}
              />

              <View style={styles.toggleSection}>
                <Text style={styles.toggleLabel}>Mark as Critical</Text>
                <TouchableOpacity
                  style={[styles.toggle, newEvent.isCritical && styles.toggleActive]}
                  onPress={() => setNewEvent({ ...newEvent, isCritical: !newEvent.isCritical })}
                >
                  <View style={[styles.toggleThumb, newEvent.isCritical && styles.toggleThumbActive]} />
                </TouchableOpacity>
              </View>

              <Button
                title={createMutation.isPending ? 'Creating...' : 'Create Event'}
                onPress={handleAddEvent}
                disabled={createMutation.isPending}
                loading={createMutation.isPending}
                style={styles.createButton}
              />
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Filter Modal */}
      <Modal
        visible={showFilterModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowFilterModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Filter Events</Text>
              <TouchableOpacity onPress={() => setShowFilterModal(false)}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalBody}>
              <View style={styles.filterSection}>
                <Text style={styles.filterLabel}>Status</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterPicker}>
                  {STATUS_OPTIONS.map((status) => (
                    <TouchableOpacity
                      key={status}
                      style={[
                        styles.filterChip,
                        filters.status === status && styles.filterChipActive,
                      ]}
                      onPress={() => setFilters({ ...filters, status })}
                    >
                      <Text
                        style={[
                          styles.filterChipText,
                          filters.status === status && styles.filterChipTextActive,
                        ]}
                      >
                        {status}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>

              <View style={styles.filterSection}>
                <Text style={styles.filterLabel}>Category</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterPicker}>
                  {CATEGORY_OPTIONS.map((category) => (
                    <TouchableOpacity
                      key={category}
                      style={[
                        styles.filterChip,
                        filters.category === category && styles.filterChipActive,
                      ]}
                      onPress={() => setFilters({ ...filters, category })}
                    >
                      <Text
                        style={[
                          styles.filterChipText,
                          filters.category === category && styles.filterChipTextActive,
                        ]}
                      >
                        {category}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>

              <View style={styles.filterSection}>
                <Text style={styles.filterLabel}>Date From</Text>
                <TextInput
                  style={styles.dateInput}
                  placeholder="YYYY-MM-DD"
                  value={filters.dateFrom}
                  onChangeText={(text: string) => setFilters({ ...filters, dateFrom: text })}
                />
              </View>

              <View style={styles.filterSection}>
                <Text style={styles.filterLabel}>Date To</Text>
                <TextInput
                  style={styles.dateInput}
                  placeholder="YYYY-MM-DD"
                  value={filters.dateTo}
                  onChangeText={(text: string) => setFilters({ ...filters, dateTo: text })}
                />
              </View>

              <View style={styles.filterActions}>
                <Button
                  title="Clear All"
                  onPress={() => setFilters({ status: 'ALL', category: 'ALL', dateFrom: '', dateTo: '' })}
                  variant="secondary"
                  style={styles.filterButton}
                />
                <Button
                  title="Apply Filters"
                  onPress={() => setShowFilterModal(false)}
                  style={styles.filterButton}
                />
              </View>
            </ScrollView>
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
  scrollView: {
    flex: 1,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerActions: {
    flexDirection: 'row',
    padding: spacing.base,
    backgroundColor: colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
    gap: spacing.sm,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.sm,
    backgroundColor: colors.background.secondary,
    borderRadius: 8,
    gap: spacing.xs,
    position: 'relative',
  },
  actionButtonActive: {
    backgroundColor: colors.primary.DEFAULT + '15',
  },
  actionButtonText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    fontWeight: typography.fontWeight.medium,
  },
  actionButtonTextActive: {
    color: colors.primary.DEFAULT,
  },
  filterBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.status.error,
  },
  progressSection: {
    backgroundColor: colors.background.primary,
    padding: spacing.xl,
    marginBottom: spacing.sm,
    ...shadows.sm,
  },
  progressTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    marginBottom: spacing.base,
  },
  progressBar: {
    height: 8,
    backgroundColor: colors.background.secondary,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: spacing.sm,
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.status.success,
    borderRadius: 4,
  },
  progressText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    textAlign: 'center',
  },
  filterInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.base,
    backgroundColor: colors.background.primary,
    marginBottom: spacing.sm,
  },
  filterInfoText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  clearFiltersText: {
    fontSize: typography.fontSize.sm,
    color: colors.primary.DEFAULT,
    fontWeight: typography.fontWeight.semibold,
  },
  milestonesSection: {
    backgroundColor: colors.background.primary,
    padding: spacing.xl,
    ...shadows.sm,
  },
  sectionTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    marginBottom: spacing.xl,
  },
  emptyState: {
    alignItems: 'center',
    padding: spacing.xl * 2,
  },
  emptyText: {
    fontSize: typography.fontSize.md,
    color: colors.text.secondary,
    marginTop: spacing.base,
  },
  emptySubtext: {
    fontSize: typography.fontSize.sm,
    color: colors.text.tertiary,
    marginTop: spacing.xs,
  },
  milestoneContainer: {
    flexDirection: 'row',
    marginBottom: spacing.xl,
    alignItems: 'flex-start',
  },
  milestoneLine: {
    width: 40,
    alignItems: 'center',
    position: 'relative',
  },
  connectorLine: {
    position: 'absolute',
    top: 32,
    left: 19,
    width: 2,
    height: '100%',
    backgroundColor: colors.border.light,
  },
  milestoneIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.background.secondary,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
  },
  criticalIcon: {
    backgroundColor: colors.status.warning + '30',
    borderWidth: 2,
    borderColor: colors.status.warning,
  },
  milestoneContent: {
    flex: 1,
    marginLeft: spacing.base,
    paddingBottom: spacing.base,
  },
  milestoneHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
    gap: spacing.xs,
  },
  milestoneTitle: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    flex: 1,
  },
  criticalBadge: {
    backgroundColor: colors.status.warning + '20',
    paddingHorizontal: spacing.xs,
    paddingVertical: 2,
    borderRadius: 6,
  },
  criticalText: {
    fontSize: typography.fontSize.xs,
    color: colors.status.warning,
    fontWeight: typography.fontWeight.semibold,
  },
  milestoneDescription: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  milestoneDates: {
    gap: spacing.xs,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  dateText: {
    fontSize: typography.fontSize.xs,
    color: colors.text.secondary,
  },
  delayBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  delayText: {
    fontSize: typography.fontSize.xs,
    color: colors.status.error,
    fontWeight: typography.fontWeight.semibold,
  },
  error: {
    color: colors.status.error,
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
    ...shadows.lg,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.xl,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  modalTitle: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  modalBody: {
    padding: spacing.xl,
  },
  detailRow: {
    marginBottom: spacing.base,
  },
  detailLabel: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  detailValue: {
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
  },
  statusBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  statusText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
  },
  delayValue: {
    color: colors.status.error,
    fontWeight: typography.fontWeight.semibold,
  },
  pickerSection: {
    marginBottom: spacing.base,
  },
  pickerLabel: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    marginBottom: spacing.sm,
  },
  categoryPicker: {
    marginBottom: spacing.base,
  },
  categoryChip: {
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    borderRadius: 20,
    backgroundColor: colors.background.secondary,
    marginRight: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  categoryChipActive: {
    backgroundColor: colors.primary.DEFAULT,
    borderColor: colors.primary.DEFAULT,
  },
  categoryChipText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  categoryChipTextActive: {
    color: colors.background.primary,
    fontWeight: typography.fontWeight.semibold,
  },
  toggleSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.base,
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    marginBottom: spacing.base,
  },
  toggleLabel: {
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
  },
  toggle: {
    width: 50,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.border.light,
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  toggleActive: {
    backgroundColor: colors.primary.DEFAULT,
  },
  toggleThumb: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.background.primary,
    alignSelf: 'flex-start',
  },
  toggleThumbActive: {
    alignSelf: 'flex-end',
  },
  createButton: {
    marginTop: spacing.base,
  },
  filterSection: {
    marginBottom: spacing.xl,
  },
  filterLabel: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    marginBottom: spacing.sm,
  },
  filterPicker: {
    marginBottom: spacing.base,
  },
  filterChip: {
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    borderRadius: 20,
    backgroundColor: colors.background.secondary,
    marginRight: spacing.sm,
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
    color: colors.background.primary,
    fontWeight: typography.fontWeight.semibold,
  },
  dateInput: {
    padding: spacing.base,
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border.light,
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
  },
  filterActions: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.base,
  },
  filterButton: {
    flex: 1,
  },
});
