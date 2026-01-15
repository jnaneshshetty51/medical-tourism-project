import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { ROUTES } from '../../constants/routes';

interface ConsentCardProps {
    id: string;
    title: string;
    type: string;
    signedAt?: string;
    required: boolean;
}

export default function ConsentCard({ id, title, type, signedAt, required }: ConsentCardProps) {
    const router = useRouter();

    const handlePress = () => {
        router.push(ROUTES.HELP_PROFILE_LEGAL_DETAIL(id));
    };

    return (
        <TouchableOpacity style={styles.card} onPress={handlePress}>
            <View style={styles.iconBox}>
                <Ionicons
                    name={signedAt ? "checkmark-circle" : "alert-circle"}
                    size={24}
                    color={signedAt ? "#059669" : "#d97706"}
                />
            </View>
            <View style={styles.content}>
                <Text style={styles.title}>{title}</Text>
                <Text style={styles.meta}>
                    {required ? 'Mandatory' : 'Optional'} • Version 1.0
                </Text>
            </View>
            <View style={styles.status}>
                {signedAt ? (
                    <View style={styles.signedBadge}>
                        <Text style={styles.signedText}>Signed</Text>
                    </View>
                ) : (
                    <View style={styles.pendingBadge}>
                        <Text style={styles.pendingText}>Action Required</Text>
                    </View>
                )}
                <Ionicons name="chevron-forward" size={20} color="#ccc" style={{ marginTop: 4 }} />
            </View>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 16,
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    iconBox: {
        marginRight: 16,
    },
    content: {
        flex: 1,
    },
    title: {
        fontSize: 16,
        fontWeight: '600',
        color: '#333',
        marginBottom: 4,
    },
    meta: {
        fontSize: 12,
        color: '#666',
    },
    status: {
        alignItems: 'flex-end',
        gap: 4,
    },
    signedBadge: {
        backgroundColor: '#ecfdf5',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
    },
    signedText: {
        fontSize: 10,
        fontWeight: '700',
        color: '#059669',
    },
    pendingBadge: {
        backgroundColor: '#fffbeb',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
        borderWidth: 1,
        borderColor: '#fcd34d',
    },
    pendingText: {
        fontSize: 10,
        fontWeight: '700',
        color: '#d97706',
    },
});
