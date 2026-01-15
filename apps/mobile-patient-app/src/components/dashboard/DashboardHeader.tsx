import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../../store/authStore';
import { theme } from '../../theme';

interface DashboardHeaderProps {
    onSettingsPress?: () => void;
}

export default function DashboardHeader({ onSettingsPress }: DashboardHeaderProps = {}) {
    const { user } = useAuthStore();
    const router = useRouter();

    const getInitials = () => {
        if (user?.name) {
            const names = user.name.split(' ');
            if (names.length >= 2) {
                return (names[0][0] + names[1][0]).toUpperCase();
            }
            return names[0].substring(0, 2).toUpperCase();
        }
        return 'PT';
    };

    return (
        <View style={styles.header}>
            <TouchableOpacity
                style={styles.welcomeContainer}
                onPress={() => router.push('/(tabs)/profile')}
            >
                <View style={styles.avatar}>
                    <Text style={styles.initials}>{getInitials()}</Text>
                </View>
                <View>
                    <Text style={styles.greeting}>Welcome back,</Text>
                    <Text style={styles.name}>{user?.name?.split(' ')[0] || 'Patient'}</Text>
                </View>
            </TouchableOpacity>

            <View style={styles.rightActions}>
                <TouchableOpacity
                    style={styles.iconButton}
                    onPress={() => router.push('/(tabs)/search')}
                >
                    <Ionicons name="search-outline" size={24} color="#1a1a1a" />
                </TouchableOpacity>
                <TouchableOpacity
                    style={styles.iconButton}
                    onPress={() => router.push('/(tabs)/analytics')}
                >
                    <Ionicons name="analytics-outline" size={24} color="#1a1a1a" />
                </TouchableOpacity>
                {onSettingsPress && (
                    <TouchableOpacity
                        style={styles.iconButton}
                        onPress={onSettingsPress}
                    >
                        <Ionicons name="options-outline" size={24} color="#1a1a1a" />
                    </TouchableOpacity>
                )}
                <TouchableOpacity
                    style={styles.notificationButton}
                    onPress={() => router.push('/(tabs)/help/notifications')}
                >
                    <Ionicons name="notifications-outline" size={24} color="#1a1a1a" />
                    <View style={styles.badge} />
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingTop: 20,
        paddingBottom: 20,
        backgroundColor: theme.colors.background,
        borderBottomWidth: 1,
        borderBottomColor: theme.colors.elevation.level2,
    },
    welcomeContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        flex: 1,
    },
    avatar: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: theme.colors.primary.subtle,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: theme.colors.primary + '20',
    },
    initials: {
        fontSize: 18,
        fontWeight: '700',
        color: theme.colors.primary,
    },
    greeting: {
        fontSize: 14,
        color: theme.colors.text.secondary,
        fontWeight: '500',
    },
    name: {
        fontSize: 20,
        fontWeight: '700',
        color: theme.colors.text.primary,
        marginTop: 2,
    },
    rightActions: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    iconButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: theme.colors.elevation.level2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1,
    },
    notificationButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
        position: 'relative',
        borderWidth: 1,
        borderColor: theme.colors.elevation.level2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1,
    },
    badge: {
        position: 'absolute',
        top: 8,
        right: 8,
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: theme.colors.error,
        borderWidth: 2,
        borderColor: '#fff',
    },
});
