/**
 * Hospital App - Availability Management Screen
 * Enhanced with calendar view, add/edit, bulk management, filters, and templates
 */

import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Modal,
  ScrollView,
  TextInput,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { availabilityService } from '../../services/api/availability';
import { doctorsService } from '../../services/api/doctors';
import { surgeonsService } from '../../services/api/surgeons';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { colors, spacing, typography, shadows } from '../../theme';
import AvailabilityCalendar from '../../components/AvailabilityCalendar';

// Resource types
const RESOURCE_TYPES = [
  'OPERATING_ROOM',
  'CONSULTATION_ROOM',
  'ICU_BED',
  'WARD_BED',
  'DIAGNOSTIC_EQUIPMENT',
  'RECOVERY_ROOM',
  'OTHER',
];

// Availability templates
const AVAILABILITY_TEMPLATES = [
  {
    id: 'weekday_morning',
    name: 'Weekday Morning',
    days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    startTime: '09:00',
    endTime: '12:00',
  },
  {
    id: 'weekday_afternoon',
    name: 'Weekday Afternoon',
    days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    startTime: '14:00',
    endTime: '17:00',
  },
  {
    id: 'weekend',
    name: 'Weekend',
    days: ['Saturday', 'Sunday'],
    startTime: '10:00',
    endTime: '14:00',
  },
  {
    id: 'full_day',
    name: 'Full Day',
    days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    startTime: '09:00',
    endTime: '18:00',
  },
];

