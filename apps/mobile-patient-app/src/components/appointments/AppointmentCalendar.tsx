/**
 * Appointment Calendar Component for Patient App
 * Displays appointments in calendar view with day/week/month views
 */

import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface Appointment {
  id: string;
  date: string;
  time?: string;
  type?: string;
  status: string;
  doctor?: {
    name: string;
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

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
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
      return selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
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

  const goToToday = () => {
    const today = new Date();
    setCurrentDate(today);
    setSelectedDate(today);
  };

  const getStatusColor = (status: string): string => {
    const colors: Record<string, string> = {
      SCHEDULED: '#007AFF',
      CONFIRMED: '#34C759',
      CANCELLED: '#ff3b30',
      COMPLETED: '#8E8E93',
      IN_PROGRESS: '#FF9500',
    };
    return colors[status.toUpperCase()] || '#8E8E93';
  };

  const renderMonthView = () => {
    const days = getDaysInMonth(currentDate);
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    return (
      <View style={styles.monthContainer}>
        <View style={styles.dayNamesRow}>
          {dayNames.map((day) => (
            <View key={day} style={styles.dayNameCell}>
              <Text style={styles.dayNameText}>{day}</Text>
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
            const isCurrentMonth = day.getMonth() === currentDate.getMonth();

            return (
              <TouchableOpacity
                key={day.toISOString()}
                style={[
                  styles.dayCell,
                  isTodayDate && styles.todayCell,
                  isSelected && styles.selectedCell,
                  !isCurrentMonth && styles.otherMonthCell,
                ]}
                onPress={() => handleDateClick(day)}
              >
                <Text
                  style={[
                    styles.dayNumber,
                    !isCurrentMonth && styles.otherMonthText,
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
                        key={apt.id}
                        style={[styles.appointmentDot, { backgroundColor: getStatusColor(apt.status) }]}
                      />
                    ))}
                    {dayAppointments.length > 3 && (
                      <Text style={styles.moreAppointmentsText}>+{dayAppointments.length - 3}</Text>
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
                      {apt.time || formatTime(apt.date)}
                    </Text>
                    <Text style={styles.weekAppointmentTitle} numberOfLines={1}>
                      {apt.type || 'Appointment'}
                    </Text>
                    {apt.doctor && (
                      <Text style={styles.weekAppointmentDoctor} numberOfLines={1}>
                        Dr. {apt.doctor.name}
                      </Text>
                    )}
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
    const dayAppointments = getAppointmentsForDate(selectedDate);
    const hours = Array.from({ length: 24 }, (_, i) => i);

    return (
      <ScrollView style={styles.dayContainer}>
        <View style={styles.dayHeader}>
          <Text style={styles.dayHeaderText}>
            {selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </Text>
          <Text style={styles.dayHeaderSubtext}>
            {dayAppointments.length} appointment{dayAppointments.length !== 1 ? 's' : ''}
          </Text>
        </View>
        {dayAppointments.length > 0 ? (
          <View style={styles.dayAppointmentsList}>
            {dayAppointments.map((apt) => (
              <TouchableOpacity
                key={apt.id}
                style={[styles.dayAppointmentCard, { borderLeftColor: getStatusColor(apt.status) }]}
                onPress={() => onAppointmentPress?.(apt)}
              >
                <View style={styles.dayAppointmentTime}>
                  <Text style={styles.dayAppointmentTimeText}>
                    {apt.time || formatTime(apt.date)}
                  </Text>
                </View>
                <View style={styles.dayAppointmentContent}>
                  <Text style={styles.dayAppointmentTitle}>
                    {apt.type || 'Medical Appointment'}
                  </Text>
                  {apt.doctor && (
                    <Text style={styles.dayAppointmentDoctor}>Dr. {apt.doctor.name}</Text>
                  )}
                  <View style={[styles.dayAppointmentStatus, { backgroundColor: getStatusColor(apt.status) }]}>
                    <Text style={styles.dayAppointmentStatusText}>{apt.status}</Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        ) : (
          <View style={styles.emptyDay}>
            <Ionicons name="calendar-outline" size={48} color="#ccc" />
            <Text style={styles.emptyDayText}>No appointments scheduled</Text>
          </View>
        )}
      </ScrollView>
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
          <TouchableOpacity onPress={goToToday} style={styles.todayButton}>
            <Text style={styles.todayButtonText}>Today</Text>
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
    borderBottomColor: '#eee',
  },
  viewSwitcher: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  viewButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
  },
  viewButtonActive: {
    backgroundColor: '#007AFF',
  },
  viewButtonText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  viewButtonTextActive: {
    color: '#fff',
    fontWeight: '600',
  },
  navigation: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  navButton: {
    padding: 8,
  },
  todayButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#f0f0f0',
  },
  todayButtonText: {
    fontSize: 12,
    color: '#007AFF',
    fontWeight: '600',
  },
  dateHeader: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    flex: 1,
    textAlign: 'center',
  },
  monthContainer: {
    flex: 1,
  },
  dayNamesRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  dayNameCell: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
  },
  dayNameText: {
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
    borderWidth: 1,
    borderColor: '#f0f0f0',
    padding: 4,
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  todayCell: {
    backgroundColor: '#E3F2FD',
    borderColor: '#007AFF',
  },
  selectedCell: {
    backgroundColor: '#007AFF',
  },
  otherMonthCell: {
    opacity: 0.3,
  },
  dayNumber: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  otherMonthText: {
    color: '#999',
  },
  todayText: {
    color: '#007AFF',
    fontWeight: '700',
  },
  selectedText: {
    color: '#fff',
    fontWeight: '700',
  },
  appointmentDots: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginTop: 2,
    gap: 2,
  },
  appointmentDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  moreAppointmentsText: {
    fontSize: 8,
    color: '#666',
    fontWeight: '600',
  },
  weekContainer: {
    flex: 1,
  },
  weekDayCell: {
    width: 120,
    padding: 12,
    borderRightWidth: 1,
    borderRightColor: '#eee',
    alignItems: 'center',
  },
  weekDayName: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
    marginBottom: 8,
  },
  weekDayNumber: {
    fontSize: 20,
    fontWeight: '700',
    color: '#333',
    marginBottom: 12,
  },
  weekAppointments: {
    width: '100%',
    gap: 4,
  },
  weekAppointmentItem: {
    padding: 8,
    backgroundColor: '#f8f8f8',
    borderRadius: 6,
    borderLeftWidth: 3,
  },
  weekAppointmentTime: {
    fontSize: 10,
    fontWeight: '600',
    color: '#666',
    marginBottom: 2,
  },
  weekAppointmentTitle: {
    fontSize: 11,
    color: '#333',
    fontWeight: '500',
  },
  weekAppointmentDoctor: {
    fontSize: 10,
    color: '#999',
    marginTop: 2,
  },
  dayContainer: {
    flex: 1,
  },
  dayHeader: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  dayHeaderText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#333',
    marginBottom: 4,
  },
  dayHeaderSubtext: {
    fontSize: 14,
    color: '#666',
  },
  dayAppointmentsList: {
    padding: 16,
    gap: 12,
  },
  dayAppointmentCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  dayAppointmentTime: {
    marginRight: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayAppointmentTimeText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#007AFF',
  },
  dayAppointmentContent: {
    flex: 1,
  },
  dayAppointmentTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  dayAppointmentDoctor: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  dayAppointmentStatus: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  dayAppointmentStatusText: {
    fontSize: 10,
    color: '#fff',
    fontWeight: '600',
  },
  emptyDay: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyDayText: {
    fontSize: 16,
    color: '#999',
    marginTop: 16,
  },
});
