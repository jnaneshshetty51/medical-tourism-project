/**
 * Admin App - System Controls Screen
 * System configuration and controls for Super Admin
 */

import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Switch, TextInput, TouchableOpacity, Alert, RefreshControl } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { systemService, SystemConfig } from '../../../services/api/system';
import { colors, spacing, typography, shadows } from '../../../theme';
import { useAuthStore } from '../../../store/authStore';
import { AdminRole } from '../../../config/roles';

export default function SystemControlsScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const [refreshing, setRefreshing] = useState(false);

  const { data: config, isLoading } = useQuery({
    queryKey: ['system-config'],
    queryFn: () => systemService.getConfig(),
  });

  const updateMutation = useMutation({
    mutationFn: (updates: Partial<SystemConfig>) => systemService.updateConfig(updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['system-config'] });
      Alert.alert('Success', 'System configuration updated successfully');
    },
    onError: (error: any) => {
      Alert.alert('Error', error.message || 'Failed to update configuration');
    },
  });

  const [localConfig, setLocalConfig] = useState<Partial<SystemConfig>>({});

  // Only Super Admin can access
  if (user?.role !== AdminRole.SUPER_ADMIN) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Access Denied. Super Admin only.</Text>
      </View>
    );
  }

  const currentConfig = { ...config, ...localConfig };

  const onRefresh = async () => {
    setRefreshing(true);
    await queryClient.invalidateQueries({ queryKey: ['system-config'] });
    setRefreshing(false);
  };

  const handleSave = () => {
    if (Object.keys(localConfig).length > 0) {
      updateMutation.mutate(localConfig);
      setLocalConfig({});
    }
  };

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      {isLoading ? (
        <View style={styles.center}>
          <Text style={styles.loadingText}>Loading system configuration...</Text>
        </View>
      ) : (
        <>
          {/* Maintenance Mode */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Maintenance Mode</Text>
            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <Ionicons name="construct" size={24} color={colors.status.warning} />
                <View style={styles.settingText}>
                  <Text style={styles.settingLabel}>Enable Maintenance Mode</Text>
                  <Text style={styles.settingDescription}>
                    Put the system in maintenance mode (blocks user access)
                  </Text>
                </View>
              </View>
              <Switch
                value={currentConfig?.maintenanceMode || false}
                onValueChange={(value) =>
                  setLocalConfig({ ...localConfig, maintenanceMode: value })
                }
                trackColor={{ false: colors.border.light, true: colors.primary.DEFAULT }}
              />
            </View>
            {currentConfig?.maintenanceMode && (
              <TextInput
                style={styles.textInput}
                placeholder="Maintenance message (optional)"
                placeholderTextColor={colors.text.tertiary}
                value={localConfig.maintenanceMessage ?? currentConfig?.maintenanceMessage ?? ''}
                onChangeText={(text) =>
                  setLocalConfig({ ...localConfig, maintenanceMessage: text })
                }
                multiline
              />
            )}
          </View>

          {/* API Settings */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>API Settings</Text>
            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <Ionicons name="speedometer" size={24} color={colors.primary.DEFAULT} />
                <View style={styles.settingText}>
                  <Text style={styles.settingLabel}>Rate Limit (requests/minute)</Text>
                  <Text style={styles.settingDescription}>API rate limit per user</Text>
                </View>
              </View>
              <TextInput
                style={styles.numberInput}
                value={String(localConfig.apiRateLimit ?? currentConfig?.apiRateLimit ?? 100)}
                onChangeText={(text) =>
                  setLocalConfig({ ...localConfig, apiRateLimit: parseInt(text) || 100 })
                }
                keyboardType="numeric"
                placeholderTextColor={colors.text.tertiary}
              />
            </View>
            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <Ionicons name="time" size={24} color={colors.primary.DEFAULT} />
                <View style={styles.settingText}>
                  <Text style={styles.settingLabel}>Session Timeout (minutes)</Text>
                  <Text style={styles.settingDescription}>Auto-logout after inactivity</Text>
                </View>
              </View>
              <TextInput
                style={styles.numberInput}
                value={String(localConfig.sessionTimeout ?? currentConfig?.sessionTimeout ?? 30)}
                onChangeText={(text) =>
                  setLocalConfig({ ...localConfig, sessionTimeout: parseInt(text) || 30 })
                }
                keyboardType="numeric"
                placeholderTextColor={colors.text.tertiary}
              />
            </View>
          </View>

          {/* File Upload Settings */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>File Upload Settings</Text>
            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <Ionicons name="document" size={24} color={colors.secondary.DEFAULT} />
                <View style={styles.settingText}>
                  <Text style={styles.settingLabel}>Max File Size (MB)</Text>
                  <Text style={styles.settingDescription}>Maximum file upload size</Text>
                </View>
              </View>
              <TextInput
                style={styles.numberInput}
                value={String(localConfig.maxFileUploadSize ?? currentConfig?.maxFileUploadSize ?? 10)}
                onChangeText={(text) =>
                  setLocalConfig({ ...localConfig, maxFileUploadSize: parseInt(text) || 10 })
                }
                keyboardType="numeric"
                placeholderTextColor={colors.text.tertiary}
              />
            </View>
          </View>

          {/* Notification Settings */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Notification Settings</Text>
            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <Ionicons name="mail" size={24} color={colors.status.info} />
                <View style={styles.settingText}>
                  <Text style={styles.settingLabel}>Email Notifications</Text>
                  <Text style={styles.settingDescription}>Enable email notifications globally</Text>
                </View>
              </View>
              <Switch
                value={currentConfig?.emailNotificationsEnabled ?? true}
                onValueChange={(value) =>
                  setLocalConfig({ ...localConfig, emailNotificationsEnabled: value })
                }
                trackColor={{ false: colors.border.light, true: colors.primary.DEFAULT }}
              />
            </View>
            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <Ionicons name="chatbubble" size={24} color={colors.status.info} />
                <View style={styles.settingText}>
                  <Text style={styles.settingLabel}>SMS Notifications</Text>
                  <Text style={styles.settingDescription}>Enable SMS notifications globally</Text>
                </View>
              </View>
              <Switch
                value={currentConfig?.smsNotificationsEnabled ?? true}
                onValueChange={(value) =>
                  setLocalConfig({ ...localConfig, smsNotificationsEnabled: value })
                }
                trackColor={{ false: colors.border.light, true: colors.primary.DEFAULT }}
              />
            </View>
            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <Ionicons name="notifications" size={24} color={colors.status.info} />
                <View style={styles.settingText}>
                  <Text style={styles.settingLabel}>Push Notifications</Text>
                  <Text style={styles.settingDescription}>Enable push notifications globally</Text>
                </View>
              </View>
              <Switch
                value={currentConfig?.pushNotificationsEnabled ?? true}
                onValueChange={(value) =>
                  setLocalConfig({ ...localConfig, pushNotificationsEnabled: value })
                }
                trackColor={{ false: colors.border.light, true: colors.primary.DEFAULT }}
              />
            </View>
          </View>

          {/* Quick Links */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>System Management</Text>
            <TouchableOpacity
              style={styles.linkButton}
              onPress={() => router.push('/(pages)/settings/features')}
            >
              <Ionicons name="toggle" size={24} color={colors.primary.DEFAULT} />
              <Text style={styles.linkButtonText}>Feature Toggles</Text>
              <Ionicons name="chevron-forward" size={20} color={colors.text.tertiary} />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.linkButton}
              onPress={() => router.push('/(pages)/settings/countries')}
            >
              <Ionicons name="globe" size={24} color={colors.secondary.DEFAULT} />
              <Text style={styles.linkButtonText}>Country & Treatment Controls</Text>
              <Ionicons name="chevron-forward" size={20} color={colors.text.tertiary} />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.linkButton}
              onPress={() => router.push('/(pages)/settings/policies')}
            >
              <Ionicons name="document-text" size={24} color={colors.primary.DEFAULT} />
              <Text style={styles.linkButtonText}>Policy & Rule Engine</Text>
              <Ionicons name="chevron-forward" size={20} color={colors.text.tertiary} />
            </TouchableOpacity>
          </View>

          {/* Save Button */}
          {Object.keys(localConfig).length > 0 && (
            <TouchableOpacity
              style={styles.saveButton}
              onPress={handleSave}
              disabled={updateMutation.isPending}
            >
              <Text style={styles.saveButtonText}>
                {updateMutation.isPending ? 'Saving...' : 'Save Changes'}
              </Text>
            </TouchableOpacity>
          )}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.m,
  },
  loadingText: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
  },
  errorText: {
    fontSize: typography.fontSize.base,
    color: colors.status.error,
    textAlign: 'center',
    padding: spacing.m,
  },
  section: {
    backgroundColor: colors.background.secondary,
    marginTop: spacing.m,
    padding: spacing.m,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  sectionTitle: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.m,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.m,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  settingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: spacing.m,
  },
  settingText: {
    flex: 1,
  },
  settingLabel: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  settingDescription: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  textInput: {
    backgroundColor: colors.background.primary,
    borderWidth: 1,
    borderColor: colors.border.light,
    borderRadius: 8,
    padding: spacing.m,
    color: colors.text.primary,
    marginTop: spacing.m,
    minHeight: 80,
  },
  numberInput: {
    backgroundColor: colors.background.primary,
    borderWidth: 1,
    borderColor: colors.border.light,
    borderRadius: 8,
    padding: spacing.s,
    color: colors.text.primary,
    width: 80,
    textAlign: 'center',
  },
  linkButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.primary,
    padding: spacing.m,
    borderRadius: 8,
    marginBottom: spacing.s,
    gap: spacing.m,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  linkButtonText: {
    flex: 1,
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.primary,
  },
  saveButton: {
    backgroundColor: colors.primary.DEFAULT,
    padding: spacing.m,
    borderRadius: 8,
    alignItems: 'center',
    margin: spacing.m,
    ...shadows.md,
  },
  saveButtonText: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.inverse,
  },
});
