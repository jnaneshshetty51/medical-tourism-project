import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface PaymentCardProps {
    title: string;
    type: string;
    amount: number;
    currency: string;
    date: string;
    status: 'PENDING' | 'COMPLETED' | 'FAILED' | 'REFUNDED';
    onPress: () => void;
}

export default function PaymentCard({
    title,
    type,
    amount,
    currency,
    date,
    status,
    onPress
}: PaymentCardProps) {

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'PENDING': return '#FF9500';
            case 'COMPLETED': return '#34C759';
            case 'FAILED': return '#FF3B30';
            case 'REFUNDED': return '#8E8E93';
            default: return '#8E8E93';
        }
    };

    return (
        <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
            <View style={styles.header}>
                <View style={styles.info}>
                    <Text style={styles.title}>{title}</Text>
                    <Text style={styles.type}>{type}</Text>
                </View>
                <View style={[styles.badge, { backgroundColor: getStatusColor(status) }]}>
                    <Text style={styles.badgeText}>{status}</Text>
                </View>
            </View>

            <Text style={styles.amount}>
                {currency} {amount.toLocaleString()}
            </Text>

            <View style={styles.footer}>
                <View style={styles.dateRow}>
                    <Ionicons name="calendar-outline" size={14} color="#666" />
                    <Text style={styles.dateText}>{new Date(date).toLocaleDateString()}</Text>
                </View>
                <Ionicons name="chevron-forward" size={16} color="#ccc" />
            </View>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 8,
    },
    info: {
        flex: 1,
        marginRight: 12,
    },
    title: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1a1a1a',
        marginBottom: 4,
    },
    type: {
        fontSize: 12,
        color: '#666',
        textTransform: 'uppercase',
    },
    badge: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
    },
    badgeText: {
        fontSize: 10,
        fontWeight: '700',
        color: '#fff',
    },
    amount: {
        fontSize: 20,
        fontWeight: '700',
        color: '#1a1a1a',
        marginBottom: 12,
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: '#f0f0f0',
    },
    dateRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    dateText: {
        fontSize: 12,
        color: '#666',
    },
});
