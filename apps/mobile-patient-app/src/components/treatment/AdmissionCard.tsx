import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface AdmissionCardProps {
    hospitalName: string;
    roomNumber: string;
    ward: string;
    doctorName: string;
    admissionDate: string;
}

export default function AdmissionCard({
    hospitalName,
    roomNumber,
    ward,
    doctorName,
    admissionDate
}: AdmissionCardProps) {
    return (
        <View style={styles.card}>
            <View style={styles.header}>
                <Ionicons name="business" size={20} color="#007AFF" />
                <Text style={styles.hospitalName}>{hospitalName}</Text>
            </View>

            <View style={styles.grid}>
                <View style={styles.item}>
                    <Text style={styles.label}>Room No.</Text>
                    <Text style={styles.value}>{roomNumber}</Text>
                </View>
                <View style={styles.item}>
                    <Text style={styles.label}>Ward / Block</Text>
                    <Text style={styles.value}>{ward}</Text>
                </View>
                <View style={styles.item}>
                    <Text style={styles.label}>Attending Dr.</Text>
                    <Text style={styles.value}>{doctorName}</Text>
                </View>
                <View style={styles.item}>
                    <Text style={styles.label}>Admitted On</Text>
                    <Text style={styles.value}>{admissionDate}</Text>
                </View>
            </View>

            <View style={styles.badgeContainer}>
                <View style={styles.badge}>
                    <Text style={styles.badgeText}>Visitors: 10AM - 6PM</Text>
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
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
        gap: 8,
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
        paddingBottom: 12,
    },
    hospitalName: {
        fontSize: 16,
        fontWeight: '700',
        color: '#1a1a1a',
    },
    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 16,
    },
    item: {
        width: '47%',
    },
    label: {
        fontSize: 12,
        color: '#666',
        marginBottom: 2,
    },
    value: {
        fontSize: 15,
        fontWeight: '600',
        color: '#1a1a1a',
    },
    badgeContainer: {
        marginTop: 16,
        flexDirection: 'row',
    },
    badge: {
        backgroundColor: '#eff6ff',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
    },
    badgeText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#007AFF',
    },
});
