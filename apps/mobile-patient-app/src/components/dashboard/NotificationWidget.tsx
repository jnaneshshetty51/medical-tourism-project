import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { theme, colors } from '@theme';

interface NotificationProps {
    notifications: Array<{
        id: string;
        title: string;
        message: string;
        time: string;
        isRead: boolean;
    }>;
}

export default function NotificationWidget({ notifications }: NotificationProps) {
    const router = useRouter();

    if (!notifications.length) return null;

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.heading}>Recent Updates</Text>
                <TouchableOpacity onPress={() => router.push('/(tabs)/notifications')}>
                    <Text style={styles.seeAll}>See All</Text>
                </TouchableOpacity>
            </View>

            <View style={styles.card}>
                {notifications.map((notif, index) => (
                    <TouchableOpacity
                        key={notif.id}
                        style={[
                            styles.item,
                            index !== notifications.length - 1 && styles.borderBottom
                        ]}
                        onPress={() => router.push('/(tabs)/notifications')}
                    >
                        <View style={styles.iconContainer}>
                            <View style={[styles.dot, !notif.isRead && styles.unreadDot]} />
                            <Ionicons name="notifications-outline" size={20} color="#666" />
                        </View>
                        <View style={styles.content}>
                            <View style={styles.topRow}>
                                <Text style={[styles.title, !notif.isRead && styles.unreadText]} numberOfLines={1}>
                                    {notif.title}
                                </Text>
                                <Text style={styles.time}>{notif.time}</Text>
                            </View>
                            <Text style={styles.message} numberOfLines={1}>
                                {notif.message}
                            </Text>
                        </View>
                    </TouchableOpacity>
                ))}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginBottom: 24,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
        paddingHorizontal: 4,
    },
    heading: {
        fontSize: 20,
        fontWeight: '700',
        color: theme.colors.text.primary,
    },
    seeAll: {
        fontSize: 14,
        color: theme.colors.primary,
        fontWeight: '600',
    },
    card: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
        elevation: 3,
        borderWidth: 1,
        borderColor: theme.colors.elevation.level2,
    },
    item: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        gap: 12,
    },
    borderBottom: {
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
    },
    iconContainer: {
        position: 'relative',
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: '#f5f5f5',
        justifyContent: 'center',
        alignItems: 'center',
    },
    dot: {
        position: 'absolute',
        top: 8,
        right: 8,
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: 'transparent',
    },
    unreadDot: {
        backgroundColor: '#FF3B30',
    },
    content: {
        flex: 1,
    },
    topRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 2,
    },
    title: {
        fontSize: 14,
        color: theme.colors.text.primary,
        fontWeight: '500',
        flex: 1,
        marginRight: 8,
    },
    unreadText: {
        fontWeight: '700',
        color: theme.colors.text.primary,
    },
    time: {
        fontSize: 12,
        color: theme.colors.text.tertiary,
        fontWeight: '500',
    },
    message: {
        fontSize: 13,
        color: theme.colors.text.secondary,
        lineHeight: 18,
    },
});
