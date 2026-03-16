/**
 * Hospital App - Bookings Screen (Enhanced)
 */

import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl, Modal, ScrollView, TextInput, Alert, ActivityIndicator } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { bookingsService, Booking, CreateBookingData, Conflict } from '../../services/api/bookings';
import { Ionicons } from '@expo/vector-icons';
import { useState, useMemo } from 'react';
import { colors, spacing, typography, shadows } from '../../theme';
import { Button, Input } from '@medical-tourism-project/mobile-shared';
import { PremiumCard } from '../../components/PremiumCard';

type ViewMode = 'list' | 'calendar';

const RESOURCE_TYPES = ['OPERATING_ROOM', 'CONSULTATION_ROOM', 'ICU', 'WARD', 'DIAGNOSTIC', 'OTHER'];
const STATUS_OPTIONS = ['all', 'CONFIRMED', 'PENDING', 'COMPLETED', 'CANCELLED'];

// Simple calendar helper functions
const getDaysInMonth = (date: Date) => {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
};

const getFirstDayOfMonth = (date: Date) => {
  return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
};

const formatDate = (date: Date) => {
  return date.toISOString().split('T')[0];
};

export default function BookingsScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [refreshing, setRefreshing] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [conflicts, setConflicts] = useState<Conflict[]>([]);
  const [checkingConflicts, setCheckingConflicts] = useState(false);

  const [newBooking, setNewBooking] = useState<Partial<CreateBookingData>>({
    resourceType: 'OPERATING_ROOM',
    bookingDate: formatDate(new Date()),
    startTime: '09:00',
    endTime: '10:00',
  });

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['hospital-bookings', statusFilter],
    queryFn: () => bookingsService.getAll({ status: statusFilter !== 'all' ? statusFilter : undefined }),
  });

  const createMutation = useMutation({
    mutationFn: (data: CreateBookingData) => bookingsService.create(data),
    onSuccess: (response) => {
      if (response.conflicts && response.conflicts.length > 0) {
        setConflicts(response.conflicts);
        Alert.alert(
          'Conflicts Detected',
          `Found ${response.conflicts.length} conflict(s). Do you want to proceed anyway?`,
          [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Proceed',
              onPress: () => {
                createMutation.mutate({ ...newBooking as CreateBookingData, forceBooking: true });
              },
            },
          ]
        );
      } else {
        queryClient.invalidateQueries({ queryKey: ['hospital-bookings'] });
        setShowCreateModal(false);
        setNewBooking({
          resourceType: 'OPERATING_ROOM',
          bookingDate: formatDate(new Date()),
          startTime: '09:00',
          endTime: '10:00',
        });
        Alert.alert('Success', 'Booking created successfully');
      }
    },
    onError: (error: any) => {
      Alert.alert('Error', error.message || 'Failed to create booking');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<CreateBookingData> }) =>
      bookingsService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hospital-bookings'] });
      setShowEditModal(false);
      setSelectedBooking(null);
      Alert.alert('Success', 'Booking updated successfully');
    },
    onError: (error: any) => {
      Alert.alert('Error', error.message || 'Failed to update booking');
    },
  });

  const cancelMutation = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason?: string }) =>
      bookingsService.cancel(id, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hospital-bookings'] });
      setShowCancelModal(false);
      setSelectedBooking(null);
      Alert.alert('Success', 'Booking cancelled successfully');
    },
    onError: (error: any) => {
      Alert.alert('Error', error.message || 'Failed to cancel booking');
    },
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const handleCheckConflicts = async () => {
    if (!newBooking.bookingDate || !newBooking.startTime || !newBooking.endTime || !newBooking.resourceType) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    setCheckingConflicts(true);
    try {
      const response = await bookingsService.checkConflicts(newBooking as CreateBookingData);
      setConflicts(response.conflicts);
      if (response.conflicts.length > 0) {
        Alert.alert(
          'Conflicts Detected',
          `Found ${response.conflicts.length} conflict(s). Please review before creating the booking.`
        );
      } else {
        Alert.alert('No Conflicts', 'This time slot is available.');
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to check conflicts');
    } finally {
      setCheckingConflicts(false);
    }
  };

  const handleCreateBooking = () => {
    if (!newBooking.bookingDate || !newBooking.startTime || !newBooking.endTime || !newBooking.resourceType) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    createMutation.mutate(newBooking as CreateBookingData);
  };

  // Calendar view data
  const calendarData = useMemo(() => {
    const daysInMonth = getDaysInMonth(selectedDate);
    const firstDay = getFirstDayOfMonth(selectedDate);
    const days: (Date | null)[] = [];

    // Add empty cells for days before the first day of the month
    for (let i = 0; i < firstDay; i++) {
      days.push(null);
    }

    // Add all days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(selectedDate.getFullYear(), selectedDate.getMonth(), day));
    }

    return days;
  }, [selectedDate]);

  // Get bookings for a specific date
  const getBookingsForDate = (date: Date | null) => {
    if (!date || !data?.bookings) return [];
    const dateStr = formatDate(date);
    return data.bookings.filter(
      (booking) => formatDate(new Date(booking.bookingDate)) === dateStr
    );
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    setSelectedDate(
      new Date(selectedDate.getFullYear(), selectedDate.getMonth() + (direction === 'next' ? 1 : -1), 1)
    );
  };

  const renderBooking = ({ item }: { item: Booking }) => (
    <TouchableOpacity
      style={styles.bookingCard}
      onPress={() => {
        setSelectedBooking(item);
        setShowDetailsModal(true);
      }}
    >
      <View style={styles.bookingHeader}>
        <View style={styles.bookingInfo}>
          <Text style={styles.bookingDate}>
            {new Date(item.bookingDate).toLocaleDateString()}
          </Text>
          <Text style={styles.bookingTime}>
            {item.startTime} - {item.endTime}
          </Text>
          {item.surgeon && (
            <Text style={styles.surgeonName}>{item.surgeon.name}</Text>
          )}
          {item.case && (
            <Text style={styles.caseInfo}>
              {item.case.treatmentType} - {item.case.patient?.name}
            </Text>
          )}
          {item.resourceName && (
            <Text style={styles.resourceName}>{item.resourceName}</Text>
          )}
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
          <Text style={styles.statusText}>{item.status}</Text>
        </View>
      </View>
      <View style={styles.bookingFooter}>
        <Text style={styles.resourceType}>{item.resourceType}</Text>
        {item.conflicts && item.conflicts.length > 0 && (
          <View style={styles.conflictBadge}>
            <Ionicons name="warning" size={14} color={colors.status.error} />
            <Text style={styles.conflictText}>{item.conflicts.length} conflict(s)</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );

  const renderCalendarDay = (date: Date | null, index: number) => {
    if (!date) {
      return <View key={index} style={styles.calendarDayEmpty} />;
    }

    const dayBookings = getBookingsForDate(date);
    const isToday = formatDate(date) === formatDate(new Date());
    const isSelected = formatDate(date) === formatDate(selectedDate);

    return (
      <TouchableOpacity
        key={index}
        style={[
          styles.calendarDay,
          isToday && styles.calendarDayToday,
          isSelected && styles.calendarDaySelected,
        ]}
        onPress={() => setSelectedDate(date)}
      >
        <Text
          style={[
            styles.calendarDayText,
            isToday && styles.calendarDayTextToday,
            isSelected && styles.calendarDayTextSelected,
          ]}
        >
          {date.getDate()}
        </Text>
        {dayBookings.length > 0 && (
          <View style={styles.calendarDayIndicator}>
            <View style={[styles.calendarDot, { backgroundColor: getStatusColor(dayBookings[0].status) }]} />
            {dayBookings.length > 1 && (
              <Text style={styles.calendarDayCount}>+{dayBookings.length - 1}</Text>
            )}
          </View>
        )}
      </TouchableOpacity>
    );
  };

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
        <Text style={styles.error}>Error loading bookings</Text>
        <TouchableOpacity onPress={() => refetch()} style={styles.retryButton}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header Actions */}
      <View style={styles.headerActions}>
        <View style={styles.viewToggle}>
          <TouchableOpacity
            style={[styles.viewToggleButton, viewMode === 'list' && styles.viewToggleButtonActive]}
            onPress={() => setViewMode('list')}
          >
            <Ionicons
              name="list"
              size={20}
              color={viewMode === 'list' ? colors.background.primary : colors.text.secondary}
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.viewToggleButton, viewMode === 'calendar' && styles.viewToggleButtonActive]}
            onPress={() => setViewMode('calendar')}
          >
            <Ionicons
              name="calendar"
              size={20}
              color={viewMode === 'calendar' ? colors.background.primary : colors.text.secondary}
            />
          </TouchableOpacity>
        </View>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => setShowCreateModal(true)}
        >
          <Ionicons name="add-circle" size={24} color={colors.primary.DEFAULT} />
          <Text style={styles.addButtonText}>New Booking</Text>
        </TouchableOpacity>
      </View>

      {/* Status Filters */}
      <View style={styles.filters}>
        {STATUS_OPTIONS.map((status) => (
          <TouchableOpacity
            key={status}
            style={[styles.filterButton, statusFilter === status && styles.filterButtonActive]}
            onPress={() => setStatusFilter(status)}
          >
            <Text
              style={[styles.filterText, statusFilter === status && styles.filterTextActive]}
            >
              {status === 'all' ? 'All' : status}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Calendar View */}
      {viewMode === 'calendar' && (
        <View style={styles.calendarContainer}>
          <View style={styles.calendarHeader}>
            <TouchableOpacity onPress={() => navigateMonth('prev')}>
              <Ionicons name="chevron-back" size={24} color={colors.text.primary} />
            </TouchableOpacity>
            <Text style={styles.calendarMonth}>
              {selectedDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </Text>
            <TouchableOpacity onPress={() => navigateMonth('next')}>
              <Ionicons name="chevron-forward" size={24} color={colors.text.primary} />
            </TouchableOpacity>
          </View>
          <View style={styles.calendarWeekDays}>
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
              <Text key={day} style={styles.calendarWeekDay}>
                {day}
              </Text>
            ))}
          </View>
          <View style={styles.calendarGrid}>
            {calendarData.map((date, index) => renderCalendarDay(date, index))}
          </View>
          <View style={styles.selectedDateBookings}>
            <Text style={styles.selectedDateTitle}>
              Bookings for {selectedDate.toLocaleDateString()}
            </Text>
            <FlatList
              data={getBookingsForDate(selectedDate)}
              renderItem={renderBooking}
              keyExtractor={(item) => item.id}
              ListEmptyComponent={
                <Text style={styles.emptyText}>No bookings for this date</Text>
              }
            />
          </View>
        </View>
      )}

      {/* List View */}
      {viewMode === 'list' && (
        <FlatList
          data={data?.bookings || []}
          renderItem={renderBooking}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Ionicons name="calendar-outline" size={64} color={colors.text.tertiary} />
              <Text style={styles.emptyText}>No bookings found</Text>
            </View>
          }
        />
      )}

      {/* Booking Details Modal */}
      <Modal
        visible={showDetailsModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowDetailsModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Booking Details</Text>
              <TouchableOpacity onPress={() => setShowDetailsModal(false)}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalBody}>
              {selectedBooking && (
                <PremiumCard>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Date</Text>
                    <Text style={styles.detailValue}>
                      {new Date(selectedBooking.bookingDate).toLocaleDateString()}
                    </Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Time</Text>
                    <Text style={styles.detailValue}>
                      {selectedBooking.startTime} - {selectedBooking.endTime}
                    </Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Resource Type</Text>
                    <Text style={styles.detailValue}>{selectedBooking.resourceType}</Text>
                  </View>
                  {selectedBooking.resourceName && (
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Resource Name</Text>
                      <Text style={styles.detailValue}>{selectedBooking.resourceName}</Text>
                    </View>
                  )}
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Status</Text>
                    <View
                      style={[
                        styles.statusBadge,
                        { backgroundColor: getStatusColor(selectedBooking.status) },
                      ]}
                    >
                      <Text style={styles.statusText}>{selectedBooking.status}</Text>
                    </View>
                  </View>
                  {selectedBooking.surgeon && (
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Surgeon</Text>
                      <Text style={styles.detailValue}>{selectedBooking.surgeon.name}</Text>
                    </View>
                  )}
                  {selectedBooking.case && (
                    <>
                      <View style={styles.detailRow}>
                        <Text style={styles.detailLabel}>Case</Text>
                        <Text style={styles.detailValue}>{selectedBooking.case.treatmentType}</Text>
                      </View>
                      {selectedBooking.case.patient && (
                        <View style={styles.detailRow}>
                          <Text style={styles.detailLabel}>Patient</Text>
                          <Text style={styles.detailValue}>{selectedBooking.case.patient.name}</Text>
                        </View>
                      )}
                    </>
                  )}
                  {selectedBooking.notes && (
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Notes</Text>
                      <Text style={styles.detailValue}>{selectedBooking.notes}</Text>
                    </View>
                  )}
                  {selectedBooking.conflicts && selectedBooking.conflicts.length > 0 && (
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Conflicts</Text>
                      {selectedBooking.conflicts.map((conflict, index) => (
                        <View key={index} style={styles.conflictItem}>
                          <Ionicons name="warning" size={16} color={colors.status.error} />
                          <Text style={styles.conflictMessage}>{conflict.message}</Text>
                        </View>
                      ))}
                    </View>
                  )}
                </PremiumCard>
              )}
            </ScrollView>
            <View style={styles.modalActions}>
              {selectedBooking && selectedBooking.status !== 'CANCELLED' && (
                <>
                  <Button
                    title="Edit"
                    onPress={() => {
                      setShowDetailsModal(false);
                      setShowEditModal(true);
                    }}
                    variant="secondary"
                    style={styles.modalActionButton}
                  />
                  <Button
                    title="Cancel Booking"
                    onPress={() => {
                      setShowDetailsModal(false);
                      setShowCancelModal(true);
                    }}
                    style={StyleSheet.flatten([styles.modalActionButton, styles.cancelButton]) as any}
                  />
                </>
              )}
            </View>
          </View>
        </View>
      </Modal>

      {/* Create Booking Modal */}
      <Modal
        visible={showCreateModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowCreateModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Create Booking</Text>
              <TouchableOpacity onPress={() => setShowCreateModal(false)}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalBody}>
              <View style={styles.pickerSection}>
                <Text style={styles.pickerLabel}>Resource Type *</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.resourcePicker}>
                  {RESOURCE_TYPES.map((type) => (
                    <TouchableOpacity
                      key={type}
                      style={[
                        styles.resourceChip,
                        newBooking.resourceType === type && styles.resourceChipActive,
                      ]}
                      onPress={() => setNewBooking({ ...newBooking, resourceType: type })}
                    >
                      <Text
                        style={[
                          styles.resourceChipText,
                          newBooking.resourceType === type && styles.resourceChipTextActive,
                        ]}
                      >
                        {type.replace('_', ' ')}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>

              <Input
                label="Resource Name"
                placeholder="e.g., OR-1, Consultation Room A"
                value={newBooking.resourceName || ''}
                onChangeText={(text: string) => setNewBooking({ ...newBooking, resourceName: text })}
              />

              <Input
                label="Booking Date *"
                placeholder="YYYY-MM-DD"
                value={newBooking.bookingDate || ''}
                onChangeText={(text: string) => setNewBooking({ ...newBooking, bookingDate: text })}
              />

              <View style={styles.timeRow}>
                <View style={styles.timeInput}>
                  <Input
                    label="Start Time *"
                    placeholder="HH:MM"
                    value={newBooking.startTime || ''}
                    onChangeText={(text: string) => setNewBooking({ ...newBooking, startTime: text })}
                  />
                </View>
                <View style={styles.timeInput}>
                  <Input
                    label="End Time *"
                    placeholder="HH:MM"
                    value={newBooking.endTime || ''}
                    onChangeText={(text: string) => setNewBooking({ ...newBooking, endTime: text })}
                  />
                </View>
              </View>

              <Input
                label="Case ID (Optional)"
                placeholder="Case ID"
                value={newBooking.caseId || ''}
                onChangeText={(text: string) => setNewBooking({ ...newBooking, caseId: text })}
              />

              <Input
                label="Surgeon ID (Optional)"
                placeholder="Surgeon ID"
                value={newBooking.surgeonId || ''}
                onChangeText={(text: string) => setNewBooking({ ...newBooking, surgeonId: text })}
              />

              <Input
                label="Notes"
                placeholder="Additional notes..."
                value={newBooking.notes || ''}
                onChangeText={(text: string) => setNewBooking({ ...newBooking, notes: text })}
                multiline
                numberOfLines={3}
              />

              {conflicts.length > 0 && (
                <View style={styles.conflictsSection}>
                  <Text style={styles.conflictsTitle}>Conflicts Detected:</Text>
                  {conflicts.map((conflict, index) => (
                    <View key={index} style={styles.conflictItem}>
                      <Ionicons name="warning" size={16} color={colors.status.error} />
                      <Text style={styles.conflictMessage}>{conflict.message}</Text>
                    </View>
                  ))}
                </View>
              )}

              <View style={styles.actionButtons}>
                <Button
                  title="Check Conflicts"
                  onPress={handleCheckConflicts}
                  variant="secondary"
                  loading={checkingConflicts}
                  style={styles.actionButton}
                />
                <Button
                  title={createMutation.isPending ? 'Creating...' : 'Create Booking'}
                  onPress={handleCreateBooking}
                  disabled={createMutation.isPending}
                  loading={createMutation.isPending}
                  style={styles.actionButton}
                />
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Edit Booking Modal */}
      <Modal
        visible={showEditModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowEditModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Edit Booking</Text>
              <TouchableOpacity onPress={() => setShowEditModal(false)}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalBody}>
              {selectedBooking && (
                <>
                  <Input
                    label="Start Time"
                    placeholder="HH:MM"
                    value={selectedBooking.startTime}
                    onChangeText={(text: string) =>
                      setSelectedBooking({ ...selectedBooking, startTime: text })
                    }
                  />
                  <Input
                    label="End Time"
                    placeholder="HH:MM"
                    value={selectedBooking.endTime}
                    onChangeText={(text: string) =>
                      setSelectedBooking({ ...selectedBooking, endTime: text })
                    }
                  />
                  <Input
                    label="Notes"
                    placeholder="Additional notes..."
                    value={selectedBooking.notes || ''}
                    onChangeText={(text: string) =>
                      setSelectedBooking({ ...selectedBooking, notes: text })
                    }
                    multiline
                    numberOfLines={3}
                  />
                  <Button
                    title={updateMutation.isPending ? 'Updating...' : 'Update Booking'}
                    onPress={() => {
                      if (selectedBooking) {
                        updateMutation.mutate({
                          id: selectedBooking.id,
                          data: {
                            startTime: selectedBooking.startTime,
                            endTime: selectedBooking.endTime,
                            notes: selectedBooking.notes,
                          },
                        });
                      }
                    }}
                    disabled={updateMutation.isPending}
                    loading={updateMutation.isPending}
                  />
                </>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Cancel Booking Modal */}
      <Modal
        visible={showCancelModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowCancelModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Cancel Booking</Text>
              <TouchableOpacity onPress={() => setShowCancelModal(false)}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            <View style={styles.modalBody}>
              <Text style={styles.cancelText}>
                Are you sure you want to cancel this booking?
              </Text>
              <Input
                label="Cancellation Reason (Optional)"
                placeholder="Enter reason for cancellation..."
                multiline
                numberOfLines={3}
              />
              <View style={styles.cancelActions}>
                <Button
                  title="No, Keep Booking"
                  onPress={() => setShowCancelModal(false)}
                  variant="secondary"
                  style={styles.cancelActionButton}
                />
                <Button
                  title={cancelMutation.isPending ? 'Cancelling...' : 'Yes, Cancel'}
                  onPress={() => {
                    if (selectedBooking) {
                      cancelMutation.mutate({ id: selectedBooking.id });
                    }
                  }}
                  disabled={cancelMutation.isPending}
                  loading={cancelMutation.isPending}
                  style={StyleSheet.flatten([styles.cancelActionButton, styles.cancelConfirmButton]) as any}
                />
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

function getStatusColor(status: string): string {
  const statusColors: Record<string, string> = {
    CONFIRMED: colors.status.success,
    PENDING: colors.status.warning,
    COMPLETED: colors.text.secondary,
    CANCELLED: colors.status.error,
  };
  return statusColors[status] || colors.text.secondary;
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
  headerActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.base,
    backgroundColor: colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  viewToggle: {
    flexDirection: 'row',
    backgroundColor: colors.background.secondary,
    borderRadius: 8,
    padding: 2,
  },
  viewToggleButton: {
    padding: spacing.sm,
    borderRadius: 6,
  },
  viewToggleButtonActive: {
    backgroundColor: colors.primary.DEFAULT,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  addButtonText: {
    fontSize: typography.fontSize.sm,
    color: colors.primary.DEFAULT,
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
  bookingCard: {
    backgroundColor: colors.background.primary,
    padding: spacing.base,
    borderRadius: 16,
    marginBottom: spacing.base,
    borderWidth: 1,
    borderColor: colors.border.light,
    ...shadows.md,
  },
  bookingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  bookingInfo: {
    flex: 1,
  },
  bookingDate: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  bookingTime: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  surgeonName: {
    fontSize: typography.fontSize.sm,
    color: colors.primary.DEFAULT,
    fontWeight: typography.fontWeight.medium,
    marginBottom: spacing.xs,
  },
  caseInfo: {
    fontSize: typography.fontSize.sm,
    color: colors.text.tertiary,
    marginBottom: spacing.xs,
  },
  resourceName: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    fontStyle: 'italic',
  },
  bookingFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  resourceType: {
    fontSize: typography.fontSize.sm,
    color: colors.text.tertiary,
    fontStyle: 'italic',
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
  conflictBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.xs,
    paddingVertical: 2,
    backgroundColor: colors.status.error + '20',
    borderRadius: 8,
  },
  conflictText: {
    fontSize: typography.fontSize.xs,
    color: colors.status.error,
    fontWeight: typography.fontWeight.semibold,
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
  // Calendar styles
  calendarContainer: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  calendarHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.base,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  calendarMonth: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  calendarWeekDays: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  calendarWeekDay: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.secondary,
    width: 40,
    textAlign: 'center',
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: spacing.sm,
  },
  calendarDay: {
    width: '14.28%',
    aspectRatio: 1,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
    margin: 2,
  },
  calendarDayEmpty: {
    width: '14.28%',
    aspectRatio: 1,
    margin: 2,
  },
  calendarDayToday: {
    backgroundColor: colors.primary.DEFAULT + '20',
    borderWidth: 2,
    borderColor: colors.primary.DEFAULT,
  },
  calendarDaySelected: {
    backgroundColor: colors.primary.DEFAULT,
  },
  calendarDayText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.primary,
  },
  calendarDayTextToday: {
    fontWeight: typography.fontWeight.bold,
    color: colors.primary.DEFAULT,
  },
  calendarDayTextSelected: {
    color: colors.background.primary,
    fontWeight: typography.fontWeight.bold,
  },
  calendarDayIndicator: {
    position: 'absolute',
    bottom: 2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  calendarDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  calendarDayCount: {
    fontSize: 8,
    color: colors.text.secondary,
  },
  selectedDateBookings: {
    flex: 1,
    padding: spacing.base,
  },
  selectedDateTitle: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    marginBottom: spacing.base,
  },
  // Modal styles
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
  modalActions: {
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.xl,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
  },
  modalActionButton: {
    flex: 1,
  },
  cancelButton: {
    backgroundColor: colors.status.error,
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
  conflictItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.xs,
    padding: spacing.sm,
    backgroundColor: colors.status.error + '10',
    borderRadius: 8,
  },
  conflictMessage: {
    fontSize: typography.fontSize.sm,
    color: colors.status.error,
    flex: 1,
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
  resourcePicker: {
    marginBottom: spacing.base,
  },
  resourceChip: {
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    borderRadius: 20,
    backgroundColor: colors.background.secondary,
    marginRight: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  resourceChipActive: {
    backgroundColor: colors.primary.DEFAULT,
    borderColor: colors.primary.DEFAULT,
  },
  resourceChipText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  resourceChipTextActive: {
    color: colors.background.primary,
    fontWeight: typography.fontWeight.semibold,
  },
  timeRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  timeInput: {
    flex: 1,
  },
  conflictsSection: {
    marginTop: spacing.base,
    padding: spacing.base,
    backgroundColor: colors.status.error + '10',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.status.error + '30',
  },
  conflictsTitle: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.semibold,
    color: colors.status.error,
    marginBottom: spacing.sm,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.base,
  },
  actionButton: {
    flex: 1,
  },
  cancelText: {
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
    marginBottom: spacing.base,
  },
  cancelActions: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.base,
  },
  cancelActionButton: {
    flex: 1,
  },
  cancelConfirmButton: {
    backgroundColor: colors.status.error,
  },
});
