import { MD3LightTheme, configureFonts } from 'react-native-paper';

export const theme = {
    ...MD3LightTheme,
    colors: {
        ...MD3LightTheme.colors,
        primary: '#4A90E2', // Astra Blue
        secondary: '#FF6B6B', // Astra Coral
        tertiary: '#50E3C2', // Astra Teal
        background: '#F8F9FA', // Light Gray Background
        surface: '#FFFFFF',
        error: '#B00020',
        onPrimary: '#FFFFFF',
        onSecondary: '#FFFFFF',
        onTertiary: '#000000',
        onBackground: '#1A1C1E',
        onSurface: '#1A1C1E',
        elevation: {
            level0: 'transparent',
            level1: '#F3F6F9',
            level2: '#EEF2F6',
            level3: '#E8EDF3',
            level4: '#E3E9F0',
            level5: '#DDE4ED',
        },
    },
    roundness: 12,
    fonts: configureFonts({ config: { fontFamily: 'System' } }), // Use system font for now, ideally 'Inter'
};

export const spacing = {
    xs: 4,
    s: 8,
    m: 16,
    l: 24,
    xl: 32,
    xxl: 48,
};

export const shadows = {
    small: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    medium: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 8,
        elevation: 4,
    },
    large: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.2,
        shadowRadius: 16,
        elevation: 8,
    },
};
