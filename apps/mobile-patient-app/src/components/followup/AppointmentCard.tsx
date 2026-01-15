import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface AppointmentCardProps {
    date: string;
    time: string;
    doctorName: string;
    type: 'video' | 'in-person';
    status: 'confirmed' | 'pending';
}

export default function AppointmentCard({ date, time, doctorName, type, status }: AppointmentCardProps) {
    return (
        <View style={styles.card}>
            <View style={styles.header}>
                <View style={styles.dateBox}>
                    <Text style={styles.dateText}>{new Date(date).getDate()}</Text>
                    <Text style={styles.monthText}>{new Date(date).toLocaleString('default', { month: 'short' }).toUpperCase()}</Text>
                </View>
                <View style={styles.info}>
                    <Text style={styles.title}>Follow-up with {doctorName}</Text>
                    <Text style={styles.time}>{time}</Text>
                    <View style={styles.typeRow}>
                        <Ionicons
                            name={type === 'video' ? 'videocam' : 'people'}
                            size={14}
                            color="#666"
                        />
                        <Text style={styles.typeText}>
                            {type === 'video' ? 'Video Consultation' : 'In-Person Visit'}
                        </Text>
                    </View>
                </View>
                <View style={[styles.badge, status === 'confirmed' ? styles.confirmed : styles.pending]}>
                    <Text style={[styles.badgeText, status === 'confirmed' ? styles.confirmedText : styles.pendingText]}>
                        {status === 'confirmed' ? 'Confirmed' : 'Pending'}
                    </Text>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 16,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
        borderLeftWidth: 4,
        borderLeftColor: '#007AFF',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
    },
    dateBox: {
        alignItems: 'center',
        backgroundColor: '#eff6ff',
        paddingVertical: 8,
        paddingHorizontal: 12,
        borderRadius: 12,
        minWidth: 60,
    },
    dateText: {
        fontSize: 20,
        fontWeight: '700',
        color: '#007AFF',
    },
    monthText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#007AFF',
    },
    info: {
        flex: 1,
    },
    title: {
        fontSize: 15,
        fontWeight: '600',
        color: '#1a1a1a',
        marginBottom: 4,
    },
    time: {
        fontSize: 14,
        color: '#333',
        marginBottom: 4,
        fontWeight: '500',
    },
    typeRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    typeText: {
        fontSize: 12,
        color: '#666',
    },
    badge: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
    },
    confirmed: {
        backgroundColor: '#ecfdf5',
    },
    pending: {
        backgroundColor: '#ffffb',
    },
    badgeText: {
        fontSize: 10,
        fontWeight: '700',
    },
    confirmedText: {
        color: '#059669',
    },
    pendingText: {
        color: '#d97706',
    },
});
