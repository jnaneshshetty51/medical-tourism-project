/**
 * Error boundary for the auth navigation group
 */

import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography } from '../../theme';

export default function AuthError({ error, retry }: { error: Error; retry: () => void }) {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <Ionicons name="lock-closed-outline" size={64} color={colors.status.error} />
      <Text style={styles.title}>Authentication Error</Text>
      <Text style={styles.message}>{error.message || 'Something went wrong during authentication.'}</Text>
      <TouchableOpacity style={styles.retryButton} onPress={retry}>
        <Ionicons name="refresh" size={20} color={colors.text.inverse} />
        <Text style={styles.retryText}>Try Again</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.loginButton} onPress={() => router.replace('/(auth)/login')}>
        <Text style={styles.loginText}>Back to Login</Text>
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
  loginButton: {
    paddingVertical: spacing.s,
    paddingHorizontal: spacing.l,
  },
  loginText: {
    color: colors.primary.DEFAULT,
    fontSize: typography.fontSize.base,
    fontWeight: '500',
  },
});
