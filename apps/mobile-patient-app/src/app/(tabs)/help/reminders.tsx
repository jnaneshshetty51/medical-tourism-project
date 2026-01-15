/**
 * Patient App - Reminders Screen
 * Manage medication and appointment reminders
 */

import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Switch } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useState, useEffect } from 'react';
import { remindersService, MedicationReminder, AppointmentReminder } from '@services/remindersService';
import { appointmentsService } from '@services/api/appointments';
import { useTranslation } from 'react-i18next';

export default function RemindersScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const [reminders, setReminders] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'medication' | 'appointment'>('medication');

  const { data: appointmentsData } = useQuery({
    queryKey: ['patient-appointments'],
    queryFn: () => appointmentsService.getAll({ filter: 'upcoming' }),
  });

  useEffect(() => {
    loadReminders();
  }, []);

  const loadReminders = async () => {
    const loadedReminders = await remindersService.getReminders();
    setReminders(loadedReminders);
  };

  const handleScheduleAppointmentReminder = async (appointment: any) => {
    const reminder: AppointmentReminder = {
      id: `appt-${appointment.id}`,
      appointmentId: appointment.id,
      title: appointment.type || 'Appointment',
      date: appointment.date,
      time: appointment.time,
      reminderTimes: [1440, 60], // 24 hours and 1 hour before
    };

    await remindersService.scheduleAppointmentReminder(reminder);
    await loadReminders();
    Alert.alert('Success', 'Appointment reminder scheduled');
  };

  const handleToggleReminder = async (reminderId: string, enabled: boolean) => {
    if (enabled) {
      // Re-enable reminder
      Alert.alert('Info', 'Reminder will be re-enabled');
    } else {
      await remindersService.cancelReminder(reminderId);
      await loadReminders();
      Alert.alert('Success', 'Reminder cancelled');
    }
  };

  const medicationReminders = reminders.filter((r) => r.type === 'medication' || r.medicationName);
  const appointmentReminders = reminders.filter((r) => r.type === 'appointment' || r.appointmentId);

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Reminders</Text>
        <Text style={styles.subtitle}>Manage your medication and appointment reminders</Text>
      </View>

      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'medication' && styles.tabActive]}
          onPress={() => setActiveTab('medication')}
        >
          <Ionicons name="medical" size={20} color={activeTab === 'medication' ? '#007AFF' : '#666'} />
          <Text style={[styles.tabText, activeTab === 'medication' && styles.tabTextActive]}>
            Medication
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'appointment' && styles.tabActive]}
          onPress={() => setActiveTab('appointment')}
        >
          <Ionicons name="calendar" size={20} color={activeTab === 'appointment' ? '#007AFF' : '#666'} />
          <Text style={[styles.tabText, activeTab === 'appointment' && styles.tabTextActive]}>
            Appointments
          </Text>
        </TouchableOpacity>
      </View>

      {activeTab === 'medication' ? (
        <View style={styles.content}>
          {medicationReminders.length === 0 ? (
            <View style={styles.empty}>
              <Ionicons name="medical-outline" size={64} color="#ccc" />
              <Text style={styles.emptyText}>No medication reminders</Text>
              <Text style={styles.emptySubtext}>
                Add medication reminders to never miss a dose
              </Text>
              <TouchableOpacity
                style={styles.addButton}
                onPress={() => router.push('/(tabs)/help/profile/medical')}
              >
                <Ionicons name="add" size={20} color="#fff" />
                <Text style={styles.addButtonText}>Add Medication</Text>
              </TouchableOpacity>
            </View>
          ) : (
            medicationReminders.map((reminder) => (
              <View key={reminder.id} style={styles.reminderCard}>
                <View style={styles.reminderHeader}>
                  <View style={styles.reminderIcon}>
                    <Ionicons name="medical" size={24} color="#007AFF" />
                  </View>
                  <View style={styles.reminderContent}>
                    <Text style={styles.reminderTitle}>{reminder.medicationName}</Text>
                    <Text style={styles.reminderSubtitle}>{reminder.dosage}</Text>
                    <Text style={styles.reminderTimes}>
                      Times: {reminder.times?.join(', ')}
                    </Text>
                  </View>
                  <Switch
                    value={!!reminder.notificationIds?.length}
                    onValueChange={(value) => handleToggleReminder(reminder.id, value)}
                  />
                </View>
              </View>
            ))
          )}
        </View>
      ) : (
        <View style={styles.content}>
          {appointmentReminders.length === 0 && (!appointmentsData?.appointments || appointmentsData.appointments.length === 0) ? (
            <View style={styles.empty}>
              <Ionicons name="calendar-outline" size={64} color="#ccc" />
              <Text style={styles.emptyText}>No appointment reminders</Text>
              <Text style={styles.emptySubtext}>
                Schedule reminders for your upcoming appointments
              </Text>
            </View>
          ) : (
            <>
              {appointmentsData?.appointments
                ?.filter((apt: any) => !appointmentReminders.find((r) => r.appointmentId === apt.id))
                .map((appointment: any) => (
                  <View key={appointment.id} style={styles.appointmentCard}>
                    <View style={styles.appointmentInfo}>
                      <Text style={styles.appointmentTitle}>
                        {appointment.type || 'Appointment'}
                      </Text>
                      <Text style={styles.appointmentDate}>
                        {new Date(appointment.date).toLocaleDateString()} at {appointment.time}
                      </Text>
                    </View>
                    <TouchableOpacity
                      style={styles.scheduleButton}
                      onPress={() => handleScheduleAppointmentReminder(appointment)}
                    >
                      <Ionicons name="notifications-outline" size={20} color="#007AFF" />
                      <Text style={styles.scheduleButtonText}>Set Reminder</Text>
                    </TouchableOpacity>
                  </View>
                ))}
              {appointmentReminders.map((reminder) => (
                <View key={reminder.id} style={styles.reminderCard}>
                  <View style={styles.reminderHeader}>
                    <View style={styles.reminderIcon}>
                      <Ionicons name="calendar" size={24} color="#34C759" />
                    </View>
                    <View style={styles.reminderContent}>
                      <Text style={styles.reminderTitle}>{reminder.title}</Text>
                      <Text style={styles.reminderSubtitle}>
                        {new Date(reminder.date).toLocaleDateString()} at {reminder.time}
                      </Text>
                      <Text style={styles.reminderTimes}>
                        Reminders: {reminder.reminderTimes?.map((m: number) => {
                          if (m >= 1440) return `${m / 1440}d`;
                          if (m >= 60) return `${m / 60}h`;
                          return `${m}m`;
                        }).join(', ')} before
                      </Text>
                    </View>
                    <Switch
                      value={!!reminder.notificationIds?.length}
                      onValueChange={(value) => handleToggleReminder(reminder.id, value)}
                    />
                  </View>
                </View>
              ))}
            </>
          )}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#fff',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    padding: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 8,
    gap: 8,
  },
  tabActive: {
    backgroundColor: '#f0f9ff',
  },
  tabText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  tabTextActive: {
    color: '#007AFF',
    fontWeight: '600',
  },
  content: {
    padding: 20,
  },
  reminderCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  reminderHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  reminderIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#f0f9ff',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  reminderContent: {
    flex: 1,
  },
  reminderTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  reminderSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  reminderTimes: {
    fontSize: 12,
    color: '#999',
  },
  appointmentCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
  appointmentDate: {
    fontSize: 14,
    color: '#666',
  },
  scheduleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    backgroundColor: '#f0f9ff',
    borderRadius: 8,
    gap: 6,
  },
  scheduleButtonText: {
    color: '#007AFF',
    fontSize: 14,
    fontWeight: '600',
  },
  empty: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    color: '#666',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    marginBottom: 24,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#007AFF',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    gap: 8,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
