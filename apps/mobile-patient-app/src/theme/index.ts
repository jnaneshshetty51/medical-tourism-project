import { MD3LightTheme, configureFonts } from 'react-native-paper';

const baseTheme = {
    ...MD3LightTheme,
    colors: {
        ...MD3LightTheme.colors,
        primary: '#0d4f6e', // Website Primary (Deep Teal)
        secondary: '#f7b32b', // Website Secondary (Gold)
        tertiary: '#0D9488', // Hospital Accent (Teal)
        background: '#F8FAFC', // Website bg-primary
        surface: '#FFFFFF',
        error: '#DC2626',
        onPrimary: '#FFFFFF',
        onSecondary: '#000000',
        onTertiary: '#FFFFFF',
        onBackground: '#0F172A', // Website text-primary
        onSurface: '#0F172A',
        elevation: {
            level0: 'transparent',
            level1: '#F1F5F9', // Premium bg-secondary
            level2: '#E2E8F0',
            level3: '#CBD5E1',
            level4: '#94A3B8',
            level5: '#64748B',
        },
    },
    roundness: 10, // Website radius (0.625rem = 10px)
    fonts: configureFonts({ config: { fontFamily: 'System' } }),
};

// Add text colors for compatibility - ensure property is explicitly set
const textColors = {
    primary: '#0F172A', // Website text-primary
    secondary: '#475569', // Website text-secondary
    tertiary: '#94A3B8', // Website text-muted
    inverse: '#FFFFFF',
};

const themeColors = {
    ...baseTheme.colors,
    // Add text colors for compatibility - set explicitly
    text: textColors,
};

// Create theme with text colors
export const theme = {
    ...baseTheme,
    colors: {
        ...themeColors,
        // Ensure text property is explicitly set
        text: textColors,
    } as typeof baseTheme.colors & {
        text: typeof textColors;
    },
};

// Layout constants
export const spacing = {
    xs: 4,
    s: 8,
    m: 16,
    l: 24,
    xl: 32,
    xxl: 40,

    // Aliases for compatibility
    sm: 8,
    md: 16,
    base: 16,
    lg: 24,
    '3xl': 48,
};

export { shadows } from './shadows';


// Functional color palette used by components
export const colors = {
    primary: {
        DEFAULT: '#0d4f6e', // Website Primary
        subtle: '#e6f3f8',
        50: '#e6f3f8',
        100: '#cce7f1',
        200: '#99cfe3',
        300: '#66b7d5',
        400: '#339fc7',
        500: '#0087b9',
        600: '#006c94',
        700: '#00516f', // Close to DEFAULT
        800: '#00364a',
        900: '#001b25',
    },
    secondary: {
        DEFAULT: '#f7b32b', // Website Secondary
        light: '#f9c55a',
        dark: '#d99a1c',
        subtle: '#fffbf0',
        50: '#fffbf0',
    },
    background: {
        primary: '#FFFFFF',
        secondary: '#F8FAFC', // Website bg-primary
    },
    text: {
        primary: '#0F172A', // Website text-primary
        secondary: '#475569', // Website text-secondary
        tertiary: '#94A3B8', // Website text-muted
        inverse: '#FFFFFF',
    },
    border: {
        light: '#E2E8F0', // Website border-primary
        DEFAULT: '#CBD5E1',
    },
    status: {
        success: '#16A34A',
        warning: '#D97706',
        error: '#DC2626',
        info: '#2563EB',
    },
    gray: {
        100: '#F1F5F9',
        200: '#E2E8F0',
        300: '#CBD5E1',
        400: '#94A3B8',
        500: '#64748B',
        600: '#475569',
        700: '#334155',
        800: '#1E293B',
        900: '#0F172A',
    },
};

export const typography = {
    fontSize: {
        xs: 12,
        sm: 14,
        base: 16, // Added for compatibility
        md: 16,
        lg: 18,
        xl: 20,
        '2xl': 24,
        '3xl': 32,
    },
    fontWeight: {
        normal: '400',
        medium: '500',
        semibold: '600',
        bold: '700',
    },
    lineHeight: {
        tight: 1.25,
        snug: 1.375,
        normal: 1.5,
        relaxed: 1.625,
        loose: 2,
    },
} as const;
