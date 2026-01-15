/**
 * Availability Calendar Component for Hospital App
 * Displays availability in calendar view with day/week/month views
 */

import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme';

interface Availability {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  resourceType: string;
  isAvailable: boolean;
  surgeon?: {
    id: string;
    name: string;
  };
  resourceName?: string;
}

interface AvailabilityCalendarProps {
  availabilities: Availability[];
  onDateSelect?: (date: Date) => void;
  onAvailabilityPress?: (availability: Availability) => void;
  view?: 'month' | 'week' | 'day';
  onViewChange?: (view: 'month' | 'week' | 'day') => void;
}

export default function AvailabilityCalendar({
  availabilities,
  onDateSelect,
  onAvailabilityPress,
  view = 'month',
  onViewChange,
}: AvailabilityCalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days: (Date | null)[] = [];
    
    // Add empty cells for days before the first day of the month
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }

    // Add all days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(year, month, day));
    }

    return days;
  };

  const getWeekDays = (date: Date) => {
    const weekStart = new Date(date);
    weekStart.setDate(date.getDate() - date.getDay());
    const days: Date[] = [];
    for (let i = 0; i < 7; i++) {
      const day = new Date(weekStart);
      day.setDate(weekStart.getDate() + i);
      days.push(day);
    }
    return days;
  };

  const getAvailabilitiesForDate = (date: Date) => {
    const dateStr = date.toISOString().split('T')[0];
    return availabilities.filter((avail) => {
      // Handle both string dates (YYYY-MM-DD) and Date objects
      const availDate = typeof avail.date === 'string' 
        ? avail.date.split('T')[0] // Extract date part if it's a full ISO string
        : new Date(avail.date).toISOString().split('T')[0];
      return availDate === dateStr;
    });
  };

  const isSameDay = (date1: Date, date2: Date) => {
    return (
      date1.getDate() === date2.getDate() &&
      date1.getMonth() === date2.getMonth() &&
      date1.getFullYear() === date2.getFullYear()
    );
  };

  const isToday = (date: Date) => {
    const today = new Date();
    return isSameDay(date, today);
  };

  const handleDateClick = (date: Date) => {
    setSelectedDate(date);
    if (onDateSelect) {
      onDateSelect(date);
    }
  };

  const previousPeriod = () => {
    const newDate = new Date(currentDate);
    if (view === 'month') {
      newDate.setMonth(newDate.getMonth() - 1);
    } else if (view === 'week') {
      newDate.setDate(newDate.getDate() - 7);
    } else {
      newDate.setDate(newDate.getDate() - 1);
    }
    setCurrentDate(newDate);
  };

  const nextPeriod = () => {
    const newDate = new Date(currentDate);
    if (view === 'month') {
      newDate.setMonth(newDate.getMonth() + 1);
    } else if (view === 'week') {
      newDate.setDate(newDate.getDate() + 7);
    } else {
      newDate.setDate(newDate.getDate() + 1);
    }
    setCurrentDate(newDate);
  };

  const formatDateHeader = () => {
    if (view === 'month') {
      return currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    } else if (view === 'week') {
      const weekStart = new Date(currentDate);
      weekStart.setDate(currentDate.getDate() - currentDate.getDay());
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekStart.getDate() + 6);
      return `${weekStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${weekEnd.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;
    } else {
      return currentDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
    }
  };

  const formatTime = (timeString: string) => {
    // timeString is in HH:mm format
    const [hours, minutes] = timeString.split(':');
    const hour = parseInt(hours, 10);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  const renderMonthView = () => {
    const days = getDaysInMonth(currentDate);
    const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    return (
      <View style={styles.calendarContainer}>
        <View style={styles.weekDaysHeader}>
          {weekDays.map((day) => (
            <View key={day} style={styles.weekDayHeader}>
              <Text style={styles.weekDayText}>{day}</Text>
            </View>
          ))}
        </View>
        <View style={styles.daysGrid}>
          {days.map((day, index) => {
            if (!day) {
              return <View key={`empty-${index}`} style={styles.dayCell} />;
            }

            const dayAvailabilities = getAvailabilitiesForDate(day);
            const isSelected = isSameDay(day, selectedDate);
            const isTodayDate = isToday(day);
            const availableCount = dayAvailabilities.filter((a) => a.isAvailable).length;
            const bookedCount = dayAvailabilities.filter((a) => !a.isAvailable).length;

            return (
              <TouchableOpacity
                key={day.toISOString()}
                style={[
                  styles.dayCell,
                  isTodayDate && styles.todayCell,
                  isSelected && styles.selectedCell,
                ]}
                onPress={() => handleDateClick(day)}
              >
                <Text
                  style={[
                    styles.dayText,
                    isTodayDate && styles.todayText,
                    isSelected && styles.selectedText,
                  ]}
                >
                  {day.getDate()}
                </Text>
                {dayAvailabilities.length > 0 && (
                  <View style={styles.availabilityIndicators}>
                    {availableCount > 0 && (
                      <View style={styles.indicatorRow}>
                        <View style={[styles.indicatorDot, { backgroundColor: colors.status.success }]} />
                        <Text style={styles.indicatorCount}>{availableCount}</Text>
                      </View>
                    )}
                    {bookedCount > 0 && (
                      <View style={styles.indicatorRow}>
                        <View style={[styles.indicatorDot, { backgroundColor: colors.status.error }]} />
                        <Text style={styles.indicatorCount}>{bookedCount}</Text>
                      </View>
                    )}
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    );
  };

  const renderWeekView = () => {
    const weekDays = getWeekDays(currentDate);
    const weekDaysNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    return (
      <ScrollView horizontal style={styles.weekContainer}>
        {weekDays.map((day, index) => {
          const dayAvailabilities = getAvailabilitiesForDate(day);
          const isSelected = isSameDay(day, selectedDate);
          const isTodayDate = isToday(day);

          return (
            <TouchableOpacity
              key={day.toISOString()}
              style={[
                styles.weekDayCell,
                isTodayDate && styles.todayCell,
                isSelected && styles.selectedCell,
              ]}
              onPress={() => handleDateClick(day)}
            >
              <Text style={styles.weekDayName}>{weekDaysNames[index]}</Text>
              <Text
                style={[
                  styles.weekDayNumber,
                  isTodayDate && styles.todayText,
                  isSelected && styles.selectedText,
                ]}
              >
                {day.getDate()}
              </Text>
              <ScrollView style={styles.weekAvailabilities}>
                {dayAvailabilities.length > 0 ? (
                  dayAvailabilities.map((avail) => (
                    <TouchableOpacity
                      key={avail.id}
                      style={[
                        styles.weekAvailabilityItem,
                        {
                          borderLeftColor: avail.isAvailable
                            ? colors.status.success
                            : colors.status.error,
                        },
                      ]}
                      onPress={() => onAvailabilityPress?.(avail)}
                    >
                      <Text style={styles.weekAvailabilityTime}>
                        {formatTime(avail.startTime)} - {formatTime(avail.endTime)}
                      </Text>
                      <Text style={styles.weekAvailabilityResource} numberOfLines={1}>
                        {avail.resourceType}
                      </Text>
                      {avail.surgeon && (
                        <Text style={styles.weekAvailabilitySurgeon} numberOfLines={1}>
                          {avail.surgeon.name}
                        </Text>
                      )}
                    </TouchableOpacity>
                  ))
                ) : (
                  <Text style={styles.noAvailabilityText}>No slots</Text>
                )}
              </ScrollView>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    );
  };

  const renderDayView = () => {
    const dayAvailabilities = getAvailabilitiesForDate(currentDate);
    const isTodayDate = isToday(currentDate);

    // Sort by start time
    const sortedAvailabilities = [...dayAvailabilities].sort((a, b) => {
      return a.startTime.localeCompare(b.startTime);
    });

    return (
      <View style={styles.dayViewContainer}>
        <View style={[styles.dayHeader, isTodayDate && styles.todayHeader]}>
          <Text style={styles.dayHeaderText}>
            {currentDate.toLocaleDateString('en-US', {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
              year: 'numeric',
            })}
          </Text>
        </View>
        <ScrollView style={styles.dayAvailabilitiesList}>
          {sortedAvailabilities.length > 0 ? (
            sortedAvailabilities.map((avail) => (
              <TouchableOpacity
                key={avail.id}
                style={styles.dayAvailabilityCard}
                onPress={() => onAvailabilityPress?.(avail)}
              >
                <View style={styles.dayAvailabilityHeader}>
                  <View
                    style={[
                      styles.statusIndicator,
                      {
                        backgroundColor: avail.isAvailable
                          ? colors.status.success
                          : colors.status.error,
                      },
                    ]}
                  />
                  <View style={styles.dayAvailabilityInfo}>
                    <Text style={styles.dayAvailabilityTime}>
                      {formatTime(avail.startTime)} - {formatTime(avail.endTime)}
                    </Text>
                    <Text style={styles.dayAvailabilityResource}>{avail.resourceType}</Text>
                    {avail.resourceName && (
                      <Text style={styles.dayAvailabilityResourceName}>{avail.resourceName}</Text>
                    )}
                    {avail.surgeon && (
                      <Text style={styles.dayAvailabilitySurgeon}>
                        <Ionicons name="medical" size={14} color={colors.primary.DEFAULT} />{' '}
                        {avail.surgeon.name}
                      </Text>
                    )}
                  </View>
                  <View
                    style={[
                      styles.statusBadge,
                      {
                        backgroundColor: avail.isAvailable
                          ? `${colors.status.success}20`
                          : `${colors.status.error}20`,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusText,
                        {
                          color: avail.isAvailable ? colors.status.success : colors.status.error,
                        },
                      ]}
                    >
                      {avail.isAvailable ? 'Available' : 'Booked'}
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))
          ) : (
            <View style={styles.emptyState}>
              <Ionicons name="calendar-outline" size={48} color="#ccc" />
              <Text style={styles.emptyText}>No availability slots on this date</Text>
            </View>
          )}
        </ScrollView>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header with view switcher and navigation */}
      <View style={styles.header}>
        <View style={styles.viewSwitcher}>
          {(['month', 'week', 'day'] as const).map((v) => (
            <TouchableOpacity
              key={v}
              style={[styles.viewButton, view === v && styles.viewButtonActive]}
              onPress={() => onViewChange?.(v)}
            >
              <Text
                style={[
                  styles.viewButtonText,
                  view === v && styles.viewButtonTextActive,
                ]}
              >
                {v.charAt(0).toUpperCase() + v.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        <View style={styles.navigation}>
          <TouchableOpacity onPress={previousPeriod} style={styles.navButton}>
            <Ionicons name="chevron-back" size={24} color={colors.primary.DEFAULT} />
          </TouchableOpacity>
          <Text style={styles.dateHeader}>{formatDateHeader()}</Text>
          <TouchableOpacity onPress={nextPeriod} style={styles.navButton}>
            <Ionicons name="chevron-forward" size={24} color={colors.primary.DEFAULT} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Calendar View */}
      {view === 'month' && renderMonthView()}
      {view === 'week' && renderWeekView()}
      {view === 'day' && renderDayView()}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  viewSwitcher: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  viewButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
    alignItems: 'center',
  },
  viewButtonActive: {
    backgroundColor: colors.primary.DEFAULT,
  },
  viewButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  viewButtonTextActive: {
    color: '#fff',
  },
  navigation: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  navButton: {
    padding: 8,
  },
  dateHeader: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  calendarContainer: {
    padding: 16,
  },
  weekDaysHeader: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  weekDayHeader: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
  },
  weekDayText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: '14.28%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 4,
    borderWidth: 1,
    borderColor: '#f0f0f0',
  },
  todayCell: {
    backgroundColor: '#E3F2FD',
    borderColor: colors.primary.DEFAULT,
  },
  selectedCell: {
    backgroundColor: colors.primary.DEFAULT,
  },
  dayText: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  todayText: {
    color: colors.primary.DEFAULT,
    fontWeight: 'bold',
  },
  selectedText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  availabilityIndicators: {
    marginTop: 2,
    gap: 2,
  },
  indicatorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  indicatorDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  indicatorCount: {
    fontSize: 8,
    color: '#666',
  },
  weekContainer: {
    flex: 1,
  },
  weekDayCell: {
    width: 140,
    padding: 12,
    borderRightWidth: 1,
    borderRightColor: '#e0e0e0',
    backgroundColor: '#fafafa',
  },
  weekDayName: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
    marginBottom: 4,
  },
  weekDayNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  weekAvailabilities: {
    flex: 1,
    maxHeight: 400,
  },
  weekAvailabilityItem: {
    padding: 6,
    backgroundColor: '#fff',
    borderRadius: 4,
    borderLeftWidth: 3,
    marginBottom: 4,
  },
  weekAvailabilityTime: {
    fontSize: 10,
    color: '#666',
    marginBottom: 2,
    fontWeight: '600',
  },
  weekAvailabilityResource: {
    fontSize: 11,
    color: '#333',
    fontWeight: '500',
  },
  weekAvailabilitySurgeon: {
    fontSize: 10,
    color: '#666',
    marginTop: 2,
  },
  noAvailabilityText: {
    fontSize: 10,
    color: '#999',
    fontStyle: 'italic',
  },
  dayViewContainer: {
    flex: 1,
  },
  dayHeader: {
    padding: 16,
    backgroundColor: '#f8f8f8',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  todayHeader: {
    backgroundColor: '#E3F2FD',
  },
  dayHeaderText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  dayAvailabilitiesList: {
    flex: 1,
    padding: 16,
  },
  dayAvailabilityCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  dayAvailabilityHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
    gap: 12,
  },
  statusIndicator: {
    width: 4,
    height: 50,
    borderRadius: 2,
  },
  dayAvailabilityInfo: {
    flex: 1,
  },
  dayAvailabilityTime: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.primary.DEFAULT,
    marginBottom: 4,
  },
  dayAvailabilityResource: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  dayAvailabilityResourceName: {
    fontSize: 13,
    color: '#666',
    marginBottom: 2,
  },
  dayAvailabilitySurgeon: {
    fontSize: 13,
    color: '#666',
    marginTop: 4,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    marginTop: 12,
  },
});
