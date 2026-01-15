/**
 * Patient App - Health Records Sync Screen
 * Manage sync with Apple Health and Google Fit
 */

import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, Alert, ActivityIndicator } from 'react-native';
import { useState, useEffect } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { Platform } from 'react-native';
import { healthSyncService, HealthSyncSettings, HealthDataType } from '@services/healthSyncService';
import { useTranslation } from 'react-i18next';

const HEALTH_DATA_TYPES: { type: HealthDataType; label: string; icon: string }[] = [
  { type: 'steps', label: 'Steps', icon: 'walk' },
  { type: 'heart-rate', label: 'Heart Rate', icon: 'heart' },
  { type: 'blood-pressure', label: 'Blood Pressure', icon: 'pulse' },
  { type: 'weight', label: 'Weight', icon: 'scale' },
  { type: 'height', label: 'Height', icon: 'resize' },
  { type: 'blood-glucose', label: 'Blood Glucose', icon: 'water' },
  { type: 'sleep', label: 'Sleep', icon: 'moon' },
  { type: 'workouts', label: 'Workouts', icon: 'fitness' },
  { type: 'vitals', label: 'Vitals', icon: 'medical' },
];

export default function HealthSyncScreen() {
  const { t } = useTranslation();
  const [settings, setSettings] = useState<HealthSyncSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [platformAvailable, setPlatformAvailable] = useState(false);
  const [lastSync, setLastSync] = useState<Date | null>(null);

  useEffect(() => {
    loadSettings();
    checkPlatform();
  }, []);

  const loadSettings = async () => {
    try {
      const loadedSettings = await healthSyncService.getSettings();
      setSettings(loadedSettings);
      const lastSyncTime = await healthSyncService.getLastSyncTime();
      setLastSync(lastSyncTime);
    } catch (error) {
      console.error('Error loading settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const checkPlatform = async () => {
    try {
      const { available } = await healthSyncService.initialize();
      setPlatformAvailable(available);
    } catch (error) {
      console.error('Error checking platform:', error);
    }
  };

  const handleEnableSync = async () => {
    if (!platformAvailable) {
      Alert.alert(
        'Platform Not Available',
        Platform.OS === 'ios'
          ? 'Apple Health is not available on this device. Please ensure Health app is installed and configured.'
          : 'Google Fit is not available on this device. Please install Google Fit app.',
        [{ text: 'OK' }]
      );
      return;
    }

    try {
      const platform = Platform.OS === 'ios' ? 'apple-health' : 'google-fit';
      const permissionsGranted = await healthSyncService.requestPermissions(
        settings?.syncTypes || []
      );

      if (!permissionsGranted) {
        Alert.alert(
          'Permissions Required',
          'Please grant health data permissions to enable sync.',
          [{ text: 'OK' }]
        );
        return;
      }

      const updatedSettings: HealthSyncSettings = {
        ...settings!,
        enabled: true,
        platform,
      };

      await healthSyncService.saveSettings(updatedSettings);
      setSettings(updatedSettings);
      Alert.alert('Success', 'Health sync enabled successfully');
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to enable health sync');
    }
  };

  const handleDisableSync = async () => {
    Alert.alert(
      'Disable Health Sync',
      'Are you sure you want to disable health records sync?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Disable',
          style: 'destructive',
          onPress: async () => {
            const updatedSettings: HealthSyncSettings = {
              ...settings!,
              enabled: false,
            };
            await healthSyncService.saveSettings(updatedSettings);
            setSettings(updatedSettings);
          },
        },
      ]
    );
  };

  const handleToggleDataType = async (type: HealthDataType) => {
    if (!settings) return;

    const updatedTypes = settings.syncTypes.includes(type)
      ? settings.syncTypes.filter((t) => t !== type)
      : [...settings.syncTypes, type];

    const updatedSettings: HealthSyncSettings = {
      ...settings,
      syncTypes: updatedTypes,
    };

    await healthSyncService.saveSettings(updatedSettings);
    setSettings(updatedSettings);
  };

  const handleSyncNow = async () => {
    if (!settings || !settings.enabled || settings.syncTypes.length === 0) {
      Alert.alert('Error', 'Please enable sync and select data types first');
      return;
    }

    setSyncing(true);
    try {
      const data = await healthSyncService.syncHealthData(settings.syncTypes);
      await healthSyncService.uploadHealthData(data);
      
      const lastSyncTime = await healthSyncService.getLastSyncTime();
      setLastSync(lastSyncTime);
      
      Alert.alert('Success', `Synced ${data.length} health records`);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to sync health data');
    } finally {
      setSyncing(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  const platformName = Platform.OS === 'ios' ? 'Apple Health' : 'Google Fit';
  const platformIcon = Platform.OS === 'ios' ? 'logo-apple' : 'logo-google';

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Health Records Sync</Text>
        <Text style={styles.subtitle}>
          Sync your health data from {platformName}
        </Text>
      </View>

      {/* Platform Status */}
      <View style={styles.statusCard}>
        <View style={styles.statusHeader}>
          <Ionicons name={platformIcon as any} size={32} color="#007AFF" />
          <View style={styles.statusInfo}>
            <Text style={styles.statusTitle}>{platformName}</Text>
            <Text style={styles.statusSubtitle}>
              {platformAvailable ? 'Available' : 'Not Available'}
            </Text>
          </View>
          {settings?.enabled && (
            <View style={styles.enabledBadge}>
              <Ionicons name="checkmark-circle" size={24} color="#34C759" />
            </View>
          )}
        </View>
        {lastSync && (
          <Text style={styles.lastSync}>
            Last synced: {lastSync.toLocaleString()}
          </Text>
        )}
      </View>

      {/* Enable/Disable Sync */}
      <View style={styles.section}>
        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Ionicons name="sync" size={24} color="#666" />
            <View style={styles.settingTextContainer}>
              <Text style={styles.settingLabel}>Enable Health Sync</Text>
              <Text style={styles.settingDescription}>
                Automatically sync health data from {platformName}
              </Text>
            </View>
          </View>
          <Switch
            value={settings?.enabled || false}
            onValueChange={settings?.enabled ? handleDisableSync : handleEnableSync}
            disabled={!platformAvailable}
          />
        </View>

        {settings?.enabled && (
          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Ionicons name="refresh" size={24} color="#666" />
              <View style={styles.settingTextContainer}>
                <Text style={styles.settingLabel}>Auto Sync</Text>
                <Text style={styles.settingDescription}>
                  Sync automatically every {settings.syncInterval} minutes
                </Text>
              </View>
            </View>
            <Switch
              value={settings.autoSync}
              onValueChange={async (value) => {
                const updatedSettings = { ...settings, autoSync: value };
                await healthSyncService.saveSettings(updatedSettings);
                setSettings(updatedSettings);
              }}
            />
          </View>
        )}
      </View>

      {/* Data Types Selection */}
      {settings?.enabled && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Data Types to Sync</Text>
          <Text style={styles.sectionDescription}>
            Select which health data types you want to sync
          </Text>
          {HEALTH_DATA_TYPES.map((item) => (
            <View key={item.type} style={styles.dataTypeItem}>
              <View style={styles.dataTypeInfo}>
                <Ionicons name={item.icon as any} size={20} color="#666" />
                <Text style={styles.dataTypeLabel}>{item.label}</Text>
              </View>
              <Switch
                value={settings.syncTypes.includes(item.type)}
                onValueChange={() => handleToggleDataType(item.type)}
              />
            </View>
          ))}
        </View>
      )}

      {/* Sync Now Button */}
      {settings?.enabled && settings.syncTypes.length > 0 && (
        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.syncButton, syncing && styles.syncButtonDisabled]}
            onPress={handleSyncNow}
            disabled={syncing}
          >
            {syncing ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Ionicons name="sync" size={20} color="#fff" />
            )}
            <Text style={styles.syncButtonText}>
              {syncing ? 'Syncing...' : 'Sync Now'}
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Info Section */}
      <View style={styles.infoSection}>
        <Ionicons name="information-circle" size={24} color="#007AFF" />
        <View style={styles.infoContent}>
          <Text style={styles.infoTitle}>About Health Sync</Text>
          <Text style={styles.infoText}>
            Your health data is synced securely and only shared with your medical team
            when you grant consent. You can disable sync at any time.
          </Text>
        </View>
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
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
  },
  statusCard: {
    backgroundColor: '#fff',
    margin: 20,
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  statusInfo: {
    flex: 1,
    marginLeft: 12,
  },
  statusTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  statusSubtitle: {
    fontSize: 14,
    color: '#666',
  },
  enabledBadge: {
    marginLeft: 8,
  },
  lastSync: {
    fontSize: 12,
    color: '#999',
    marginTop: 8,
  },
  section: {
    backgroundColor: '#fff',
    margin: 20,
    marginTop: 0,
    padding: 20,
    borderRadius: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  sectionDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
  },
  settingItem: {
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
  settingTextContainer: {
    flex: 1,
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  settingDescription: {
    fontSize: 14,
    color: '#666',
  },
  dataTypeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  dataTypeInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  dataTypeLabel: {
    fontSize: 16,
    color: '#333',
  },
  actions: {
    padding: 20,
  },
  syncButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#007AFF',
    padding: 16,
    borderRadius: 12,
    gap: 8,
  },
  syncButtonDisabled: {
    opacity: 0.6,
  },
  syncButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  infoSection: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    margin: 20,
    padding: 20,
    borderRadius: 12,
    gap: 16,
  },
  infoContent: {
    flex: 1,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
});
