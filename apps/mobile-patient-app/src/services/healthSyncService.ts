/**
 * Health Records Sync Service
 * Integrates with Apple Health (iOS) and Google Fit (Android)
 */

import { Platform, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const HEALTH_SYNC_STORAGE_KEY = 'health_sync_settings';
const LAST_SYNC_KEY = 'health_last_sync';

export interface HealthSyncSettings {
  enabled: boolean;
  platform: 'apple-health' | 'google-fit' | null;
  syncTypes: HealthDataType[];
  autoSync: boolean;
  syncInterval: number; // minutes
}

export type HealthDataType = 
  | 'steps'
  | 'heart-rate'
  | 'blood-pressure'
  | 'weight'
  | 'height'
  | 'blood-glucose'
  | 'sleep'
  | 'medications'
  | 'workouts'
  | 'vitals';

export interface HealthData {
  type: HealthDataType;
  value: number;
  unit: string;
  date: string;
  source: string;
}

class HealthSyncService {
  /**
   * Initialize health sync platform
   */
  async initialize(): Promise<{ available: boolean; platform: string | null }> {
    try {
      if (Platform.OS === 'ios') {
        // Check if Apple Health is available
        // In production, use react-native-apple-healthkit
        const AppleHealthKit = require('react-native-apple-healthkit').default;
        
        return new Promise((resolve) => {
          AppleHealthKit.isAvailable((err: any, available: boolean) => {
            if (err || !available) {
              resolve({ available: false, platform: null });
            } else {
              resolve({ available: true, platform: 'apple-health' });
            }
          });
        });
      } else if (Platform.OS === 'android') {
        // Check if Google Fit is available
        // In production, use react-native-health
        const { GoogleFit } = require('react-native-health');
        
        try {
          const isAvailable = await GoogleFit.isAvailable();
          return { available: isAvailable, platform: isAvailable ? 'google-fit' : null };
        } catch (error) {
          return { available: false, platform: null };
        }
      }
      
      return { available: false, platform: null };
    } catch (error) {
      console.error('Error initializing health sync:', error);
      return { available: false, platform: null };
    }
  }

  /**
   * Request permissions for health data access
   */
  async requestPermissions(types: HealthDataType[]): Promise<boolean> {
    try {
      if (Platform.OS === 'ios') {
        const AppleHealthKit = require('react-native-apple-healthkit').default;
        const permissions = this.mapToAppleHealthPermissions(types);
        
        return new Promise((resolve) => {
          AppleHealthKit.initHealthKit(permissions, (error: any) => {
            resolve(!error);
          });
        });
      } else if (Platform.OS === 'android') {
        const { GoogleFit } = require('react-native-health');
        const scopes = this.mapToGoogleFitScopes(types);
        
        try {
          await GoogleFit.authorize({ scopes });
          return true;
        } catch (error) {
          return false;
        }
      }
      
      return false;
    } catch (error) {
      console.error('Error requesting permissions:', error);
      return false;
    }
  }

  /**
   * Get health sync settings
   */
  async getSettings(): Promise<HealthSyncSettings> {
    try {
      const settingsJson = await AsyncStorage.getItem(HEALTH_SYNC_STORAGE_KEY);
      if (settingsJson) {
        return JSON.parse(settingsJson);
      }
      
      // Default settings
      return {
        enabled: false,
        platform: null,
        syncTypes: [],
        autoSync: false,
        syncInterval: 60, // 1 hour
      };
    } catch (error) {
      console.error('Error getting health sync settings:', error);
      return {
        enabled: false,
        platform: null,
        syncTypes: [],
        autoSync: false,
        syncInterval: 60,
      };
    }
  }

  /**
   * Save health sync settings
   */
  async saveSettings(settings: HealthSyncSettings): Promise<void> {
    try {
      await AsyncStorage.setItem(HEALTH_SYNC_STORAGE_KEY, JSON.stringify(settings));
    } catch (error) {
      console.error('Error saving health sync settings:', error);
    }
  }

  /**
   * Sync health data from platform
   */
  async syncHealthData(types: HealthDataType[]): Promise<HealthData[]> {
    try {
      const settings = await this.getSettings();
      if (!settings.enabled || !settings.platform) {
        throw new Error('Health sync is not enabled');
      }

      const syncedData: HealthData[] = [];

      if (Platform.OS === 'ios' && settings.platform === 'apple-health') {
        const AppleHealthKit = require('react-native-apple-healthkit').default;
        
        for (const type of types) {
          try {
            const data = await this.fetchAppleHealthData(AppleHealthKit, type);
            syncedData.push(...data);
          } catch (error) {
            console.error(`Error syncing ${type}:`, error);
          }
        }
      } else if (Platform.OS === 'android' && settings.platform === 'google-fit') {
        const { GoogleFit } = require('react-native-health');
        
        for (const type of types) {
          try {
            const data = await this.fetchGoogleFitData(GoogleFit, type);
            syncedData.push(...data);
          } catch (error) {
            console.error(`Error syncing ${type}:`, error);
          }
        }
      }

      // Save last sync time
      await AsyncStorage.setItem(LAST_SYNC_KEY, new Date().toISOString());

      return syncedData;
    } catch (error) {
      console.error('Error syncing health data:', error);
      throw error;
    }
  }

  /**
   * Get last sync time
   */
  async getLastSyncTime(): Promise<Date | null> {
    try {
      const lastSync = await AsyncStorage.getItem(LAST_SYNC_KEY);
      return lastSync ? new Date(lastSync) : null;
    } catch (error) {
      return null;
    }
  }

  /**
   * Map health data types to Apple Health permissions
   */
  private mapToAppleHealthPermissions(types: HealthDataType[]): any {
    const permissions: any = {
      permissions: {
        read: [],
        write: [],
      },
    };

    types.forEach((type) => {
      switch (type) {
        case 'steps':
          permissions.permissions.read.push('StepCount');
          break;
        case 'heart-rate':
          permissions.permissions.read.push('HeartRate');
          break;
        case 'blood-pressure':
          permissions.permissions.read.push('BloodPressureSystolic', 'BloodPressureDiastolic');
          break;
        case 'weight':
          permissions.permissions.read.push('Weight');
          break;
        case 'height':
          permissions.permissions.read.push('Height');
          break;
        case 'blood-glucose':
          permissions.permissions.read.push('BloodGlucose');
          break;
        case 'sleep':
          permissions.permissions.read.push('SleepAnalysis');
          break;
        case 'workouts':
          permissions.permissions.read.push('Workout');
          break;
      }
    });

    return permissions;
  }

  /**
   * Map health data types to Google Fit scopes
   */
  private mapToGoogleFitScopes(types: HealthDataType[]): string[] {
    const scopes: string[] = [];

    types.forEach((type) => {
      switch (type) {
        case 'steps':
          scopes.push('https://www.googleapis.com/auth/fitness.activity.read');
          break;
        case 'heart-rate':
        case 'blood-pressure':
        case 'weight':
        case 'height':
        case 'blood-glucose':
          scopes.push('https://www.googleapis.com/auth/fitness.body.read');
          break;
        case 'sleep':
          scopes.push('https://www.googleapis.com/auth/fitness.sleep.read');
          break;
        case 'workouts':
          scopes.push('https://www.googleapis.com/auth/fitness.activity.read');
          break;
      }
    });

    return [...new Set(scopes)]; // Remove duplicates
  }

  /**
   * Fetch data from Apple Health
   */
  private async fetchAppleHealthData(AppleHealthKit: any, type: HealthDataType): Promise<HealthData[]> {
    return new Promise((resolve, reject) => {
      const endDate = new Date();
      const startDate = new Date(endDate.getTime() - 7 * 24 * 60 * 60 * 1000); // Last 7 days

      switch (type) {
        case 'steps':
          AppleHealthKit.getDailyStepCountSamples(
            { startDate: startDate.toISOString(), endDate: endDate.toISOString() },
            (err: any, results: any[]) => {
              if (err) reject(err);
              else {
                resolve(
                  results.map((r) => ({
                    type: 'steps',
                    value: r.value,
                    unit: 'steps',
                    date: r.startDate,
                    source: 'Apple Health',
                  }))
                );
              }
            }
          );
          break;
        case 'heart-rate':
          AppleHealthKit.getHeartRateSamples(
            { startDate: startDate.toISOString(), endDate: endDate.toISOString() },
            (err: any, results: any[]) => {
              if (err) reject(err);
              else {
                resolve(
                  results.map((r) => ({
                    type: 'heart-rate',
                    value: r.value,
                    unit: 'bpm',
                    date: r.startDate,
                    source: 'Apple Health',
                  }))
                );
              }
            }
          );
          break;
        default:
          resolve([]);
      }
    });
  }

  /**
   * Fetch data from Google Fit
   */
  private async fetchGoogleFitData(GoogleFit: any, type: HealthDataType): Promise<HealthData[]> {
    const endDate = new Date();
    const startDate = new Date(endDate.getTime() - 7 * 24 * 60 * 60 * 1000); // Last 7 days

    switch (type) {
      case 'steps':
        const stepData = await GoogleFit.getDailyStepCountSamples({
          startDate: startDate.toISOString(),
          endDate: endDate.toISOString(),
        });
        return stepData.map((d: any) => ({
          type: 'steps',
          value: d.value,
          unit: 'steps',
          date: d.date,
          source: 'Google Fit',
        }));
      case 'heart-rate':
        const heartRateData = await GoogleFit.getHeartRateSamples({
          startDate: startDate.toISOString(),
          endDate: endDate.toISOString(),
        });
        return heartRateData.map((d: any) => ({
          type: 'heart-rate',
          value: d.value,
          unit: 'bpm',
          date: d.date,
          source: 'Google Fit',
        }));
      default:
        return [];
    }
  }

  /**
   * Upload synced health data to backend
   */
  async uploadHealthData(data: HealthData[]): Promise<void> {
    try {
      // In production, send to backend API
      // await apiClient.post('/api/patient/health-records/sync', { data });
      console.log('Health data to upload:', data);
    } catch (error) {
      console.error('Error uploading health data:', error);
      throw error;
    }
  }
}

export const healthSyncService = new HealthSyncService();
