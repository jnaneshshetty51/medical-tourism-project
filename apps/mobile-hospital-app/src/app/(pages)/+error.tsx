/**
 * Error boundary for the pages navigation group
 */

import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography } from '../../theme';

export default function PagesError({ error, retry }: { error: Error; retry: () => void }) {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <Ionicons name="alert-circle-outline" size={64} color={colors.status.error} />
      <Text style={styles.title}>Page Error</Text>
      <Text style={styles.message}>{error.message || 'Failed to load this page.'}</Text>
      <TouchableOpacity style={styles.retryButton} onPress={retry}>
        <Ionicons name="refresh" size={20} color={colors.text.inverse} />
        <Text style={styles.retryText}>Try Again</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
        <Ionicons name="arrow-back" size={20} color={colors.primary.DEFAULT} />
        <Text style={styles.backText}>Go Back</Text>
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
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.s,
    paddingHorizontal: spacing.l,
    gap: spacing.xs,
  },
  backText: {
    color: colors.primary.DEFAULT,
    fontSize: typography.fontSize.base,
    fontWeight: '500',
  },
});
