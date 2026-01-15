import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface DischargeSummaryCardProps {
    diagnosis: string;
    procedure: string;
    outcome: string;
    dischargedOn: string;
}

export default function DischargeSummaryCard({
    diagnosis,
    procedure,
    outcome,
    dischargedOn
}: DischargeSummaryCardProps) {
    return (
        <View style={styles.card}>
            <Text style={styles.title}>Discharge Summary</Text>

            <View style={styles.row}>
                <View style={styles.item}>
                    <Text style={styles.label}>Diagnosis</Text>
                    <Text style={styles.value}>{diagnosis}</Text>
                </View>
                <View style={styles.item}>
                    <Text style={styles.label}>Discharged On</Text>
                    <Text style={styles.value}>{dischargedOn}</Text>
                </View>
            </View>

            <View style={styles.section}>
                <Text style={styles.label}>Procedure Performed</Text>
                <Text style={styles.value}>{procedure}</Text>
            </View>

            <View style={styles.section}>
                <Text style={styles.label}>Clinical Outcome</Text>
                <Text style={styles.outcomeValue}>{outcome}</Text>
            </View>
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
        fontSize: 18,
        fontWeight: '700',
        color: '#1a1a1a',
        marginBottom: 16,
    },
    row: {
        flexDirection: 'row',
        marginBottom: 16,
        gap: 16,
    },
    item: {
        flex: 1,
    },
    section: {
        marginBottom: 16,
    },
    label: {
        fontSize: 13,
        color: '#666',
        marginBottom: 4,
        fontWeight: '500',
    },
    value: {
        fontSize: 15,
        color: '#1a1a1a',
        fontWeight: '600',
        lineHeight: 20,
    },
    outcomeValue: {
        fontSize: 15,
        color: '#059669',
        fontWeight: '700',
        lineHeight: 20,
    },
});