export default function AvailabilityScreen() {
  const [refreshing, setRefreshing] = useState(false);
  const [viewMode, setViewMode] = useState<'list' | 'month' | 'week' | 'day'>('list');
  const [calendarView, setCalendarView] = useState<'month' | 'week' | 'day'>('month');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [selectedAvailability, setSelectedAvailability] = useState<any>(null);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [resourceTypeFilter, setResourceTypeFilter] = useState<string | null>(null);
  const [surgeonFilter, setSurgeonFilter] = useState<string | null>(null);
  const [doctorFilter, setDoctorFilter] = useState<string | null>(null);
  const [availabilityFilter, setAvailabilityFilter] = useState<boolean | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    resourceType: 'OPERATING_ROOM',
    date: new Date().toISOString().split('T')[0],
    startTime: '09:00',
    endTime: '17:00',
    surgeonId: '',
    doctorId: '',
    isAvailable: true,
  });

  const queryClient = useQueryClient();

  // Fetch availability with filters
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: [
      'hospital-availability',
      resourceTypeFilter,
      surgeonFilter,
      doctorFilter,
      availabilityFilter,
    ],
    queryFn: () =>
      availabilityService.getAll({
        resourceType: resourceTypeFilter || undefined,
        surgeonId: surgeonFilter || undefined,
        doctorId: doctorFilter || undefined,
        isAvailable: availabilityFilter !== null ? availabilityFilter : undefined,
      }),
  });

  // Fetch doctors and surgeons for filters
  const { data: doctorsData } = useQuery({
    queryKey: ['hospital-doctors'],
    queryFn: () => doctorsService.getAll(),
  });

  const { data: surgeonsData } = useQuery({
    queryKey: ['hospital-surgeons'],
    queryFn: () => surgeonsService.getAll(),
  });

  const createMutation = useMutation({
    mutationFn: availabilityService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hospital-availability'] });
      setShowAddModal(false);
      resetForm();
      Alert.alert('Success', 'Availability created successfully');
    },
    onError: (error: any) => {
      Alert.alert('Error', error.response?.data?.error || 'Failed to create availability');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => availabilityService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hospital-availability'] });
      setShowEditModal(false);
      setSelectedAvailability(null);
      Alert.alert('Success', 'Availability updated successfully');
    },
    onError: (error: any) => {
      Alert.alert('Error', error.response?.data?.error || 'Failed to update availability');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: availabilityService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hospital-availability'] });
      Alert.alert('Success', 'Availability deleted successfully');
    },
    onError: (error: any) => {
      Alert.alert('Error', error.response?.data?.error || 'Failed to delete availability');
    },
  });

  const bulkCreateMutation = useMutation({
    mutationFn: availabilityService.bulkCreate,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hospital-availability'] });
      setShowBulkModal(false);
      resetForm();
      Alert.alert('Success', 'Bulk availability created successfully');
    },
    onError: (error: any) => {
      Alert.alert('Error', error.response?.data?.error || 'Failed to create bulk availability');
    },
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const resetForm = () => {
    setFormData({
      resourceType: 'OPERATING_ROOM',
      date: new Date().toISOString().split('T')[0],
      startTime: '09:00',
      endTime: '17:00',
      surgeonId: '',
      doctorId: '',
      isAvailable: true,
    });
  };

  const handleAdd = () => {
    resetForm();
    setShowAddModal(true);
  };

  const handleEdit = (item: any) => {
    setSelectedAvailability(item);
    setFormData({
      resourceType: item.resourceType,
      date: item.date,
      startTime: item.startTime,
      endTime: item.endTime,
      surgeonId: item.surgeon?.id || '',
      doctorId: '',
      isAvailable: item.isAvailable,
    });
    setShowEditModal(true);
  };

  const handleDelete = (id: string) => {
    Alert.alert('Delete Availability', 'Are you sure you want to delete this availability?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => deleteMutation.mutate(id),
      },
    ]);
  };

  const handleSubmit = () => {
    if (!formData.date || !formData.startTime || !formData.endTime) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    const submitData = {
      resourceType: formData.resourceType,
      date: formData.date,
      startTime: formData.startTime,
      endTime: formData.endTime,
      surgeonId: formData.surgeonId || undefined,
      doctorId: formData.doctorId || undefined,
      isAvailable: formData.isAvailable,
    };

    if (showEditModal && selectedAvailability) {
      updateMutation.mutate({ id: selectedAvailability.id, data: submitData });
    } else {
      createMutation.mutate(submitData);
    }
  };

  const handleBulkSubmit = () => {
    if (!formData.startTime || !formData.endTime) {
      Alert.alert('Error', 'Please fill in time fields');
      return;
    }

    // Generate dates for next 30 days
    const dates: string[] = [];
    const today = new Date();
    for (let i = 0; i < 30; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      dates.push(date.toISOString().split('T')[0]);
    }

    bulkCreateMutation.mutate({
      resourceType: formData.resourceType,
      dates,
      startTime: formData.startTime,
      endTime: formData.endTime,
      surgeonId: formData.surgeonId || undefined,
      doctorId: formData.doctorId || undefined,
      isAvailable: formData.isAvailable,
    });
  };

  const applyTemplate = (template: typeof AVAILABILITY_TEMPLATES[0]) => {
    // Convert day names to dates for next week
    const dates: string[] = [];
    const today = new Date();
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

    for (let i = 0; i < 14; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      const dayName = dayNames[date.getDay()];
      if (template.days.includes(dayName)) {
        dates.push(date.toISOString().split('T')[0]);
      }
    }

    bulkCreateMutation.mutate({
      resourceType: formData.resourceType,
      dates,
      startTime: template.startTime,
      endTime: template.endTime,
      surgeonId: formData.surgeonId || undefined,
      doctorId: formData.doctorId || undefined,
      isAvailable: true,
    });

    setShowTemplateModal(false);
  };

  // Calendar view helpers
  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days = [];
    // Empty cells for days before month starts
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    // Days of the month
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(year, month, i));
    }
    return days;
  };

  const getAvailabilityForDate = (date: Date) => {
    if (!data?.availabilities) return [];
    const dateStr = date.toISOString().split('T')[0];
    return data.availabilities.filter((a) => a.date === dateStr);
  };

  const renderCalendar = () => {
    const days = getDaysInMonth(selectedDate);
    const monthName = selectedDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

    return (
      <View style={styles.calendarContainer}>
        <View style={styles.calendarHeader}>
          <TouchableOpacity
            onPress={() => {
              const prevMonth = new Date(selectedDate);
              prevMonth.setMonth(prevMonth.getMonth() - 1);
              setSelectedDate(prevMonth);
            }}
          >
            <Ionicons name="chevron-back" size={24} color={colors.primary.DEFAULT} />
          </TouchableOpacity>
          <Text style={styles.calendarMonth}>{monthName}</Text>
          <TouchableOpacity
            onPress={() => {
              const nextMonth = new Date(selectedDate);
              nextMonth.setMonth(nextMonth.getMonth() + 1);
              setSelectedDate(nextMonth);
            }}
          >
            <Ionicons name="chevron-forward" size={24} color={colors.primary.DEFAULT} />
          </TouchableOpacity>
        </View>

        <View style={styles.calendarWeekdays}>
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
            <View key={day} style={styles.calendarWeekday}>
              <Text style={styles.calendarWeekdayText}>{day}</Text>
            </View>
          ))}
        </View>

        <View style={styles.calendarGrid}>
          {days.map((day, index) => {
            if (!day) {
              return <View key={index} style={styles.calendarDay} />;
            }

            const availabilities = getAvailabilityForDate(day);
            const isToday = day.toDateString() === new Date().toDateString();
            const availableCount = availabilities.filter((a) => a.isAvailable).length;
            const bookedCount = availabilities.filter((a) => !a.isAvailable).length;

            return (
              <TouchableOpacity
                key={index}
                style={[
                  styles.calendarDay,
                  isToday && styles.calendarDayToday,
                ]}
                onPress={() => {
                  setSelectedDate(day);
                  setViewMode('list');
                }}
              >
                <Text
                  style={[
                    styles.calendarDayText,
                    isToday && styles.calendarDayTextToday,
                  ]}
                >
                  {day.getDate()}
                </Text>
                {availableCount > 0 && (
                  <View style={styles.calendarIndicator}>
                    <View style={[styles.calendarDot, { backgroundColor: colors.status.success }]} />
                    <Text style={styles.calendarCount}>{availableCount}</Text>
                  </View>
                )}
                {bookedCount > 0 && (
                  <View style={styles.calendarIndicator}>
                    <View style={[styles.calendarDot, { backgroundColor: colors.status.error }]} />
                    <Text style={styles.calendarCount}>{bookedCount}</Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    );
  };

  const renderAvailability = ({ item }: { item: any }) => (
    <View style={styles.availabilityCard}>
      <View style={styles.availabilityHeader}>
        <View style={styles.availabilityInfo}>
          <Text style={styles.date}>{new Date(item.date).toLocaleDateString()}</Text>
          <Text style={styles.time}>
            {item.startTime} - {item.endTime}
          </Text>
          <Text style={styles.resourceType}>{item.resourceType}</Text>
          {item.surgeon && (
            <Text style={styles.surgeon}>
              <Ionicons name="medical" size={14} color={colors.primary.DEFAULT} /> {item.surgeon.name}
            </Text>
          )}
        </View>
        <View style={styles.availabilityActions}>
          <View
            style={[
              styles.statusBadge,
              {
                backgroundColor: item.isAvailable
                  ? colors.status.success + '20'
                  : colors.status.error + '20',
              },
            ]}
          >
            <Text
              style={[
                styles.statusText,
                {
                  color: item.isAvailable ? colors.status.success : colors.status.error,
                },
              ]}
            >
              {item.isAvailable ? 'Available' : 'Booked'}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => handleEdit(item)}
          >
            <Ionicons name="create-outline" size={20} color={colors.primary.DEFAULT} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => handleDelete(item.id)}
          >
            <Ionicons name="trash-outline" size={20} color={colors.status.error} />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  const filteredAvailabilities = data?.availabilities || [];

  if (isLoading && !data) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary.DEFAULT} />
        <Text style={styles.loadingText}>Loading availability...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Ionicons name="alert-circle" size={48} color={colors.status.error} />
        <Text style={styles.error}>Error loading availability</Text>
        <TouchableOpacity style={styles.retryButton} onPress={onRefresh}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Availability</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.headerButton} onPress={() => setShowTemplateModal(true)}>
            <Ionicons name="copy-outline" size={24} color={colors.primary.DEFAULT} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.headerButton} onPress={() => setShowBulkModal(true)}>
            <Ionicons name="add-circle-outline" size={24} color={colors.primary.DEFAULT} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.headerButton} onPress={handleAdd}>
            <Ionicons name="add" size={24} color={colors.primary.DEFAULT} />
          </TouchableOpacity>
        </View>
      </View>

      {/* View Switcher */}
      <View style={styles.viewSwitcher}>
        <TouchableOpacity
          style={[styles.viewButton, viewMode === 'list' && styles.viewButtonActive]}
          onPress={() => setViewMode('list')}
        >
          <Ionicons name="list" size={20} color={viewMode === 'list' ? '#fff' : '#666'} />
          <Text style={[styles.viewButtonText, viewMode === 'list' && styles.viewButtonTextActive]}>
            List
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.viewButton, viewMode === 'month' && styles.viewButtonActive]}
          onPress={() => {
            setViewMode('month');
            setCalendarView('month');
          }}
        >
          <Ionicons name="calendar" size={20} color={viewMode === 'month' ? '#fff' : '#666'} />
          <Text style={[styles.viewButtonText, viewMode === 'month' && styles.viewButtonTextActive]}>
            Month
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.viewButton, viewMode === 'week' && styles.viewButtonActive]}
          onPress={() => {
            setViewMode('week');
            setCalendarView('week');
          }}
        >
          <Ionicons name="calendar-outline" size={20} color={viewMode === 'week' ? '#fff' : '#666'} />
          <Text style={[styles.viewButtonText, viewMode === 'week' && styles.viewButtonTextActive]}>
            Week
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.viewButton, viewMode === 'day' && styles.viewButtonActive]}
          onPress={() => {
            setViewMode('day');
            setCalendarView('day');
          }}
        >
          <Ionicons name="today" size={20} color={viewMode === 'day' ? '#fff' : '#666'} />
          <Text style={[styles.viewButtonText, viewMode === 'day' && styles.viewButtonTextActive]}>
            Day
          </Text>
        </TouchableOpacity>
      </View>

      {/* Filters */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filters}
        contentContainerStyle={styles.filtersContent}
      >
        <TouchableOpacity
          style={[
            styles.filterChip,
            resourceTypeFilter === null && styles.filterChipActive,
          ]}
          onPress={() => setResourceTypeFilter(null)}
        >
          <Text
            style={[
              styles.filterChipText,
              resourceTypeFilter === null && styles.filterChipTextActive,
            ]}
          >
            All Resources
          </Text>
        </TouchableOpacity>
        {RESOURCE_TYPES.map((type) => (
          <TouchableOpacity
            key={type}
            style={[
              styles.filterChip,
              resourceTypeFilter === type && styles.filterChipActive,
            ]}
            onPress={() =>
              setResourceTypeFilter(resourceTypeFilter === type ? null : type)
            }
          >
            <Text
              style={[
                styles.filterChipText,
                resourceTypeFilter === type && styles.filterChipTextActive,
              ]}
            >
              {type.replace(/_/g, ' ')}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Doctor/Surgeon Filters */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filters}
        contentContainerStyle={styles.filtersContent}
      >
        <TouchableOpacity
          style={[
            styles.filterChip,
            surgeonFilter === null && doctorFilter === null && styles.filterChipActive,
          ]}
          onPress={() => {
            setSurgeonFilter(null);
            setDoctorFilter(null);
          }}
        >
          <Text
            style={[
              styles.filterChipText,
              surgeonFilter === null && doctorFilter === null && styles.filterChipTextActive,
            ]}
          >
            All Staff
          </Text>
        </TouchableOpacity>
        {surgeonsData?.surgeons.map((surgeon) => (
          <TouchableOpacity
            key={surgeon.id}
            style={[
              styles.filterChip,
              surgeonFilter === surgeon.id && styles.filterChipActive,
            ]}
            onPress={() => {
              setSurgeonFilter(surgeonFilter === surgeon.id ? null : surgeon.id);
              setDoctorFilter(null);
            }}
          >
            <Text
              style={[
                styles.filterChipText,
                surgeonFilter === surgeon.id && styles.filterChipTextActive,
              ]}
            >
              {surgeon.name}
            </Text>
          </TouchableOpacity>
        ))}
        {doctorsData?.doctors.map((doctor) => (
          <TouchableOpacity
            key={doctor.id}
            style={[
              styles.filterChip,
              doctorFilter === doctor.id && styles.filterChipActive,
            ]}
            onPress={() => {
              setDoctorFilter(doctorFilter === doctor.id ? null : doctor.id);
              setSurgeonFilter(null);
            }}
          >
            <Text
              style={[
                styles.filterChipText,
                doctorFilter === doctor.id && styles.filterChipTextActive,
              ]}
            >
              {doctor.name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Availability Status Filter */}
      <View style={styles.statusFilters}>
        <TouchableOpacity
          style={[
            styles.statusFilterChip,
            availabilityFilter === null && styles.statusFilterChipActive,
          ]}
          onPress={() => setAvailabilityFilter(null)}
        >
          <Text
            style={[
              styles.statusFilterText,
              availabilityFilter === null && styles.statusFilterTextActive,
            ]}
          >
            All
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.statusFilterChip,
            availabilityFilter === true && styles.statusFilterChipActive,
            { backgroundColor: availabilityFilter === true ? colors.status.success + '20' : undefined },
          ]}
          onPress={() => setAvailabilityFilter(availabilityFilter === true ? null : true)}
        >
          <Ionicons
            name="checkmark-circle"
            size={16}
            color={availabilityFilter === true ? colors.status.success : colors.text.secondary}
          />
          <Text
            style={[
              styles.statusFilterText,
              availabilityFilter === true && styles.statusFilterTextActive,
              { color: availabilityFilter === true ? colors.status.success : undefined },
            ]}
          >
            Available
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.statusFilterChip,
            availabilityFilter === false && styles.statusFilterChipActive,
            { backgroundColor: availabilityFilter === false ? colors.status.error + '20' : undefined },
          ]}
          onPress={() => setAvailabilityFilter(availabilityFilter === false ? null : false)}
        >
          <Ionicons
            name="close-circle"
            size={16}
            color={availabilityFilter === false ? colors.status.error : colors.text.secondary}
          />
          <Text
            style={[
              styles.statusFilterText,
              availabilityFilter === false && styles.statusFilterTextActive,
              { color: availabilityFilter === false ? colors.status.error : undefined },
            ]}
          >
            Booked
          </Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      {viewMode === 'list' ? (
        <FlatList
          data={filteredAvailabilities}
          renderItem={renderAvailability}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Ionicons name="calendar-outline" size={64} color={colors.gray[300]} />
              <Text style={styles.emptyText}>No availability records</Text>
              <TouchableOpacity style={styles.addButton} onPress={handleAdd}>
                <Text style={styles.addButtonText}>Add Availability</Text>
              </TouchableOpacity>
            </View>
          }
        />
      ) : (
        <AvailabilityCalendar
          availabilities={filteredAvailabilities as any}
          view={calendarView}
          onViewChange={(v) => {
            setCalendarView(v);
            setViewMode(v);
          }}
          onDateSelect={(date) => {
            setSelectedDate(date);
            // Optionally filter by selected date or switch to list view
          }}
          onAvailabilityPress={(avail) => {
            handleEdit(avail);
          }}
        />
      )}

      {/* Add/Edit Modal */}
      <Modal
        visible={showAddModal || showEditModal}
        transparent
        animationType="slide"
        onRequestClose={() => {
          setShowAddModal(false);
          setShowEditModal(false);
          resetForm();
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {showEditModal ? 'Edit Availability' : 'Add Availability'}
              </Text>
              <TouchableOpacity
                onPress={() => {
                  setShowAddModal(false);
                  setShowEditModal(false);
                  resetForm();
                }}
              >
                <Ionicons name="close" size={24} color={colors.text.secondary} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              <View style={styles.formGroup}>
                <Text style={styles.label}>Resource Type *</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <View style={styles.resourceTypeOptions}>
                    {RESOURCE_TYPES.map((type) => (
                      <TouchableOpacity
                        key={type}
                        style={[
                          styles.resourceTypeOption,
                          formData.resourceType === type && styles.resourceTypeOptionActive,
                        ]}
                        onPress={() => setFormData({ ...formData, resourceType: type })}
                      >
                        <Text
                          style={[
                            styles.resourceTypeOptionText,
                            formData.resourceType === type && styles.resourceTypeOptionTextActive,
                          ]}
                        >
                          {type.replace(/_/g, ' ')}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </ScrollView>
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Date *</Text>
                <TextInput
                  style={styles.input}
                  value={formData.date}
                  onChangeText={(text) => setFormData({ ...formData, date: text })}
                  placeholder="YYYY-MM-DD"
                />
              </View>

              <View style={styles.formRow}>
                <View style={[styles.formGroup, { flex: 1 }]}>
                  <Text style={styles.label}>Start Time *</Text>
                  <TextInput
                    style={styles.input}
                    value={formData.startTime}
                    onChangeText={(text) => setFormData({ ...formData, startTime: text })}
                    placeholder="HH:MM"
                  />
                </View>
                <View style={[styles.formGroup, { flex: 1 }]}>
                  <Text style={styles.label}>End Time *</Text>
                  <TextInput
                    style={styles.input}
                    value={formData.endTime}
                    onChangeText={(text) => setFormData({ ...formData, endTime: text })}
                    placeholder="HH:MM"
                  />
                </View>
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Surgeon (Optional)</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <View style={styles.staffOptions}>
                    <TouchableOpacity
                      style={[
                        styles.staffOption,
                        !formData.surgeonId && styles.staffOptionActive,
                      ]}
                      onPress={() => setFormData({ ...formData, surgeonId: '', doctorId: '' })}
                    >
                      <Text
                        style={[
                          styles.staffOptionText,
                          !formData.surgeonId && styles.staffOptionTextActive,
                        ]}
                      >
                        None
                      </Text>
                    </TouchableOpacity>
                    {surgeonsData?.surgeons.map((surgeon) => (
                      <TouchableOpacity
                        key={surgeon.id}
                        style={[
                          styles.staffOption,
                          formData.surgeonId === surgeon.id && styles.staffOptionActive,
                        ]}
                        onPress={() =>
                          setFormData({ ...formData, surgeonId: surgeon.id, doctorId: '' })
                        }
                      >
                        <Text
                          style={[
                            styles.staffOptionText,
                            formData.surgeonId === surgeon.id && styles.staffOptionTextActive,
                          ]}
                        >
                          {surgeon.name}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </ScrollView>
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Doctor (Optional)</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <View style={styles.staffOptions}>
                    <TouchableOpacity
                      style={[
                        styles.staffOption,
                        !formData.doctorId && styles.staffOptionActive,
                      ]}
                      onPress={() => setFormData({ ...formData, doctorId: '', surgeonId: '' })}
                    >
                      <Text
                        style={[
                          styles.staffOptionText,
                          !formData.doctorId && styles.staffOptionTextActive,
                        ]}
                      >
                        None
                      </Text>
                    </TouchableOpacity>
                    {doctorsData?.doctors.map((doctor) => (
                      <TouchableOpacity
                        key={doctor.id}
                        style={[
                          styles.staffOption,
                          formData.doctorId === doctor.id && styles.staffOptionActive,
                        ]}
                        onPress={() =>
                          setFormData({ ...formData, doctorId: doctor.id, surgeonId: '' })
                        }
                      >
                        <Text
                          style={[
                            styles.staffOptionText,
                            formData.doctorId === doctor.id && styles.staffOptionTextActive,
                          ]}
                        >
                          {doctor.name}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </ScrollView>
              </View>

              <TouchableOpacity
                style={styles.submitButton}
                onPress={handleSubmit}
                disabled={createMutation.isPending || updateMutation.isPending}
              >
                {createMutation.isPending || updateMutation.isPending ? (
                  <ActivityIndicator size="small" color={colors.text.inverse} />
                ) : (
                  <Text style={styles.submitButtonText}>
                    {showEditModal ? 'Update' : 'Create'}
                  </Text>
                )}
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Bulk Create Modal */}
      <Modal
        visible={showBulkModal}
        transparent
        animationType="slide"
        onRequestClose={() => {
          setShowBulkModal(false);
          resetForm();
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Bulk Create Availability</Text>
              <TouchableOpacity
                onPress={() => {
                  setShowBulkModal(false);
                  resetForm();
                }}
              >
                <Ionicons name="close" size={24} color={colors.text.secondary} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              <Text style={styles.modalDescription}>
                This will create availability for the next 30 days with the same time slots.
              </Text>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Resource Type *</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <View style={styles.resourceTypeOptions}>
                    {RESOURCE_TYPES.map((type) => (
                      <TouchableOpacity
                        key={type}
                        style={[
                          styles.resourceTypeOption,
                          formData.resourceType === type && styles.resourceTypeOptionActive,
                        ]}
                        onPress={() => setFormData({ ...formData, resourceType: type })}
                      >
                        <Text
                          style={[
                            styles.resourceTypeOptionText,
                            formData.resourceType === type && styles.resourceTypeOptionTextActive,
                          ]}
                        >
                          {type.replace(/_/g, ' ')}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </ScrollView>
              </View>

              <View style={styles.formRow}>
                <View style={[styles.formGroup, { flex: 1 }]}>
                  <Text style={styles.label}>Start Time *</Text>
                  <TextInput
                    style={styles.input}
                    value={formData.startTime}
                    onChangeText={(text) => setFormData({ ...formData, startTime: text })}
                    placeholder="HH:MM"
                  />
                </View>
                <View style={[styles.formGroup, { flex: 1 }]}>
                  <Text style={styles.label}>End Time *</Text>
                  <TextInput
                    style={styles.input}
                    value={formData.endTime}
                    onChangeText={(text) => setFormData({ ...formData, endTime: text })}
                    placeholder="HH:MM"
                  />
                </View>
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Surgeon (Optional)</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <View style={styles.staffOptions}>
                    <TouchableOpacity
                      style={[
                        styles.staffOption,
                        !formData.surgeonId && styles.staffOptionActive,
                      ]}
                      onPress={() => setFormData({ ...formData, surgeonId: '', doctorId: '' })}
                    >
                      <Text
                        style={[
                          styles.staffOptionText,
                          !formData.surgeonId && styles.staffOptionTextActive,
                        ]}
                      >
                        None
                      </Text>
                    </TouchableOpacity>
                    {surgeonsData?.surgeons.map((surgeon) => (
                      <TouchableOpacity
                        key={surgeon.id}
                        style={[
                          styles.staffOption,
                          formData.surgeonId === surgeon.id && styles.staffOptionActive,
                        ]}
                        onPress={() =>
                          setFormData({ ...formData, surgeonId: surgeon.id, doctorId: '' })
                        }
                      >
                        <Text
                          style={[
                            styles.staffOptionText,
                            formData.surgeonId === surgeon.id && styles.staffOptionTextActive,
                          ]}
                        >
                          {surgeon.name}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </ScrollView>
              </View>

              <TouchableOpacity
                style={styles.submitButton}
                onPress={handleBulkSubmit}
                disabled={bulkCreateMutation.isPending}
              >
                {bulkCreateMutation.isPending ? (
                  <ActivityIndicator size="small" color={colors.text.inverse} />
                ) : (
                  <Text style={styles.submitButtonText}>Create for 30 Days</Text>
                )}
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Template Modal */}
      <Modal
        visible={showTemplateModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowTemplateModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Availability Templates</Text>
              <TouchableOpacity onPress={() => setShowTemplateModal(false)}>
                <Ionicons name="close" size={24} color={colors.text.secondary} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              <View style={styles.formGroup}>
                <Text style={styles.label}>Resource Type *</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <View style={styles.resourceTypeOptions}>
                    {RESOURCE_TYPES.map((type) => (
                      <TouchableOpacity
                        key={type}
                        style={[
                          styles.resourceTypeOption,
                          formData.resourceType === type && styles.resourceTypeOptionActive,
                        ]}
                        onPress={() => setFormData({ ...formData, resourceType: type })}
                      >
                        <Text
                          style={[
                            styles.resourceTypeOptionText,
                            formData.resourceType === type && styles.resourceTypeOptionTextActive,
                          ]}
                        >
                          {type.replace(/_/g, ' ')}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </ScrollView>
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Select Template</Text>
                {AVAILABILITY_TEMPLATES.map((template) => (
                  <TouchableOpacity
                    key={template.id}
                    style={styles.templateItem}
                    onPress={() => applyTemplate(template)}
                  >
                    <View style={styles.templateInfo}>
                      <Text style={styles.templateName}>{template.name}</Text>
                      <Text style={styles.templateDetails}>
                        {template.days.join(', ')} • {template.startTime} - {template.endTime}
                      </Text>
                    </View>
                    <Ionicons name="chevron-forward" size={20} color={colors.text.secondary} />
                  </TouchableOpacity>
                ))}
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
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.md,
  },
  loadingText: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
    marginTop: spacing.md,
  },
  error: {
    color: colors.status.error,
    fontSize: typography.fontSize.md,
    marginTop: spacing.md,
  },
  retryButton: {
    marginTop: spacing.md,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    backgroundColor: colors.primary.DEFAULT,
    borderRadius: 8,
  },
  retryText: {
    color: colors.text.inverse,
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.base,
    backgroundColor: colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
    ...shadows.sm,
  },
  headerTitle: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  headerActions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  headerButton: {
    padding: spacing.xs,
  },
  viewSwitcher: {
    flexDirection: 'row',
    padding: spacing.base,
    gap: spacing.sm,
    backgroundColor: colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  viewButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xs,
    borderRadius: 8,
    backgroundColor: colors.background.secondary,
  },
  viewButtonActive: {
    backgroundColor: colors.primary.DEFAULT,
  },
  viewButtonText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.secondary,
  },
  viewButtonTextActive: {
    color: colors.text.inverse,
  },
  filters: {
    backgroundColor: colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  filtersContent: {
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    gap: spacing.sm,
  },
  filterChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 20,
    backgroundColor: colors.background.secondary,
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
    marginRight: spacing.sm,
  },
  filterChipActive: {
    backgroundColor: colors.primary.DEFAULT,
    borderColor: colors.primary.DEFAULT,
  },
  filterChipText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    fontWeight: typography.fontWeight.medium,
  },
  filterChipTextActive: {
    color: colors.text.inverse,
  },
  statusFilters: {
    flexDirection: 'row',
    padding: spacing.base,
    backgroundColor: colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
    gap: spacing.sm,
  },
  statusFilterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 20,
    backgroundColor: colors.background.secondary,
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
  },
  statusFilterChipActive: {
    borderColor: colors.primary.DEFAULT,
  },
  statusFilterText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    fontWeight: typography.fontWeight.medium,
  },
  statusFilterTextActive: {
    fontWeight: typography.fontWeight.semibold,
  },
  content: {
    flex: 1,
  },
  calendarContainer: {
    backgroundColor: colors.background.primary,
    margin: spacing.base,
    borderRadius: 12,
    padding: spacing.base,
    ...shadows.md,
  },
  calendarHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  calendarMonth: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  calendarWeekdays: {
    flexDirection: 'row',
    marginBottom: spacing.xs,
  },
  calendarWeekday: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  calendarWeekdayText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.secondary,
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  calendarDay: {
    width: '14.28%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xs,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  calendarDayToday: {
    backgroundColor: colors.primary.subtle,
    borderColor: colors.primary.DEFAULT,
    borderWidth: 2,
  },
  calendarDayText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.primary,
  },
  calendarDayTextToday: {
    fontWeight: typography.fontWeight.bold,
    color: colors.primary.DEFAULT,
  },
  calendarIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    marginTop: 2,
  },
  calendarDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  calendarCount: {
    fontSize: 8,
    color: colors.text.tertiary,
  },
  list: {
    padding: spacing.base,
  },
  availabilityCard: {
    backgroundColor: colors.background.primary,
    padding: spacing.base,
    borderRadius: 12,
    marginBottom: spacing.base,
    borderWidth: 1,
    borderColor: colors.border.light,
    ...shadows.md,
  },
  availabilityHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  availabilityInfo: {
    flex: 1,
  },
  date: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  time: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  resourceType: {
    fontSize: typography.fontSize.sm,
    color: colors.text.tertiary,
    marginBottom: spacing.xs,
  },
  surgeon: {
    fontSize: typography.fontSize.sm,
    color: colors.primary.DEFAULT,
    fontWeight: typography.fontWeight.medium,
  },
  availabilityActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  statusBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 12,
  },
  statusText: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.semibold,
  },
  actionButton: {
    padding: spacing.xs,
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
    marginBottom: spacing.xl,
  },
  addButton: {
    backgroundColor: colors.primary.DEFAULT,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: 8,
  },
  addButtonText: {
    color: colors.text.inverse,
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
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
  modalDescription: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
    marginBottom: spacing.md,
    lineHeight: typography.lineHeight.relaxed * typography.fontSize.base,
  },
  modalBody: {
    padding: spacing.xl,
  },
  formGroup: {
    marginBottom: spacing.md,
  },
  formRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  label: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    marginBottom: spacing.sm,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
    borderRadius: 8,
    padding: spacing.md,
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
    backgroundColor: colors.background.secondary,
  },
  resourceTypeOptions: {
    flexDirection: 'row',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  resourceTypeOption: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 8,
    backgroundColor: colors.background.secondary,
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
  },
  resourceTypeOptionActive: {
    backgroundColor: colors.primary.DEFAULT,
    borderColor: colors.primary.DEFAULT,
  },
  resourceTypeOptionText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    fontWeight: typography.fontWeight.medium,
  },
  resourceTypeOptionTextActive: {
    color: colors.text.inverse,
  },
  staffOptions: {
    flexDirection: 'row',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  staffOption: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 8,
    backgroundColor: colors.background.secondary,
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
  },
  staffOptionActive: {
    backgroundColor: colors.primary.DEFAULT,
    borderColor: colors.primary.DEFAULT,
  },
  staffOptionText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    fontWeight: typography.fontWeight.medium,
  },
  staffOptionTextActive: {
    color: colors.text.inverse,
  },
  submitButton: {
    backgroundColor: colors.primary.DEFAULT,
    padding: spacing.md,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: spacing.md,
  },
  submitButtonText: {
    color: colors.text.inverse,
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
  },
  templateItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.md,
    backgroundColor: colors.background.secondary,
    borderRadius: 8,
    marginBottom: spacing.sm,
  },
  templateInfo: {
    flex: 1,
  },
  templateName: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  templateDetails: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
});
