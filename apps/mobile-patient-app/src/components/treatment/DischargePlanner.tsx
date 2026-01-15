import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface DischargePlannerProps {
    expectedDate: string;
    readiness: number; // 0 to 100
    doctorName?: string;
}

export default function DischargePlanner({ expectedDate, readiness, doctorName = 'Attending Physician' }: DischargePlannerProps) {
    return (
        <View style={styles.card}>
            <View style={styles.header}>
                <Ionicons name="exit-outline" size={20} color="#059669" />
                <Text style={styles.title}>Discharge Plan</Text>
            </View>

            <Text style={styles.dateLabel}>Expected Discharge</Text>
            <Text style={styles.dateValue}>{expectedDate}</Text>

            <View style={styles.progressContainer}>
                <View style={styles.progressHeader}>
                    <Text style={styles.progressLabel}>Medical Readiness</Text>
                    <Text style={styles.progressValue}>{readiness}%</Text>
                </View>
                <View style={styles.track}>
                    <View style={[styles.fill, { width: `${readiness}%` }]} />
                </View>
            </View>

            <View style={styles.note}>
                <Ionicons name="information-circle" size={16} color="#666" />
                <Text style={styles.noteText}>Subject to final review by {doctorName}.</Text>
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
        borderWidth: 1,
        borderColor: '#d1fae5',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 12,
    },
    title: {
        fontSize: 16,
        fontWeight: '700',
        color: '#059669',
    },
    dateLabel: {
        fontSize: 13,
        color: '#666',
        marginBottom: 4,
    },
    dateValue: {
        fontSize: 20,
        fontWeight: '700',
        color: '#1a1a1a',
        marginBottom: 16,
    },
    progressContainer: {
        marginBottom: 16,
    },
    progressHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 6,
    },
    progressLabel: {
        fontSize: 13,
        color: '#374151',
    },
    progressValue: {
        fontSize: 13,
        fontWeight: '600',
        color: '#059669',
    },
    track: {
        height: 8,
        backgroundColor: '#f0fdf4',
        borderRadius: 4,
        overflow: 'hidden',
    },
    fill: {
        height: '100%',
        backgroundColor: '#34d399',
        borderRadius: 4,
    },
    note: {
        flexDirection: 'row',
        gap: 6,
        alignItems: 'center',
    },
    noteText: {
        fontSize: 12,
        color: '#666',
        fontStyle: 'italic',
    },
});
