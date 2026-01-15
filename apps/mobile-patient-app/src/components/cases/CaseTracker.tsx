import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import CaseTimeline from '../dashboard/CaseTimeline';

interface CaseTrackerProps {
    status: string;
    slaInfo?: {
        expectedResponse: string;
        nextStep: string;
    };
}

export default function CaseTracker({ status, slaInfo }: CaseTrackerProps) {
    return (
        <View style={styles.container}>
            <Text style={styles.heading}>Case Progress</Text>

            {/* Visual Timeline reused from Dashboard */}
            <CaseTimeline currentStatus={status} />

            {/* SLA / Next Steps Card */}
            <View style={styles.slaCard}>
                <View style={styles.header}>
                    <Ionicons name="time-outline" size={24} color="#007AFF" />
                    <Text style={styles.headerText}>Expected Timeline</Text>
                </View>

                <View style={styles.row}>
                    <Text style={styles.label}>Typical Response Time:</Text>
                    <Text style={styles.value}>{slaInfo?.expectedResponse || '24-48 Hours'}</Text>
                </View>

                <View style={styles.divider} />

                <View style={styles.row}>
                    <Text style={styles.label}>Next Step:</Text>
                    <Text style={styles.value}>{slaInfo?.nextStep || 'Medical Review by Specialist'}</Text>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        margin: 20,
        marginTop: 0,
    },
    heading: {
        fontSize: 18,
        fontWeight: '700',
        color: '#1a1a1a',
        marginBottom: 12,
    },
    slaCard: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
        borderWidth: 1,
        borderColor: '#f0f0f0',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 16,
    },
    headerText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#007AFF',
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    label: {
        fontSize: 14,
        color: '#666',
    },
    value: {
        fontSize: 14,
        fontWeight: '600',
        color: '#1a1a1a',
    },
    divider: {
        height: 1,
        backgroundColor: '#f0f0f0',
        marginVertical: 8,
    },
});
