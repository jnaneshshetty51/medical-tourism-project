/**
 * Hospital App - Consultation Details Screen
 * Parent route for consultation detail screens
 */

import { useEffect } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { colors, spacing, typography } from '@/theme';

export default function ConsultationDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  useEffect(() => {
    // Redirect to video consultation screen if available
    // This is a placeholder - in a real implementation, you might want to show
    // consultation details or have a different flow
    if (id) {
      // For now, just show a loading state
      // In production, you might want to check if video consultation exists
      // and redirect accordingly, or show consultation details
    }
  }, [id]);

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Consultation Details</Text>
        <Text style={styles.subtitle}>Consultation ID: {id}</Text>
        <ActivityIndicator size="large" color={colors.primary.DEFAULT} style={styles.loader} />
        <Text style={styles.message}>
          This consultation detail screen is under development.
        </Text>
        <Text style={styles.hint}>
          Use the video consultation route to access video calls.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.secondary,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  title: {
    fontSize: typography.fontSize['2xl'],
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.sm,
  },
  subtitle: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
    marginBottom: spacing.lg,
  },
  loader: {
    marginVertical: spacing.lg,
  },
  message: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
    textAlign: 'center',
    marginTop: spacing.lg,
  },
  hint: {
    fontSize: typography.fontSize.sm,
    color: colors.text.tertiary,
    textAlign: 'center',
    marginTop: spacing.sm,
    fontStyle: 'italic',
  },
});
