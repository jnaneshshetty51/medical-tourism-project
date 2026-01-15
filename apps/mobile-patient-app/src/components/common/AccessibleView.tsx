/**
 * Accessible View Component
 * Wrapper component with accessibility props
 */

import React from 'react';
import { View, ViewProps, Text, TextProps } from 'react-native';
import { useAccessibility } from '../../hooks/useAccessibility';

interface AccessibleViewProps extends ViewProps {
  accessible?: boolean;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  accessibilityRole?: 'button' | 'text' | 'header' | 'link' | 'image' | 'none';
  children: React.ReactNode;
}

export function AccessibleView({
  accessible = true,
  accessibilityLabel,
  accessibilityHint,
  accessibilityRole,
  children,
  ...props
}: AccessibleViewProps) {
  const { settings } = useAccessibility();

  return (
    <View
      accessible={accessible}
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      accessibilityRole={accessibilityRole}
      style={[
        props.style,
        settings.highContrast && { borderWidth: 2, borderColor: '#000' },
      ]}
      {...props}
    >
      {children}
    </View>
  );
}

interface AccessibleTextProps extends TextProps {
  accessible?: boolean;
  accessibilityLabel?: string;
  accessibilityRole?: 'text' | 'header' | 'link';
  children: React.ReactNode;
}

export function AccessibleText({
  accessible = true,
  accessibilityLabel,
  accessibilityRole = 'text',
  style,
  children,
  ...props
}: AccessibleTextProps) {
  const { settings } = useAccessibility();

  return (
    <Text
      accessible={accessible}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole={accessibilityRole}
      style={[
        style,
        {
          fontSize: (style as any)?.fontSize
            ? ((style as any).fontSize as number) * settings.fontSizeScale
            : undefined,
        },
        settings.boldText && { fontWeight: 'bold' },
      ]}
      allowFontScaling={true}
      maxFontSizeMultiplier={1.5}
      {...props}
    >
      {children}
    </Text>
  );
}
