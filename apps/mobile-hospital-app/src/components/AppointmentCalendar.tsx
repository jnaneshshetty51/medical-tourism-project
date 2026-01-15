/**
 * Appointment Calendar Component for Hospital App
 * Displays appointments in calendar view with day/week/month views
 */

import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface Appointment {
  id: string;
  date: string;
  title: string;
  status: string;
  type: string;
  meetingLink?: string | null;
  case?: {
    patient?: {
      name: string;
    };
  };
}

interface AppointmentCalendarProps {
  appointments: Appointment[];
  onDateSelect?: (date: Date) => void;
  onAppointmentPress?: (appointment: Appointment) => void;
  view?: 'month' | 'week' | 'day';
  onViewChange?: (view: 'month' | 'week' | 'day') => void;
}

export default function AppointmentCalendar({
  appointments,
  onDateSelect,
  onAppointmentPress,
  view = 'month',
  onViewChange,
}: AppointmentCalendarProps) {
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

  const getAppointmentsForDate = (date: Date) => {
    const dateStr = date.toISOString().split('T')[0];
    return appointments.filter((apt) => {
      const aptDate = new Date(apt.date).toISOString().split('T')[0];
      return aptDate === dateStr;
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

  const getStatusColor = (status: string): string => {
    switch (status) {
      case 'CONFIRMED':
        return '#34C759';
      case 'PENDING':
        return '#FF9500';
      case 'COMPLETED':
        return '#007AFF';
      case 'CANCELLED':
        return '#FF3B30';
      default:
        return '#8E8E93';
    }
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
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

            const dayAppointments = getAppointmentsForDate(day);
            const isSelected = isSameDay(day, selectedDate);
            const isTodayDate = isToday(day);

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
                {dayAppointments.length > 0 && (
                  <View style={styles.appointmentDots}>
                    {dayAppointments.slice(0, 3).map((apt, idx) => (
                      <View
                        key={idx}
                        style={[
                          styles.appointmentDot,
                          { backgroundColor: getStatusColor(apt.status) },
                        ]}
                      />
                    ))}
                    {dayAppointments.length > 3 && (
                      <Text style={styles.moreDots}>+{dayAppointments.length - 3}</Text>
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
          const dayAppointments = getAppointmentsForDate(day);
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
              <View style={styles.weekAppointments}>
                {dayAppointments.map((apt) => (
                  <TouchableOpacity
                    key={apt.id}
                    style={[
                      styles.weekAppointmentItem,
                      { borderLeftColor: getStatusColor(apt.status) },
                    ]}
                    onPress={() => onAppointmentPress?.(apt)}
                  >
                    <Text style={styles.weekAppointmentTime}>
                      {formatTime(apt.date)}
                    </Text>
                    <Text style={styles.weekAppointmentTitle} numberOfLines={1}>
                      {apt.title}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    );
  };

  const renderDayView = () => {
    const dayAppointments = getAppointmentsForDate(currentDate);
    const isTodayDate = isToday(currentDate);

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
        <ScrollView style={styles.dayAppointmentsList}>
          {dayAppointments.length > 0 ? (
            dayAppointments.map((apt) => (
              <TouchableOpacity
                key={apt.id}
                style={styles.dayAppointmentCard}
                onPress={() => onAppointmentPress?.(apt)}
              >
                <View style={styles.dayAppointmentHeader}>
                  <View
                    style={[
                      styles.statusIndicator,
                      { backgroundColor: getStatusColor(apt.status) },
                    ]}
                  />
                  <View style={styles.dayAppointmentInfo}>
                    <Text style={styles.dayAppointmentTitle}>{apt.title}</Text>
                    {apt.case?.patient && (
                      <Text style={styles.dayAppointmentPatient}>
                        Patient: {apt.case.patient.name}
                      </Text>
                    )}
                  </View>
                  <Text style={styles.dayAppointmentTime}>
                    {formatTime(apt.date)}
                  </Text>
                </View>
                <View style={styles.dayAppointmentMeta}>
                  <View
                    style={[
                      styles.statusBadge,
                      { backgroundColor: `${getStatusColor(apt.status)}20` },
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusText,
                        { color: getStatusColor(apt.status) },
                      ]}
                    >
                      {apt.status}
                    </Text>
                  </View>
                  {apt.meetingLink && (
                    <View style={styles.videoBadge}>
                      <Ionicons name="videocam" size={14} color="#007AFF" />
                      <Text style={styles.videoText}>Video</Text>
                    </View>
                  )}
                </View>
              </TouchableOpacity>
            ))
          ) : (
            <View style={styles.emptyState}>
              <Ionicons name="calendar-outline" size={48} color="#ccc" />
              <Text style={styles.emptyText}>No appointments on this date</Text>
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
            <Ionicons name="chevron-back" size={24} color="#007AFF" />
          </TouchableOpacity>
          <Text style={styles.dateHeader}>{formatDateHeader()}</Text>
          <TouchableOpacity onPress={nextPeriod} style={styles.navButton}>
            <Ionicons name="chevron-forward" size={24} color="#007AFF" />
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
    backgroundColor: '#007AFF',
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
    borderColor: '#007AFF',
  },
  selectedCell: {
    backgroundColor: '#007AFF',
  },
  dayText: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  todayText: {
    color: '#007AFF',
    fontWeight: 'bold',
  },
  selectedText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  appointmentDots: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    marginTop: 2,
  },
  appointmentDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  moreDots: {
    fontSize: 8,
    color: '#666',
    marginLeft: 2,
  },
  weekContainer: {
    flex: 1,
  },
  weekDayCell: {
    width: 120,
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
  weekAppointments: {
    gap: 4,
  },
  weekAppointmentItem: {
    padding: 6,
    backgroundColor: '#fff',
    borderRadius: 4,
    borderLeftWidth: 3,
    marginBottom: 4,
  },
  weekAppointmentTime: {
    fontSize: 10,
    color: '#666',
    marginBottom: 2,
  },
  weekAppointmentTitle: {
    fontSize: 12,
    color: '#333',
    fontWeight: '500',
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
  dayAppointmentsList: {
    flex: 1,
    padding: 16,
  },
  dayAppointmentCard: {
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
  dayAppointmentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 12,
  },
  statusIndicator: {
    width: 4,
    height: 40,
    borderRadius: 2,
  },
  dayAppointmentInfo: {
    flex: 1,
  },
  dayAppointmentTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  dayAppointmentPatient: {
    fontSize: 14,
    color: '#666',
  },
  dayAppointmentTime: {
    fontSize: 14,
    fontWeight: '600',
    color: '#007AFF',
  },
  dayAppointmentMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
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
  videoBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: '#E3F2FD',
    borderRadius: 12,
  },
  videoText: {
    fontSize: 12,
    color: '#007AFF',
    fontWeight: '500',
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
