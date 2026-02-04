import { View, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from 'react-native-paper';

interface GradientBackgroundProps {
    children: React.ReactNode;
}

export const GradientBackground = ({ children }: GradientBackgroundProps) => {
    const theme = useTheme();

    return (
        <LinearGradient
            colors={[theme.colors.primary, '#002E1A', theme.colors.background]}
            locations={[0, 0.4, 1]}
            style={styles.container}
        >
            {children}
        </LinearGradient>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
});
