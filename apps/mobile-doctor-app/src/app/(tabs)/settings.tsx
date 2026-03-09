/**
 * Doctor App - Settings Screen
 * App settings and preferences
 */

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState, useEffect } from 'react';
import { useAuthStore } from '../../store/authStore';
import { settingsService } from '../../services/api/settings';
import { config } from '../../config/env';
import { Ionicons } from '@expo/vector-icons';
import {
  checkBiometricAvailability,
  isBiometricEnabled,
  enableBiometric,
  disableBiometric
} from '../../lib/biometric';
import { useTranslation } from 'react-i18next';
import i18n from '../../i18n/config';

export default function SettingsScreen() {
  const router = useRouter();
  const { logout, user } = useAuthStore();
  const queryClient = useQueryClient();
  const { t, i18n: i18nInstance } = useTranslation();
  const [biometricAvailable, setBiometricAvailable] = useState(false);
  const [biometricEnabled, setBiometricEnabled] = useState(false);
  const [biometricType, setBiometricType] = useState<{ name: string } | null>(null);
  const [currentLanguage, setCurrentLanguage] = useState(i18nInstance.language);

  const { data, isLoading } = useQuery({
    queryKey: ['doctor-settings'],
    queryFn: () => settingsService.get(),
  });

  const [settings, setSettings] = useState({
    emailNotifications: true,
    pushNotifications: true,
    smsNotifications: false,
    caseAssignment: true,
    opinionRequested: true,
    caseUpdated: true,
    messageNotifications: true,
    appointmentReminder: true,
    preferredLanguage: 'en',
    // Advanced preferences
    theme: 'system' as 'light' | 'dark' | 'system',
    fontSize: 'medium' as 'small' | 'medium' | 'large',
    hapticFeedback: true,
    animations: true,
    autoRefresh: true,
    autoRefreshInterval: 5, // minutes
    offlineMode: false,
    dataSync: 'auto' as 'auto' | 'wifi-only' | 'manual',
    cacheEnabled: true,
  });

  // Initialize settings when data loads
  useEffect(() => {
    if (data?.settings) {
      setSettings({
        emailNotifications: data.settings.emailNotifications ?? true,
        pushNotifications: data.settings.pushNotifications ?? true,
        smsNotifications: data.settings.smsNotifications ?? false,
        caseAssignment: data.settings.caseAssignment ?? true,
        opinionRequested: data.settings.opinionRequested ?? true,
        caseUpdated: data.settings.caseUpdated ?? true,
        messageNotifications: data.settings.messageNotifications ?? true,
        appointmentReminder: data.settings.appointmentReminder ?? true,
        preferredLanguage: data.settings.preferredLanguage || 'en',
        theme: data.settings.theme || 'system',
        fontSize: data.settings.fontSize || 'medium',
        hapticFeedback: data.settings.hapticFeedback ?? true,
        animations: data.settings.animations ?? true,
        autoRefresh: data.settings.autoRefresh ?? true,
        autoRefreshInterval: data.settings.autoRefreshInterval ?? 5,
        offlineMode: data.settings.offlineMode ?? false,
        dataSync: data.settings.dataSync || 'auto',
        cacheEnabled: data.settings.cacheEnabled ?? true,
      });
    }
  }, [data]);

  // Check biometric availability
  useEffect(() => {
    checkBiometric();
  }, []);

  const checkBiometric = async () => {
    const availability = await checkBiometricAvailability();
    setBiometricAvailable(availability.available);
    if (availability.available) {
      setBiometricType({ name: availability.name });
      const enabled = await isBiometricEnabled();
      setBiometricEnabled(enabled);
    }
  };

  const handleBiometricToggle = async (value: boolean) => {
    if (value) {
      // Enable biometric - need password
      Alert.prompt(
        'Enable Biometric Login',
        `Enter your password to enable ${biometricType?.name}`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Enable',
            onPress: (password?: string) => {
              (async () => {
                if (password && user?.email) {
                  try {
                    await enableBiometric(user.email, password);
                    setBiometricEnabled(true);
                    Alert.alert('Success', `${biometricType?.name} login enabled`);
                  } catch (error: any) {
                    Alert.alert('Error', error.message || 'Failed to enable biometric');
                  }
                }
              })();
            },
          },
        ],
        'secure-text'
      );
    } else {
      // Disable biometric
      Alert.alert(
        'Disable Biometric Login',
        'Are you sure you want to disable biometric login?',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Disable',
            style: 'destructive',
            onPress: async () => {
              await disableBiometric();
              setBiometricEnabled(false);
            },
          },
        ]
      );
    }
  };

  const updateMutation = useMutation({
    mutationFn: (data: any) => settingsService.update(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['doctor-settings'] });
      Alert.alert('Success', 'Settings updated successfully');
    },
    onError: (error: any) => {
      Alert.alert('Error', error.response?.data?.error || 'Failed to update settings');
    },
  });

  const handleSave = () => {
    updateMutation.mutate(settings);
  };

  const handleLogout = async () => {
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
        <Text style={styles.loadingText}>Loading settings...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* Notification Preferences */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Notification Preferences</Text>

        <View style={styles.settingRow}>
          <View style={styles.settingInfo}>
            <Ionicons name="mail" size={24} color="#007AFF" />
            <View style={styles.settingText}>
              <Text style={styles.settingLabel}>Email Notifications</Text>
              <Text style={styles.settingDescription}>Receive notifications via email</Text>
            </View>
          </View>
          <Switch
            value={settings.emailNotifications}
            onValueChange={(value) => setSettings({ ...settings, emailNotifications: value })}
            trackColor={{ false: '#e0e0e0', true: '#007AFF' }}
          />
        </View>

        <View style={styles.settingRow}>
          <View style={styles.settingInfo}>
            <Ionicons name="notifications" size={24} color="#007AFF" />
            <View style={styles.settingText}>
              <Text style={styles.settingLabel}>Push Notifications</Text>
              <Text style={styles.settingDescription}>Receive push notifications</Text>
            </View>
          </View>
          <Switch
            value={settings.pushNotifications}
            onValueChange={(value) => setSettings({ ...settings, pushNotifications: value })}
            trackColor={{ false: '#e0e0e0', true: '#007AFF' }}
          />
        </View>

        <View style={styles.settingRow}>
          <View style={styles.settingInfo}>
            <Ionicons name="chatbubble" size={24} color="#007AFF" />
            <View style={styles.settingText}>
              <Text style={styles.settingLabel}>SMS Notifications</Text>
              <Text style={styles.settingDescription}>Receive notifications via SMS</Text>
            </View>
          </View>
          <Switch
            value={settings.smsNotifications}
            onValueChange={(value) => setSettings({ ...settings, smsNotifications: value })}
            trackColor={{ false: '#e0e0e0', true: '#007AFF' }}
          />
        </View>
      </View>

      {/* Notification Types */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Notification Types</Text>

        <View style={styles.settingRow}>
          <View style={styles.settingInfo}>
            <Ionicons name="folder" size={24} color="#FF9500" />
            <View style={styles.settingText}>
              <Text style={styles.settingLabel}>Case Assignment</Text>
              <Text style={styles.settingDescription}>When a new case is assigned to you</Text>
            </View>
          </View>
          <Switch
            value={settings.caseAssignment}
            onValueChange={(value) => setSettings({ ...settings, caseAssignment: value })}
            trackColor={{ false: '#e0e0e0', true: '#007AFF' }}
          />
        </View>

        <View style={styles.settingRow}>
          <View style={styles.settingInfo}>
            <Ionicons name="document-text" size={24} color="#FF9500" />
            <View style={styles.settingText}>
              <Text style={styles.settingLabel}>Opinion Requested</Text>
              <Text style={styles.settingDescription}>When an opinion is requested</Text>
            </View>
          </View>
          <Switch
            value={settings.opinionRequested}
            onValueChange={(value) => setSettings({ ...settings, opinionRequested: value })}
            trackColor={{ false: '#e0e0e0', true: '#007AFF' }}
          />
        </View>

        <View style={styles.settingRow}>
          <View style={styles.settingInfo}>
            <Ionicons name="information-circle" size={24} color="#FF9500" />
            <View style={styles.settingText}>
              <Text style={styles.settingLabel}>Case Updates</Text>
              <Text style={styles.settingDescription}>When a case is updated</Text>
            </View>
          </View>
          <Switch
            value={settings.caseUpdated}
            onValueChange={(value) => setSettings({ ...settings, caseUpdated: value })}
            trackColor={{ false: '#e0e0e0', true: '#007AFF' }}
          />
        </View>

        <View style={styles.settingRow}>
          <View style={styles.settingInfo}>
            <Ionicons name="chatbubbles" size={24} color="#FF9500" />
            <View style={styles.settingText}>
              <Text style={styles.settingLabel}>New Messages</Text>
              <Text style={styles.settingDescription}>When you receive a new message</Text>
            </View>
          </View>
          <Switch
            value={settings.messageNotifications ?? true}
            onValueChange={(value) => setSettings({ ...settings, messageNotifications: value })}
            trackColor={{ false: '#e0e0e0', true: '#007AFF' }}
          />
        </View>

        <View style={styles.settingRow}>
          <View style={styles.settingInfo}>
            <Ionicons name="calendar" size={24} color="#FF9500" />
            <View style={styles.settingText}>
              <Text style={styles.settingLabel}>Appointment Reminders</Text>
              <Text style={styles.settingDescription}>Reminders for upcoming appointments</Text>
            </View>
          </View>
          <Switch
            value={settings.appointmentReminder ?? true}
            onValueChange={(value) => setSettings({ ...settings, appointmentReminder: value })}
            trackColor={{ false: '#e0e0e0', true: '#007AFF' }}
          />
        </View>
      </View>

      {/* Security Settings */}
      {biometricAvailable && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Security</Text>

          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Ionicons
                name={biometricType?.name.includes('Face') ? 'scan' : 'finger-print'}
                size={24}
                color="#007AFF"
              />
              <View style={styles.settingText}>
                <Text style={styles.settingLabel}>{biometricType?.name} Login</Text>
                <Text style={styles.settingDescription}>
                  Use {biometricType?.name} to quickly login
                </Text>
              </View>
            </View>
            <Switch
              value={biometricEnabled}
              onValueChange={handleBiometricToggle}
              trackColor={{ false: '#e0e0e0', true: '#007AFF' }}
            />
          </View>
        </View>
      )}

      {/* Quick Access */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Access</Text>

        <TouchableOpacity
          style={styles.settingRow}
          onPress={() => {
            Alert.prompt(
              'Case Details',
              'Enter Case ID:',
              [
                { text: 'Cancel', style: 'cancel' },
                {
                  text: 'Open',
                  onPress: (caseId?: string) => {
                    if (caseId && caseId.trim()) {
                      router.push(`/(tabs)/cases/${caseId.trim()}`);
                    }
                  },
                },
              ],
              'plain-text'
            );
          }}
        >
          <View style={styles.settingInfo}>
            <Ionicons name="folder" size={24} color="#007AFF" />
            <View style={styles.settingText}>
              <Text style={styles.settingLabel}>Case Details</Text>
              <Text style={styles.settingDescription}>View case details by ID</Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={24} color="#ccc" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.settingRow}
          onPress={() => {
            Alert.prompt(
              'Chat Screen',
              'Enter Case ID:',
              [
                { text: 'Cancel', style: 'cancel' },
                {
                  text: 'Open',
                  onPress: (caseId?: string) => {
                    if (caseId && caseId.trim()) {
                      router.push(`/(tabs)/messages/${caseId.trim()}`);
                    }
                  },
                },
              ],
              'plain-text'
            );
          }}
        >
          <View style={styles.settingInfo}>
            <Ionicons name="chatbubbles" size={24} color="#007AFF" />
            <View style={styles.settingText}>
              <Text style={styles.settingLabel}>Chat Screen</Text>
              <Text style={styles.settingDescription}>Open chat by case ID</Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={24} color="#ccc" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.settingRow}
          onPress={() => {
            Alert.prompt(
              'Pre-call Test',
              'Enter Appointment ID:',
              [
                { text: 'Cancel', style: 'cancel' },
                {
                  text: 'Open',
                  onPress: (appointmentId?: string) => {
                    if (appointmentId && appointmentId.trim()) {
                      router.push(`/(tabs)/consultations/${appointmentId.trim()}/pre-call`);
                    }
                  },
                },
              ],
              'plain-text'
            );
          }}
        >
          <View style={styles.settingInfo}>
            <Ionicons name="videocam" size={24} color="#007AFF" />
            <View style={styles.settingText}>
              <Text style={styles.settingLabel}>Pre-call Test</Text>
              <Text style={styles.settingDescription}>Test devices before consultation</Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={24} color="#ccc" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.settingRow}
          onPress={() => {
            Alert.prompt(
              'Video Consultation',
              'Enter Appointment ID:',
              [
                { text: 'Cancel', style: 'cancel' },
                {
                  text: 'Open',
                  onPress: (appointmentId?: string) => {
                    if (appointmentId && appointmentId.trim()) {
                      router.push(`/(tabs)/consultations/${appointmentId.trim()}/video`);
                    }
                  },
                },
              ],
              'plain-text'
            );
          }}
        >
          <View style={styles.settingInfo}>
            <Ionicons name="videocam-outline" size={24} color="#007AFF" />
            <View style={styles.settingText}>
              <Text style={styles.settingLabel}>Video Consultation</Text>
              <Text style={styles.settingDescription}>Start video consultation</Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={24} color="#ccc" />
        </TouchableOpacity>
      </View>

      {/* App Settings */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>App Settings</Text>
        {/* ... truncated lines ... */}
        {/* Data Sync */}
        <View style={styles.settingRow}>
          <View style={styles.settingInfo}>
            <Ionicons name="cloud-upload" size={24} color="#007AFF" />
            <View style={styles.settingText}>
              <Text style={styles.settingLabel}>Data Sync</Text>
              <Text style={styles.settingDescription}>
                {settings.dataSync === 'auto' ? 'Automatic' : settings.dataSync === 'wifi-only' ? 'WiFi Only' : 'Manual'}
              </Text>
            </View>
          </View>
          <TouchableOpacity
            style={styles.pickerButton}
            onPress={() => {
              Alert.alert(
                'Select Data Sync',
                'Choose when to sync data',
                [
                  { text: 'Cancel', style: 'cancel' },
                  {
                    text: 'Automatic',
                    onPress: () => setSettings({ ...settings, dataSync: 'auto' }),
                  },
                  {
                    text: 'WiFi Only',
                    onPress: () => setSettings({ ...settings, dataSync: 'wifi-only' }),
                  },
                  {
                    text: 'Manual',
                    onPress: () => setSettings({ ...settings, dataSync: 'manual' }),
                  },
                ]
              );
            }}
          >
            <Text style={styles.pickerButtonText}>
              {settings.dataSync === 'auto' ? 'Auto' : settings.dataSync === 'wifi-only' ? 'WiFi' : 'Manual'}
            </Text>
            <Ionicons name="chevron-down" size={16} color="#007AFF" />
          </TouchableOpacity>
        </View>

        {/* Cache Enabled */}
        <View style={styles.settingRow}>
          <View style={styles.settingInfo}>
            <Ionicons name="save" size={24} color="#007AFF" />
            <View style={styles.settingText}>
              <Text style={styles.settingLabel}>Cache Data</Text>
              <Text style={styles.settingDescription}>Store data locally for offline access</Text>
            </View>
          </View>
          <Switch
            value={settings.cacheEnabled}
            onValueChange={(value) => setSettings({ ...settings, cacheEnabled: value })}
            trackColor={{ false: '#e0e0e0', true: '#007AFF' }}
          />
        </View>
      </View>

      {/* About */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>About</Text>

        <TouchableOpacity
          style={styles.settingRow}
          onPress={() => {
            Alert.alert(
              'Help & Support',
              'Email us at support@astraveda-global-care.com or visit the Help Center in your browser.',
              [
                { text: 'OK', style: 'default' },
              ]
            );
          }}
        >
          <View style={styles.settingInfo}>
            <Ionicons name="help-circle" size={24} color="#007AFF" />
            <View style={styles.settingText}>
              <Text style={styles.settingLabel}>Help & Support</Text>
              <Text style={styles.settingDescription}>Get help and contact support</Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={24} color="#ccc" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.settingRow}
          onPress={() => {
            Alert.alert('About', `AstraVeda Global Care\nDoctor App\nVersion ${config.APP_VERSION}`);
          }}
        >
          <View style={styles.settingInfo}>
            <Ionicons name="information-circle" size={24} color="#007AFF" />
            <View style={styles.settingText}>
              <Text style={styles.settingLabel}>About</Text>
              <Text style={styles.settingDescription}>App version and information</Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={24} color="#ccc" />
        </TouchableOpacity>
      </View>

      {/* Save Button */}
      <TouchableOpacity
        style={styles.saveButton}
        onPress={handleSave}
        disabled={updateMutation.isPending}
      >
        <Text style={styles.saveButtonText}>
          {updateMutation.isPending ? 'Saving...' : 'Save Settings'}
        </Text>
      </TouchableOpacity>

      {/* Logout */}
      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Ionicons name="log-out-outline" size={24} color="#ff3b30" />
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>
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
    padding: 20,
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
  section: {
    backgroundColor: '#fff',
    marginTop: 12,
    padding: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  settingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  settingText: {
    flex: 1,
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginBottom: 4,
  },
  settingDescription: {
    fontSize: 14,
    color: '#666',
  },
  saveButton: {
    backgroundColor: '#007AFF',
    margin: 20,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    margin: 20,
    marginTop: 0,
    padding: 16,
    backgroundColor: '#fff',
    borderRadius: 12,
    gap: 8,
  },
  logoutText: {
    color: '#ff3b30',
    fontSize: 16,
    fontWeight: '600',
  },
  pickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
    gap: 6,
  },
  pickerButtonText: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '500',
  },
});
