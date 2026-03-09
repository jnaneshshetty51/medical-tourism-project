/**
 * Error boundary for the main tabs navigation
 */

import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography } from '../../theme';

export default function TabsError({ error, retry }: { error: Error; retry: () => void }) {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <Ionicons name="warning-outline" size={64} color={colors.status.warning} />
      <Text style={styles.title}>Something went wrong</Text>
      <Text style={styles.message}>{error.message || 'An unexpected error occurred.'}</Text>
      <TouchableOpacity style={styles.retryButton} onPress={retry}>
        <Ionicons name="refresh" size={20} color={colors.text.inverse} />
        <Text style={styles.retryText}>Try Again</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.homeButton} onPress={() => router.replace('/(tabs)/dashboard')}>
        <Text style={styles.homeText}>Go to Dashboard</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
    backgroundColor: colors.background.primary,
    gap: spacing.m,
  },
  title: {
    fontSize: typography.fontSize.xl,
    fontWeight: '700',
    color: colors.text.primary,
    textAlign: 'center',
  },
  message: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary.DEFAULT,
    paddingVertical: spacing.s,
    paddingHorizontal: spacing.l,
    borderRadius: 12,
    gap: spacing.xs,
    marginTop: spacing.s,
  },
  retryText: {
    color: colors.text.inverse,
    fontSize: typography.fontSize.base,
    fontWeight: '600',
  },
  homeButton: {
    paddingVertical: spacing.s,
    paddingHorizontal: spacing.l,
  },
  homeText: {
    color: colors.primary.DEFAULT,
    fontSize: typography.fontSize.base,
    fontWeight: '500',
  },
});
