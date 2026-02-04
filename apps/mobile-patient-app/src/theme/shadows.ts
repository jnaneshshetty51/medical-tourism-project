/**
 * Premium Shadow System
 * Subtle and professional shadows
 */

import { Platform } from 'react-native';

export const shadows = {
    xs: Platform.select({
        ios: {
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.03,
            shadowRadius: 2,
        },
        android: {
            elevation: 1,
        },
    }),
    sm: Platform.select({
        ios: {
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.05,
            shadowRadius: 3,
        },
        android: {
            elevation: 2,
        },
    }),
    md: Platform.select({
        ios: {
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.06,
            shadowRadius: 4,
        },
        android: {
            elevation: 3,
        },
    }),
    lg: Platform.select({
        ios: {
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.08,
            shadowRadius: 8,
        },
        android: {
            elevation: 4,
        },
    }),
    xl: Platform.select({
        ios: {
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 8 },
            shadowOpacity: 0.1,
            shadowRadius: 12,
        },
        android: {
            elevation: 6,
        },
    }),
    none: Platform.select({
        ios: {
            shadowColor: 'transparent',
            shadowOffset: { width: 0, height: 0 },
            shadowOpacity: 0,
            shadowRadius: 0,
        },
        android: {
            elevation: 0,
        },
    }),
} as const;
