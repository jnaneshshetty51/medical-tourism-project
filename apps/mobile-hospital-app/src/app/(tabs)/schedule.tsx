/**
 * Hospital App - Schedule Screen
 * Combines Availability, Bookings, and Appointments
 */

import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography, shadows } from '../../theme';
import { useState } from 'react';

export default function ScheduleScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'availability' | 'bookings' | 'appointments'>('availability');

  const scheduleOptions = [
    {
      id: 'availability',
      title: 'Availability',
      icon: 'calendar',
      description: 'Manage doctor and surgeon availability',
      route: '/(pages)/availability',
    },
    {
      id: 'bookings',
      title: 'Bookings',
      icon: 'calendar-outline',
      description: 'View and manage patient bookings',
      route: '/(pages)/bookings',
    },
    {
      id: 'appointments',
      title: 'Appointments',
      icon: 'time',
      description: 'Schedule and manage appointments',
      route: '/(pages)/appointments',
    },
  ];

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Schedule</Text>
        <Text style={styles.subtitle}>Manage availability, bookings, and appointments</Text>
      </View>

      <View style={styles.options}>
        {scheduleOptions.map((option) => (
          <TouchableOpacity
            key={option.id}
            style={styles.optionCard}
            onPress={() => router.push(option.route as any)}
          >
            <View style={styles.optionIcon}>
              <Ionicons name={option.icon as any} size={32} color={colors.primary.DEFAULT} />
            </View>
            <View style={styles.optionContent}>
              <Text style={styles.optionTitle}>{option.title}</Text>
              <Text style={styles.optionDescription}>{option.description}</Text>
            </View>
            <Ionicons name="chevron-forward" size={24} color={colors.text.tertiary} />
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.secondary,
  },
  header: {
    backgroundColor: colors.background.primary,
    padding: spacing.xl,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  title: {
    fontSize: typography.fontSize['2xl'],
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
  },
  options: {
    padding: spacing.base,
    gap: spacing.base,
  },
  optionCard: {
    backgroundColor: colors.background.primary,
    borderRadius: 12,
    padding: spacing.base,
    flexDirection: 'row',
    alignItems: 'center',
    ...shadows.md,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  optionIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary.subtle,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.base,
  },
  optionContent: {
    flex: 1,
  },
  optionTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  optionDescription: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
});
