import React from 'react';
import { View, StyleSheet, ViewStyle, StyleProp, Text, ScrollView } from 'react-native';
import { colors, shadows, spacing, typography } from '../theme';
import { Ionicons } from '@expo/vector-icons';

interface PremiumCardProps {
  children: React.ReactNode;
  title?: string;
  icon?: string;
  style?: StyleProp<ViewStyle>;
  variant?: 'default' | 'elevated' | 'outlined' | 'subtle';
  padding?: number;
  scrollable?: boolean;
  horizontal?: boolean;
}

export function PremiumCard({
  children,
  title,
  icon,
  style,
  variant = 'default',
  padding,
  scrollable = false,
  horizontal = false,
}: PremiumCardProps) {
  const cardStyle = [
    styles.card,
    variant === 'elevated' && styles.elevated,
    variant === 'outlined' && styles.outlined,
    variant === 'subtle' && styles.subtle,
    padding !== undefined && { padding },
    style,
  ];

  const content = (
    <View style={horizontal ? styles.horizontalContent : null}>
      {children}
    </View>
  );

  return (
    <View style={cardStyle}>
      {(title || icon) && (
        <View style={styles.header}>
          {icon && <Ionicons name={icon as any} size={20} color={colors.primary.DEFAULT} style={styles.icon} />}
          {title && <Text style={styles.title}>{title}</Text>}
        </View>
      )}
      {scrollable ? (
        <ScrollView
          horizontal={horizontal}
          showsHorizontalScrollIndicator={false}
          showsVerticalScrollIndicator={false}
        >
          {content}
        </ScrollView>
      ) : content}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.background.primary,
    borderRadius: 16,
    padding: spacing.lg,
    marginBottom: spacing.base,
    ...shadows.sm,
  },
  elevated: {
    ...shadows.lg,
  },
  outlined: {
    borderWidth: 1,
    borderColor: colors.border.light,
    ...shadows.none,
  },
  subtle: {
    backgroundColor: colors.background.secondary,
    ...shadows.none,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.base,
  },
  icon: {
    marginRight: spacing.sm,
  },
  title: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  horizontalContent: {
    flexDirection: 'row',
  },
});
