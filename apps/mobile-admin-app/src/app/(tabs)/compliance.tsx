/**
 * Admin App - Compliance Screen (Medical Admin)
 */

import { View, Text, StyleSheet } from 'react-native';
import { colors, spacing, typography } from '../../theme';

export default function ComplianceScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Compliance Review</Text>
      <Text style={styles.subtitle}>Medical compliance and quality checks</Text>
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
