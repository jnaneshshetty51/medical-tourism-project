/**
 * Admin App - Settlements Screen (Finance Admin)
 */

import { View, Text, StyleSheet } from 'react-native';
import { colors, spacing, typography } from '../../theme';

export default function SettlementsScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Settlements</Text>
      <Text style={styles.subtitle}>Manage financial settlements</Text>
    </View>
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
