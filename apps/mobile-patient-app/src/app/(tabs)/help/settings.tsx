/**
 * Patient App - Settings Screen
 */

import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, Alert, Platform } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { settingsService } from '@services/api/settings';
import { useAuthStore } from '@store/authStore';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useBiometricAuth } from '@hooks/useBiometricAuth';
import { useOfflineMode } from '@hooks/useOfflineMode';
import { useTheme } from '@contexts/ThemeContext';

export default function SettingsScreen() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { logout } = useAuthStore();
  const { isAvailable, isEnabled, enableBiometric, disableBiometric } = useBiometricAuth();
  const { isOffline, queueLength } = useOfflineMode();
  const { mode, setMode, isDark } = useTheme();

  const { data, isLoading } = useQuery({
    queryKey: ['patient-settings'],
    queryFn: () => settingsService.get(),
  });

  const updateMutation = useMutation({
    mutationFn: (data: any) => settingsService.update(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['patient-settings'] });
      Alert.alert('Success', 'Settings updated successfully');
    },
    onError: (error: any) => {
      Alert.alert('Error', error.message || 'Failed to update settings');
    },
  });

  const changePasswordMutation = useMutation({
    mutationFn: (data: { currentPassword: string; newPassword: string }) =>
      settingsService.changePassword(data),
    onSuccess: () => {
      Alert.alert('Success', 'Password changed successfully');
    },
    onError: (error: any) => {
      Alert.alert('Error', error.message || 'Failed to change password');
    },
  });

  const handleNotificationToggle = (key: string, value: boolean) => {
    const currentSettings = data?.settings || {};
    updateMutation.mutate({
      notificationPreferences: {
        ...currentSettings.notificationPreferences,
        [key]: value,
      },
    });
  };

  const handlePrivacyToggle = (key: string, value: boolean) => {
    const currentSettings = data?.settings || {};
    updateMutation.mutate({
      privacy: {
        ...currentSettings.privacy,
        [key]: value,
      },
    });
  };

  const handleChangePassword = () => {
    // For now, show an alert. In production, use a modal with input fields
    Alert.alert(
      'Change Password',
      'Password change feature will be available soon. Please use the web interface to change your password.',
      [{ text: 'OK' }]
    );
  };

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          await logout();
          router.replace('/(auth)/login');
        },
      },
    ]);
  };

  if (isLoading && !data) {
    return (
      <View style={styles.center}>
        <Text>Loading settings...</Text>
      </View>
    );
  }

  const settings = data?.settings || {};

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Settings</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Notification Channels</Text>
        <Text style={styles.sectionDescription}>Choose how you want to receive notifications</Text>
        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Ionicons name="mail" size={20} color="#666" />
            <View style={styles.settingTextContainer}>
              <Text style={styles.settingLabel}>Email Notifications</Text>
              <Text style={styles.settingDescription}>Receive notifications via email</Text>
            </View>
          </View>
          <Switch
            value={settings.notificationPreferences?.email ?? true}
            onValueChange={(value: boolean) => handleNotificationToggle('email', value)}
          />
        </View>
        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Ionicons name="phone-portrait" size={20} color="#666" />
            <View style={styles.settingTextContainer}>
              <Text style={styles.settingLabel}>SMS Notifications</Text>
              <Text style={styles.settingDescription}>Receive notifications via SMS</Text>
            </View>
          </View>
          <Switch
            value={settings.notificationPreferences?.sms ?? false}
            onValueChange={(value: boolean) => handleNotificationToggle('sms', value)}
          />
        </View>
        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Ionicons name="notifications" size={20} color="#666" />
            <View style={styles.settingTextContainer}>
              <Text style={styles.settingLabel}>Push Notifications</Text>
              <Text style={styles.settingDescription}>Receive push notifications on your device</Text>
            </View>
          </View>
          <Switch
            value={settings.notificationPreferences?.push ?? true}
            onValueChange={(value: boolean) => handleNotificationToggle('push', value)}
          />
        </View>
        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Ionicons name="chatbubbles" size={20} color="#666" />
            <View style={styles.settingTextContainer}>
              <Text style={styles.settingLabel}>In-App Notifications</Text>
              <Text style={styles.settingDescription}>Show notifications within the app</Text>
            </View>
          </View>
          <Switch
            value={settings.notificationPreferences?.inApp ?? true}
            onValueChange={(value: boolean) => handleNotificationToggle('inApp', value)}
          />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>What to Notify Me About</Text>
        <Text style={styles.sectionDescription}>Choose which events trigger notifications</Text>
        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Ionicons name="document-text" size={20} color="#666" />
            <View style={styles.settingTextContainer}>
              <Text style={styles.settingLabel}>Case Updates</Text>
              <Text style={styles.settingDescription}>When your case status changes</Text>
            </View>
          </View>
          <Switch
            value={settings.notificationPreferences?.caseUpdates ?? true}
            onValueChange={(value: boolean) => handleNotificationToggle('caseUpdates', value)}
          />
        </View>
        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Ionicons name="receipt" size={20} color="#666" />
            <View style={styles.settingTextContainer}>
              <Text style={styles.settingLabel}>New Quotes</Text>
              <Text style={styles.settingDescription}>When you receive new treatment quotes</Text>
            </View>
          </View>
          <Switch
            value={settings.notificationPreferences?.quotes ?? true}
            onValueChange={(value: boolean) => handleNotificationToggle('quotes', value)}
          />
        </View>
        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Ionicons name="close-circle" size={20} color="#666" />
            <View style={styles.settingTextContainer}>
              <Text style={styles.settingLabel}>Quote Rejections</Text>
              <Text style={styles.settingDescription}>When quotes are rejected or updated</Text>
            </View>
          </View>
          <Switch
            value={settings.notificationPreferences?.quoteRejected ?? true}
            onValueChange={(value: boolean) => handleNotificationToggle('quoteRejected', value)}
          />
        </View>
        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Ionicons name="chatbubble-ellipses" size={20} color="#666" />
            <View style={styles.settingTextContainer}>
              <Text style={styles.settingLabel}>Messages</Text>
              <Text style={styles.settingDescription}>When you receive new messages</Text>
            </View>
          </View>
          <Switch
            value={settings.notificationPreferences?.messages ?? true}
            onValueChange={(value: boolean) => handleNotificationToggle('messages', value)}
          />
        </View>
        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Ionicons name="card" size={20} color="#666" />
            <View style={styles.settingTextContainer}>
              <Text style={styles.settingLabel}>Payment Updates</Text>
              <Text style={styles.settingDescription}>Payment confirmations and reminders</Text>
            </View>
          </View>
          <Switch
            value={settings.notificationPreferences?.payments ?? true}
            onValueChange={(value: boolean) => handleNotificationToggle('payments', value)}
          />
        </View>
        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Ionicons name="folder" size={20} color="#666" />
            <View style={styles.settingTextContainer}>
              <Text style={styles.settingLabel}>Document Uploads</Text>
              <Text style={styles.settingDescription}>When documents are uploaded or requested</Text>
            </View>
          </View>
          <Switch
            value={settings.notificationPreferences?.documents ?? true}
            onValueChange={(value: boolean) => handleNotificationToggle('documents', value)}
          />
        </View>
        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Ionicons name="calendar" size={20} color="#666" />
            <View style={styles.settingTextContainer}>
              <Text style={styles.settingLabel}>Appointment Reminders</Text>
              <Text style={styles.settingDescription}>Reminders for upcoming appointments</Text>
            </View>
          </View>
          <Switch
            value={settings.notificationPreferences?.appointments ?? true}
            onValueChange={(value: boolean) => handleNotificationToggle('appointments', value)}
          />
        </View>
        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Ionicons name="checkmark-circle" size={20} color="#666" />
            <View style={styles.settingTextContainer}>
              <Text style={styles.settingLabel}>Task Updates</Text>
              <Text style={styles.settingDescription}>When tasks are assigned or completed</Text>
            </View>
          </View>
          <Switch
            value={settings.notificationPreferences?.tasks ?? true}
            onValueChange={(value: boolean) => handleNotificationToggle('tasks', value)}
          />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Notification Digest</Text>
        <Text style={styles.sectionDescription}>Receive summaries instead of individual notifications</Text>
        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Ionicons name="sunny" size={20} color="#666" />
            <View style={styles.settingTextContainer}>
              <Text style={styles.settingLabel}>Daily Digest</Text>
              <Text style={styles.settingDescription}>Receive a daily summary of all updates</Text>
            </View>
          </View>
          <Switch
            value={settings.notificationPreferences?.dailyDigest ?? false}
            onValueChange={(value: boolean) => handleNotificationToggle('dailyDigest', value)}
          />
        </View>
        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Ionicons name="calendar-outline" size={20} color="#666" />
            <View style={styles.settingTextContainer}>
              <Text style={styles.settingLabel}>Weekly Digest</Text>
              <Text style={styles.settingDescription}>Receive a weekly summary of all updates</Text>
            </View>
          </View>
          <Switch
            value={settings.notificationPreferences?.weeklyDigest ?? false}
            onValueChange={(value: boolean) => handleNotificationToggle('weeklyDigest', value)}
          />
        </View>
        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Ionicons name="moon" size={20} color="#666" />
            <View style={styles.settingTextContainer}>
              <Text style={styles.settingLabel}>Quiet Hours</Text>
              <Text style={styles.settingDescription}>Pause notifications during specific hours</Text>
              {settings.notificationPreferences?.quietHoursEnabled && (
                <Text style={styles.settingSubtext}>
                  {settings.notificationPreferences?.quietHoursStart || '22:00'} - {settings.notificationPreferences?.quietHoursEnd || '08:00'}
                </Text>
              )}
            </View>
          </View>
          <Switch
            value={settings.notificationPreferences?.quietHoursEnabled ?? false}
            onValueChange={(value: boolean) => handleNotificationToggle('quietHoursEnabled', value)}
          />
        </View>
        {settings.notificationPreferences?.quietHoursEnabled && (
          <>
            <TouchableOpacity
              style={styles.settingItem}
              onPress={() => {
                Alert.prompt(
                  'Quiet Hours Start',
                  'Enter start time (HH:MM format, e.g., 22:00)',
                  [
                    { text: 'Cancel', style: 'cancel' },
                    {
                      text: 'Save',
                      onPress: (time) => {
                        if (time && /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/.test(time)) {
                          const currentSettings = data?.settings || {};
                          updateMutation.mutate({
                            notificationPreferences: {
                              ...currentSettings.notificationPreferences,
                              quietHoursStart: time,
                            },
                          });
                        } else {
                          Alert.alert('Error', 'Invalid time format. Please use HH:MM format (e.g., 22:00)');
                        }
                      },
                    },
                  ],
                  'plain-text',
                  settings.notificationPreferences?.quietHoursStart || '22:00'
                );
              }}
            >
              <View style={styles.settingInfo}>
                <Ionicons name="time" size={20} color="#666" />
                <View style={styles.settingTextContainer}>
                  <Text style={styles.settingLabel}>Start Time</Text>
                  <Text style={styles.settingDescription}>
                    {settings.notificationPreferences?.quietHoursStart || '22:00'}
                  </Text>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#999" />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.settingItem}
              onPress={() => {
                Alert.prompt(
                  'Quiet Hours End',
                  'Enter end time (HH:MM format, e.g., 08:00)',
                  [
                    { text: 'Cancel', style: 'cancel' },
                    {
                      text: 'Save',
                      onPress: (time) => {
                        if (time && /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/.test(time)) {
                          const currentSettings = data?.settings || {};
                          updateMutation.mutate({
                            notificationPreferences: {
                              ...currentSettings.notificationPreferences,
                              quietHoursEnd: time,
                            },
                          });
                        } else {
                          Alert.alert('Error', 'Invalid time format. Please use HH:MM format (e.g., 08:00)');
                        }
                      },
                    },
                  ],
                  'plain-text',
                  settings.notificationPreferences?.quietHoursEnd || '08:00'
                );
              }}
            >
              <View style={styles.settingInfo}>
                <Ionicons name="time" size={20} color="#666" />
                <View style={styles.settingTextContainer}>
                  <Text style={styles.settingLabel}>End Time</Text>
                  <Text style={styles.settingDescription}>
                    {settings.notificationPreferences?.quietHoursEnd || '08:00'}
                  </Text>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#999" />
            </TouchableOpacity>
          </>
        )}
        {(settings.notificationPreferences?.dailyDigest || settings.notificationPreferences?.weeklyDigest) && (
          <TouchableOpacity
            style={styles.settingItem}
            onPress={() => {
              Alert.prompt(
                'Digest Time',
                'Enter time to receive digest (HH:MM format, e.g., 09:00)',
                [
                  { text: 'Cancel', style: 'cancel' },
                  {
                    text: 'Save',
                    onPress: (time) => {
                      if (time && /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/.test(time)) {
                        const currentSettings = data?.settings || {};
                        updateMutation.mutate({
                          notificationPreferences: {
                            ...currentSettings.notificationPreferences,
                            digestTime: time,
                          },
                        });
                      } else {
                        Alert.alert('Error', 'Invalid time format. Please use HH:MM format (e.g., 09:00)');
                      }
                    },
                  },
                ],
                'plain-text',
                settings.notificationPreferences?.digestTime || '09:00'
              );
            }}
          >
            <View style={styles.settingInfo}>
              <Ionicons name="time-outline" size={20} color="#666" />
              <View style={styles.settingTextContainer}>
                <Text style={styles.settingLabel}>Digest Time</Text>
                <Text style={styles.settingDescription}>
                  {settings.notificationPreferences?.digestTime || '09:00'}
                </Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#999" />
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Account</Text>
        <TouchableOpacity
          style={styles.settingItem}
          onPress={handleChangePassword}
        >
          <View style={styles.settingInfo}>
            <Ionicons name="lock-closed" size={20} color="#666" />
            <Text style={styles.settingLabel}>Change Password</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#999" />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.settingItem}
          onPress={() => router.push('/(tabs)/help/health-sync')}
        >
          <View style={styles.settingInfo}>
            <Ionicons name="fitness" size={20} color="#666" />
            <View style={styles.settingTextContainer}>
              <Text style={styles.settingLabel}>Health Records Sync</Text>
              <Text style={styles.settingDescription}>
                Sync with Apple Health or Google Fit
              </Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#999" />
        </TouchableOpacity>
        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Ionicons name="shield-checkmark" size={20} color="#666" />
            <Text style={styles.settingLabel}>Two-Factor Authentication</Text>
          </View>
          <Switch
            value={settings.twoFactorEnabled || false}
            onValueChange={(value: boolean) =>
              updateMutation.mutate({ twoFactorEnabled: value })
            }
          />
        </View>
        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Ionicons name={isDark ? 'moon' : 'sunny'} size={20} color="#666" />
            <View style={styles.settingTextContainer}>
              <Text style={styles.settingLabel}>Dark Mode</Text>
              <Text style={styles.settingDescription}>
                {mode === 'auto' ? 'Automatic' : mode === 'dark' ? 'Dark' : 'Light'}
              </Text>
            </View>
          </View>
          <TouchableOpacity
            onPress={() => {
              const modes: Array<'light' | 'dark' | 'auto'> = ['light', 'dark', 'auto'];
              const currentIndex = modes.indexOf(mode);
              const nextIndex = (currentIndex + 1) % modes.length;
              setMode(modes[nextIndex]);
            }}
          >
            <Text style={styles.themeButton}>
              {mode === 'auto' ? 'Auto' : mode === 'dark' ? 'Dark' : 'Light'}
            </Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity
          style={styles.settingItem}
          onPress={() => router.push('/(tabs)/help/accessibility')}
        >
          <View style={styles.settingInfo}>
            <Ionicons name="accessibility" size={20} color="#666" />
            <View style={styles.settingTextContainer}>
              <Text style={styles.settingLabel}>Accessibility</Text>
              <Text style={styles.settingDescription}>
                Font size, contrast, and motion settings
              </Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#999" />
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Widgets & Watch</Text>
        <TouchableOpacity
          style={styles.settingItem}
          onPress={() => {
            const { widgetService } = require('@services/widgetService');
            widgetService.showWidgetInstructions();
          }}
        >
          <View style={styles.settingInfo}>
            <Ionicons name="grid" size={20} color="#666" />
            <View style={styles.settingTextContainer}>
              <Text style={styles.settingLabel}>Home Screen Widget</Text>
              <Text style={styles.settingDescription}>
                Add widget to home screen for quick access
              </Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#999" />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.settingItem}
          onPress={() => {
            const { watchService } = require('@services/watchService');
            watchService.showWatchInstructions();
          }}
        >
          <View style={styles.settingInfo}>
            <Ionicons name={Platform.OS === 'ios' ? 'watch' : 'watch-outline'} size={20} color="#666" />
            <View style={styles.settingTextContainer}>
              <Text style={styles.settingLabel}>
                {Platform.OS === 'ios' ? 'Apple Watch' : 'Wear OS'}
              </Text>
              <Text style={styles.settingDescription}>
                Connect your smartwatch for health data and notifications
              </Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#999" />
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Privacy & Data Sharing</Text>
        <Text style={styles.sectionDescription}>Control who can see your information</Text>
        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Ionicons name="person" size={20} color="#666" />
            <View style={styles.settingTextContainer}>
              <Text style={styles.settingLabel}>Profile Visibility</Text>
              <Text style={styles.settingDescription}>Make your profile visible to hospitals</Text>
            </View>
          </View>
          <Switch
            value={settings.privacy?.profileVisible ?? true}
            onValueChange={(value: boolean) => handlePrivacyToggle('profileVisible', value)}
          />
        </View>
        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Ionicons name="document-text" size={20} color="#666" />
            <View style={styles.settingTextContainer}>
              <Text style={styles.settingLabel}>Share Medical History</Text>
              <Text style={styles.settingDescription}>Allow hospitals to view your medical history</Text>
            </View>
          </View>
          <Switch
            value={settings.privacy?.shareMedicalHistory ?? false}
            onValueChange={(value: boolean) => handlePrivacyToggle('shareMedicalHistory', value)}
          />
        </View>
        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Ionicons name="call" size={20} color="#666" />
            <View style={styles.settingTextContainer}>
              <Text style={styles.settingLabel}>Share Contact Information</Text>
              <Text style={styles.settingDescription}>Allow hospitals to contact you directly</Text>
            </View>
          </View>
          <Switch
            value={settings.privacy?.shareContactInfo ?? false}
            onValueChange={(value: boolean) => handlePrivacyToggle('shareContactInfo', value)}
          />
        </View>
        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Ionicons name="business" size={20} color="#666" />
            <View style={styles.settingTextContainer}>
              <Text style={styles.settingLabel}>Share with Hospitals</Text>
              <Text style={styles.settingDescription}>Allow hospitals to access your case information</Text>
            </View>
          </View>
          <Switch
            value={settings.privacy?.shareWithHospitals ?? false}
            onValueChange={(value: boolean) => handlePrivacyToggle('shareWithHospitals', value)}
          />
        </View>
        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Ionicons name="medical" size={20} color="#666" />
            <View style={styles.settingTextContainer}>
              <Text style={styles.settingLabel}>Share with Doctors</Text>
              <Text style={styles.settingDescription}>Allow doctors to view your medical information</Text>
            </View>
          </View>
          <Switch
            value={settings.privacy?.shareWithDoctors ?? false}
            onValueChange={(value: boolean) => handlePrivacyToggle('shareWithDoctors', value)}
          />
        </View>
        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Ionicons name="bar-chart" size={20} color="#666" />
            <View style={styles.settingTextContainer}>
              <Text style={styles.settingLabel}>Data Analytics</Text>
              <Text style={styles.settingDescription}>Allow anonymized data for analytics and improvements</Text>
            </View>
          </View>
          <Switch
            value={settings.privacy?.allowDataAnalytics ?? true}
            onValueChange={(value: boolean) => handlePrivacyToggle('allowDataAnalytics', value)}
          />
        </View>
        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Ionicons name="list" size={20} color="#666" />
            <View style={styles.settingTextContainer}>
              <Text style={styles.settingLabel}>Show in Directory</Text>
              <Text style={styles.settingDescription}>Include your profile in public directories</Text>
            </View>
          </View>
          <Switch
            value={settings.privacy?.showInDirectory ?? false}
            onValueChange={(value: boolean) => handlePrivacyToggle('showInDirectory', value)}
          />
        </View>
        <TouchableOpacity
          style={styles.settingItem}
          onPress={() => {
            Alert.alert(
              'Data Export',
              'Would you like to export your data?',
              [
                { text: 'Cancel', style: 'cancel' },
                {
                  text: 'Export',
                  onPress: () => {
                    Alert.alert('Info', 'Data export feature will be available soon. Please contact support for data export requests.');
                  },
                },
              ]
            );
          }}
        >
          <View style={styles.settingInfo}>
            <Ionicons name="download" size={20} color="#666" />
            <View style={styles.settingTextContainer}>
              <Text style={styles.settingLabel}>Export My Data</Text>
              <Text style={styles.settingDescription}>Download a copy of your data</Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#999" />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.settingItem}
          onPress={() => {
            Alert.alert(
              'Delete Account',
              'Are you sure you want to delete your account? This action cannot be undone.',
              [
                { text: 'Cancel', style: 'cancel' },
                {
                  text: 'Delete',
                  style: 'destructive',
                  onPress: () => {
                    Alert.alert('Info', 'Account deletion feature will be available soon. Please contact support for account deletion requests.');
                  },
                },
              ]
            );
          }}
        >
          <View style={styles.settingInfo}>
            <Ionicons name="trash" size={20} color="#ff3b30" />
            <View style={styles.settingTextContainer}>
              <Text style={[styles.settingLabel, { color: '#ff3b30' }]}>Delete Account</Text>
              <Text style={styles.settingDescription}>Permanently delete your account and all data</Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#999" />
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={20} color="#ff3b30" />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    backgroundColor: '#fff',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  section: {
    backgroundColor: '#fff',
    marginTop: 12,
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
    color: '#333',
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  settingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  settingLabel: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  settingTextContainer: {
    flex: 1,
  },
  settingDescription: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  settingSubtext: {
    fontSize: 11,
    color: '#007AFF',
    marginTop: 4,
    fontWeight: '500',
  },
  sectionDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    backgroundColor: '#ffebee',
    borderRadius: 12,
    gap: 8,
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ff3b30',
  },
  themeButton: {
    fontSize: 14,
    fontWeight: '600',
    color: '#007AFF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#f0f9ff',
    borderRadius: 8,
  },
});
