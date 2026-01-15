/**
 * Appointment Calendar Component
 * Displays appointments in a calendar view
 */

import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Calendar, DateData } from 'react-native-calendars';
import { Ionicons } from '@expo/vector-icons';

interface Appointment {
  id: string;
  date: string;
  title: string;
  status: string;
  type: string;
  meetingLink?: string;
  case?: {
    patient?: {
      name: string;
    };
  };
}

interface AppointmentCalendarProps {
  appointments: Appointment[];
  onDateSelect?: (date: string) => void;
  onAppointmentPress?: (appointment: Appointment) => void;
}

export default function AppointmentCalendar({
  appointments,
  onDateSelect,
  onAppointmentPress,
}: AppointmentCalendarProps) {
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );

  // Create marked dates from appointments
  const markedDates = useMemo(() => {
    const marked: any = {};

    appointments.forEach((appointment) => {
      const date = new Date(appointment.date).toISOString().split('T')[0];
      
      if (!marked[date]) {
        marked[date] = {
          marked: true,
          dots: [],
        };
      }

      // Add dot for appointment type
      const dotColor = getStatusColor(appointment.status);
      marked[date].dots.push({
        color: dotColor,
        selectedColor: dotColor,
      });

      // If multiple appointments, show as multi-dot
      if (marked[date].dots.length > 1) {
        marked[date].marked = false;
      }
    });

    // Mark selected date
    if (marked[selectedDate]) {
      marked[selectedDate].selected = true;
      marked[selectedDate].selectedColor = '#007AFF';
    } else {
      marked[selectedDate] = {
        selected: true,
        selectedColor: '#007AFF',
      };
    }

    return marked;
  }, [appointments, selectedDate]);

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

  const handleDayPress = (day: DateData) => {
    setSelectedDate(day.dateString);
    if (onDateSelect) {
      onDateSelect(day.dateString);
    }
  };

  // Get appointments for selected date
  const selectedDateAppointments = useMemo(() => {
    return appointments.filter((appointment) => {
      const appointmentDate = new Date(appointment.date).toISOString().split('T')[0];
      return appointmentDate === selectedDate;
    });
  }, [appointments, selectedDate]);

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <View style={styles.container}>
      <Calendar
        current={selectedDate}
        onDayPress={handleDayPress}
        markedDates={markedDates}
        markingType="multi-dot"
        theme={{
          backgroundColor: '#ffffff',
          calendarBackground: '#ffffff',
          textSectionTitleColor: '#666',
          selectedDayBackgroundColor: '#007AFF',
          selectedDayTextColor: '#ffffff',
          todayTextColor: '#007AFF',
          dayTextColor: '#333',
          textDisabledColor: '#ccc',
          dotColor: '#007AFF',
          selectedDotColor: '#ffffff',
          arrowColor: '#007AFF',
          monthTextColor: '#333',
          indicatorColor: '#007AFF',
          textDayFontWeight: '500',
          textMonthFontWeight: 'bold',
          textDayHeaderFontWeight: '600',
          textDayFontSize: 16,
          textMonthFontSize: 18,
          textDayHeaderFontSize: 13,
        }}
        style={styles.calendar}
      />

      {/* Selected Date Appointments */}
      {selectedDateAppointments.length > 0 && (
        <View style={styles.appointmentsList}>
          <Text style={styles.sectionTitle}>
            Appointments on {new Date(selectedDate).toLocaleDateString('en-US', {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
            })}
          </Text>
          {selectedDateAppointments.map((appointment) => (
            <TouchableOpacity
              key={appointment.id}
              style={styles.appointmentCard}
              onPress={() => onAppointmentPress?.(appointment)}
            >
              <View style={styles.appointmentHeader}>
                <View style={[styles.statusDot, { backgroundColor: getStatusColor(appointment.status) }]} />
                <View style={styles.appointmentInfo}>
                  <Text style={styles.appointmentTitle}>{appointment.title}</Text>
                  {appointment.case?.patient && (
                    <Text style={styles.patientName}>
                      Patient: {appointment.case.patient.name}
                    </Text>
                  )}
                </View>
                <Text style={styles.appointmentTime}>
                  {formatTime(appointment.date)}
                </Text>
              </View>
              <View style={styles.appointmentMeta}>
                <View style={[styles.statusBadge, { backgroundColor: `${getStatusColor(appointment.status)}20` }]}>
                  <Text style={[styles.statusText, { color: getStatusColor(appointment.status) }]}>
                    {appointment.status}
                  </Text>
                </View>
                {appointment.meetingLink && (
                  <View style={styles.videoBadge}>
                    <Ionicons name="videocam" size={14} color="#007AFF" />
                    <Text style={styles.videoText}>Video</Text>
                  </View>
                )}
              </View>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {selectedDateAppointments.length === 0 && (
        <View style={styles.emptyState}>
          <Ionicons name="calendar-outline" size={48} color="#ccc" />
          <Text style={styles.emptyText}>No appointments on this date</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  calendar: {
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    paddingBottom: 10,
  },
  appointmentsList: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  appointmentCard: {
    backgroundColor: '#f9f9f9',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  appointmentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 12,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  appointmentInfo: {
    flex: 1,
  },
  appointmentTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  patientName: {
    fontSize: 14,
    color: '#666',
  },
  appointmentTime: {
    fontSize: 14,
    fontWeight: '600',
    color: '#007AFF',
  },
  appointmentMeta: {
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
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    marginTop: 12,
  },
});
