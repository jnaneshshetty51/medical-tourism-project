import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, Linking } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../theme';

interface CaseManagerProps {
    name: string;
    role: string;
    imageUrl?: string;
    phone: string;
    email: string;
}

export default function CaseManagerWidget({ name, role, imageUrl, phone, email }: CaseManagerProps) {
    const router = useRouter();

    const handleCall = () => {
        Linking.openURL(`tel:${phone}`);
    };

    const handleEmail = () => {
        Linking.openURL(`mailto:${email}`);
    };

    return (
        <View style={styles.container}>
            <Text style={styles.heading}>Your Case Manager</Text>

            <View style={styles.card}>
                <View style={styles.profileInfo}>
                    <View style={styles.avatarContainer}>
                        {imageUrl ? (
                            <Image source={{ uri: imageUrl }} style={styles.avatar} />
                        ) : (
                            <View style={[styles.avatar, styles.placeholderAvatar]}>
                                <Text style={styles.initials}>{name.split(' ').map(n => n[0]).join('').substring(0, 2)}</Text>
                            </View>
                        )}
                        <View style={styles.statusDot} />
                    </View>

                    <View style={styles.details}>
                        <Text style={styles.name}>{name}</Text>
                        <Text style={styles.role}>{role}</Text>
                    </View>
                </View>

                <View style={styles.actions}>
                    <TouchableOpacity style={styles.actionButton} onPress={handleCall}>
                        <View style={[styles.iconBox, { backgroundColor: theme.colors.primary.subtle }]}>
                            <Ionicons name="call" size={20} color={theme.colors.primary} />
                        </View>
                        <Text style={styles.actionLabel}>Call</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.actionButton} onPress={handleEmail}>
                        <View style={[styles.iconBox, { backgroundColor: theme.colors.status.success + '15' }]}>
                            <Ionicons name="mail" size={20} color={theme.colors.status.success} />
                        </View>
                        <Text style={styles.actionLabel}>Email</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.actionButton} onPress={() => router.push('/(tabs)/help/messages')}>
                        <View style={[styles.iconBox, { backgroundColor: theme.colors.secondary.subtle }]}>
                            <Ionicons name="chatbubble-ellipses" size={20} color={theme.colors.secondary} />
                        </View>
                        <Text style={styles.actionLabel}>Chat</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginBottom: 16,
    },
    heading: {
        fontSize: 20,
        fontWeight: '700',
        color: theme.colors.text.primary,
        marginBottom: 12,
        marginLeft: 4,
    },
    card: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
        elevation: 3,
        borderWidth: 1,
        borderColor: theme.colors.elevation.level2,
    },
    profileInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 20,
        gap: 16,
    },
    avatarContainer: {
        position: 'relative',
    },
    avatar: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: '#f0f0f0',
    },
    placeholderAvatar: {
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#E1E9EE',
    },
    initials: {
        fontSize: 20,
        fontWeight: '600',
        color: '#4B5563',
    },
    statusDot: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        width: 14,
        height: 14,
        borderRadius: 7,
        backgroundColor: '#34C759',
        borderWidth: 2,
        borderColor: '#fff',
    },
    details: {
        flex: 1,
    },
    name: {
        fontSize: 19,
        fontWeight: '700',
        color: theme.colors.text.primary,
        marginBottom: 4,
    },
    role: {
        fontSize: 14,
        color: theme.colors.text.secondary,
        fontWeight: '500',
    },
    actions: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        borderTopWidth: 1,
        borderTopColor: theme.colors.elevation.level2,
        paddingTop: 18,
    },
    actionButton: {
        alignItems: 'center',
        gap: 10,
        flex: 1,
    },
    iconBox: {
        width: 48,
        height: 48,
        borderRadius: 24,
        justifyContent: 'center',
        alignItems: 'center',
    },
    actionLabel: {
        fontSize: 12,
        fontWeight: '600',
        color: theme.colors.text.secondary,
    },
});
