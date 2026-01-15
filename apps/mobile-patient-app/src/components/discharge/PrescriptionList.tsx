import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface Medication {
    name: string;
    dosage: string;
    frequency: string;
    duration: string;
}

interface PrescriptionListProps {
    medications: Medication[];
}

export default function PrescriptionList({ medications }: PrescriptionListProps) {
    return (
        <View style={styles.card}>
            <View style={styles.header}>
                <Ionicons name="medkit-outline" size={20} color="#007AFF" />
                <Text style={styles.title}>Prescribed Medications</Text>
            </View>

            {medications.map((med, index) => (
                <View key={index} style={styles.medRow}>
                    <View style={styles.iconBox}>
                        <Text style={styles.index}>{index + 1}</Text>
                    </View>
                    <View style={styles.info}>
                        <Text style={styles.name}>{med.name}</Text>
                        <Text style={styles.details}>{med.dosage} • {med.frequency}</Text>
                    </View>
                    <View style={styles.durationBadge}>
                        <Text style={styles.durationText}>{med.duration}</Text>
                    </View>
                </View>
            ))}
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
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
        gap: 8,
    },
    title: {
        fontSize: 16,
        fontWeight: '700',
        color: '#1a1a1a',
    },
    medRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
        paddingBottom: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
    },
    iconBox: {
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: '#eff6ff',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    index: {
        fontSize: 12,
        fontWeight: '700',
        color: '#007AFF',
    },
    info: {
        flex: 1,
    },
    name: {
        fontSize: 15,
        fontWeight: '600',
        color: '#333',
        marginBottom: 2,
    },
    details: {
        fontSize: 13,
        color: '#666',
    },
    durationBadge: {
        backgroundColor: '#f3f4f6',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
    },
    durationText: {
        fontSize: 12,
        color: '#4b5563',
        fontWeight: '500',
    },
});
