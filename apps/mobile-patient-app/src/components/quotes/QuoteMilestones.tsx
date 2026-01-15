import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface Milestone {
    label: string;
    amount: string;
    percentage: number;
}

interface QuoteMilestonesProps {
    milestones: Milestone[];
}

export default function QuoteMilestones({ milestones }: QuoteMilestonesProps) {
    return (
        <View style={styles.card}>
            <Text style={styles.title}>Payment Schedule</Text>

            <View style={styles.timeline}>
                {milestones.map((item, index) => (
                    <View key={index} style={styles.item}>
                        {/* Line connector */}
                        {index !== milestones.length - 1 && <View style={styles.line} />}

                        <View style={styles.dotContainer}>
                            <View style={styles.dot} />
                        </View>

                        <View style={styles.content}>
                            <Text style={styles.amount}>{item.percentage}% - {item.amount}</Text>
                            <Text style={styles.label}>{item.label}</Text>
                        </View>
                    </View>
                ))}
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
    title: {
        fontSize: 18,
        fontWeight: '700',
        color: '#1a1a1a',
        marginBottom: 20,
    },
    timeline: {
        paddingLeft: 8,
    },
    item: {
        flexDirection: 'row',
        paddingBottom: 24,
        position: 'relative',
    },
    line: {
        position: 'absolute',
        left: 5,
        top: 10,
        bottom: 0,
        width: 2,
        backgroundColor: '#e5e7eb',
    },
    dotContainer: {
        marginRight: 16,
        zIndex: 1,
    },
    dot: {
        width: 12,
        height: 12,
        borderRadius: 6,
        backgroundColor: '#007AFF',
        borderWidth: 2,
        borderColor: '#fff',
        shadowColor: '#007AFF',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.5,
        shadowRadius: 4,
    },
    content: {
        marginTop: -4,
    },
    amount: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1f2937',
        marginBottom: 2,
    },
    label: {
        fontSize: 14,
        color: '#6b7280',
    },
});
