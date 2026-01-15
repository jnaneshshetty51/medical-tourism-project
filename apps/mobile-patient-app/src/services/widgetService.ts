/**
 * Widget Service
 * Handles iOS and Android home screen widgets
 */

import { Platform, Alert } from 'react-native';

export interface WidgetData {
  casesCount: number;
  upcomingAppointments: number;
  unreadMessages: number;
  unreadNotifications: number;
  nextAppointment?: {
    date: string;
    time: string;
    type: string;
  };
}

class WidgetService {
  /**
   * Update widget data
   * In production, this would use App Groups (iOS) or SharedPreferences (Android)
   */
  async updateWidgetData(data: WidgetData): Promise<void> {
    try {
      if (Platform.OS === 'ios') {
        // iOS Widget Extension would read from App Group
        // UserDefaults(suiteName: "group.com.hospenz.patient")?.set(data, forKey: "widgetData")
        console.log('iOS Widget data updated:', data);
      } else if (Platform.OS === 'android') {
        // Android Widget would read from SharedPreferences
        // SharedPreferences prefs = context.getSharedPreferences("widget_prefs", Context.MODE_PRIVATE)
        console.log('Android Widget data updated:', data);
      }
    } catch (error) {
      console.error('Error updating widget data:', error);
    }
  }

  /**
   * Show widget configuration instructions
   */
  showWidgetInstructions(): void {
    Alert.alert(
      'Add Widget',
      Platform.OS === 'ios'
        ? 'To add a widget:\n1. Long press on your home screen\n2. Tap the + button\n3. Search for "Hospenz"\n4. Select widget size and tap "Add Widget"'
        : 'To add a widget:\n1. Long press on your home screen\n2. Tap "Widgets"\n3. Find "Hospenz"\n4. Drag to your home screen',
      [{ text: 'OK' }]
    );
  }
}

export const widgetService = new WidgetService();
