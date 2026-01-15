/**
 * Admin App - Settings Screen (Super Admin)
 */

import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography, shadows } from '../../theme';
import { useAuthStore } from '../../store/authStore';
import { AdminRole } from '../../config/roles';

export default function SettingsScreen() {
  const router = useRouter();
  const { user } = useAuthStore();

  const isSuperAdmin = user?.role === AdminRole.SUPER_ADMIN;

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Settings</Text>
        <Text style={styles.subtitle}>System configuration and controls</Text>
      </View>

      {isSuperAdmin && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>System Controls</Text>
          <TouchableOpacity
            style={styles.settingItem}
            onPress={() => router.push('/(pages)/settings/system')}
          >
            <View style={styles.settingIcon}>
              <Ionicons name="settings" size={24} color={colors.primary.DEFAULT} />
            </View>
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>System Configuration</Text>
              <Text style={styles.settingDescription}>
                Maintenance mode, API settings, notifications
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.text.tertiary} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.settingItem}
            onPress={() => router.push('/(pages)/settings/features')}
          >
            <View style={styles.settingIcon}>
              <Ionicons name="toggle" size={24} color={colors.secondary.DEFAULT} />
            </View>
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>Feature Toggles</Text>
              <Text style={styles.settingDescription}>
                Enable/disable platform features
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.text.tertiary} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.settingItem}
            onPress={() => router.push('/(pages)/settings/countries')}
          >
            <View style={styles.settingIcon}>
              <Ionicons name="globe" size={24} color={colors.status.info} />
            </View>
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>Country & Treatment Controls</Text>
              <Text style={styles.settingDescription}>
                Manage country and treatment availability
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.text.tertiary} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.settingItem}
            onPress={() => router.push('/(pages)/settings/policies')}
          >
            <View style={styles.settingIcon}>
              <Ionicons name="document-text" size={24} color={colors.tertiary} />
            </View>
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>Policy & Rule Engine</Text>
              <Text style={styles.settingDescription}>
                Create and manage business rules
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.text.tertiary} />
          </TouchableOpacity>
        </View>
      )}

      {!isSuperAdmin && (
        <View style={styles.section}>
          <Text style={styles.infoText}>
            System controls are only available to Super Admin users.
          </Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
    padding: spacing.m,
  },
  title: {
    fontSize: typography.fontSize['2xl'],
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.s,
  },
  subtitle: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
  },
});
