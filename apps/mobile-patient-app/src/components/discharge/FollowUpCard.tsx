import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface FollowUpCardProps {
    date: string;
    instructions: string;
}

export default function FollowUpCard({ date, instructions }: FollowUpCardProps) {
    return (
        <View style={styles.card}>
            <Text style={styles.title}>Follow-Up Care</Text>

            <View style={styles.dateBox}>
                <Ionicons name="calendar" size={20} color="#059669" />
                <View>
                    <Text style={styles.dateLabel}>Next Appointment</Text>
                    <Text style={styles.dateValue}>{date}</Text>
                </View>
            </View>

            <Text style={styles.instructions}>{instructions}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 20,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    title: {
        fontSize: 16,
        fontWeight: '700',
        color: '#1a1a1a',
        marginBottom: 16,
    },
    dateBox: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#ecfdf5',
        padding: 12,
        borderRadius: 12,
        gap: 12,
        marginBottom: 16,
    },
    dateLabel: {
        fontSize: 12,
        color: '#065f46',
        marginBottom: 2,
    },
    dateValue: {
        fontSize: 15,
        fontWeight: '700',
        color: '#065f46',
    },
    instructions: {
        fontSize: 14,
        color: '#4b5563',
        lineHeight: 22,
    },
});
