/**
 * Reminders Service
 * Handles medication and appointment reminders using expo-notifications
 */

import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const REMINDERS_STORAGE_KEY = 'scheduled_reminders';

export interface MedicationReminder {
  id: string;
  medicationName: string;
  dosage: string;
  frequency: 'daily' | 'twice-daily' | 'three-times-daily' | 'as-needed';
  times: string[]; // e.g., ['09:00', '21:00']
  startDate: string;
  endDate?: string;
  notes?: string;
}

export interface AppointmentReminder {
  id: string;
  appointmentId: string;
  title: string;
  date: string;
  time: string;
  reminderTimes: number[]; // Minutes before appointment, e.g., [1440, 60] = 24h and 1h before
}

class RemindersService {
  /**
   * Schedule medication reminder
   */
  async scheduleMedicationReminder(reminder: MedicationReminder): Promise<void> {
    const notificationIds: string[] = [];

    for (const time of reminder.times) {
      const [hours, minutes] = time.split(':').map(Number);
      
      // Schedule daily notification
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Medication Reminder',
          body: `Time to take ${reminder.medicationName} - ${reminder.dosage}`,
          sound: true,
          data: {
            type: 'medication',
            reminderId: reminder.id,
          },
        },
        trigger: {
          hour: hours,
          minute: minutes,
          repeats: true,
        },
      });

      notificationIds.push(notificationId);
    }

    // Store reminder with notification IDs
    await this.saveReminder({
      ...reminder,
      notificationIds,
    });
  }

  /**
   * Schedule appointment reminder
   */
  async scheduleAppointmentReminder(reminder: AppointmentReminder): Promise<void> {
    const appointmentDate = new Date(`${reminder.date}T${reminder.time}`);
    const notificationIds: string[] = [];

    for (const minutesBefore of reminder.reminderTimes) {
      const reminderDate = new Date(appointmentDate.getTime() - minutesBefore * 60 * 1000);
      
      // Only schedule if reminder date is in the future
      if (reminderDate > new Date()) {
        const notificationId = await Notifications.scheduleNotificationAsync({
          content: {
            title: 'Appointment Reminder',
            body: `${reminder.title} in ${this.formatTimeUntil(minutesBefore)}`,
            sound: true,
            data: {
              type: 'appointment',
              appointmentId: reminder.appointmentId,
              reminderId: reminder.id,
            },
          },
          trigger: reminderDate,
        });

        notificationIds.push(notificationId);
      }
    }

    await this.saveReminder({
      ...reminder,
      notificationIds,
    });
  }

  /**
   * Cancel reminder
   */
  async cancelReminder(reminderId: string): Promise<void> {
    const reminders = await this.getReminders();
    const reminder = reminders.find((r: any) => r.id === reminderId);

    if (reminder && reminder.notificationIds) {
      for (const notificationId of reminder.notificationIds) {
        await Notifications.cancelScheduledNotificationAsync(notificationId);
      }
    }

    const updatedReminders = reminders.filter((r: any) => r.id !== reminderId);
    await AsyncStorage.setItem(REMINDERS_STORAGE_KEY, JSON.stringify(updatedReminders));
  }

  /**
   * Get all scheduled reminders
   */
  async getReminders(): Promise<any[]> {
    try {
      const remindersJson = await AsyncStorage.getItem(REMINDERS_STORAGE_KEY);
      return remindersJson ? JSON.parse(remindersJson) : [];
    } catch (error) {
      console.error('Error getting reminders:', error);
      return [];
    }
  }

  /**
   * Save reminder to storage
   */
  private async saveReminder(reminder: any): Promise<void> {
    const reminders = await this.getReminders();
    const existingIndex = reminders.findIndex((r: any) => r.id === reminder.id);
    
    if (existingIndex >= 0) {
      reminders[existingIndex] = reminder;
    } else {
      reminders.push(reminder);
    }

    await AsyncStorage.setItem(REMINDERS_STORAGE_KEY, JSON.stringify(reminders));
  }

  /**
   * Format time until appointment
   */
  private formatTimeUntil(minutes: number): string {
    if (minutes >= 1440) {
      const days = Math.floor(minutes / 1440);
      return `${days} day${days !== 1 ? 's' : ''}`;
    } else if (minutes >= 60) {
      const hours = Math.floor(minutes / 60);
      return `${hours} hour${hours !== 1 ? 's' : ''}`;
    } else {
      return `${minutes} minute${minutes !== 1 ? 's' : ''}`;
    }
  }
}

export const remindersService = new RemindersService();
