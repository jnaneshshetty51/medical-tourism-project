/**
 * Utility function to create premium styles consistently
 */

import { StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { colors, spacing, typography, shadows } from '../theme';

export const createPremiumStyles = () => ({
  // Container styles
  container: {
    flex: 1,
    backgroundColor: colors.background.secondary,
  } as ViewStyle,

  // Card styles
  card: {
    backgroundColor: colors.background.primary,
    borderRadius: 16,
    padding: spacing.base,
    borderWidth: 1,
    borderColor: colors.border.light,
    ...shadows.md,
  } as ViewStyle,

  // Header styles
  header: {
    padding: spacing.xl,
    backgroundColor: colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
    ...shadows.sm,
  } as ViewStyle,

  // Title styles
  title: {
    fontSize: typography.fontSize['3xl'],
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    letterSpacing: -0.5,
  } as TextStyle,

  subtitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
  } as TextStyle,

  // Text styles
  bodyText: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
    lineHeight: typography.lineHeight.normal * typography.fontSize.base,
  } as TextStyle,

  // Button styles
  primaryButton: {
    backgroundColor: colors.primary.DEFAULT,
    borderRadius: 12,
    paddingVertical: spacing.base,
    paddingHorizontal: spacing.xl,
    ...shadows.md,
  } as ViewStyle,

  // Section styles
  section: {
    backgroundColor: colors.background.primary,
    padding: spacing.xl,
    borderRadius: 16,
    marginHorizontal: spacing.xl,
    marginTop: spacing.md,
    ...shadows.sm,
  } as ViewStyle,
});
