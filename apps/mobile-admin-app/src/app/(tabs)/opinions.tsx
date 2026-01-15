/**
 * Admin App - Opinions Screen (Medical Admin)
 */

import { View, Text, StyleSheet } from 'react-native';
import { colors, spacing, typography } from '../../theme';

export default function OpinionsScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Opinion Quality</Text>
      <Text style={styles.subtitle}>Review medical opinion quality</Text>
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
