import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface ProcedureStep {
    title: string;
    status: 'completed' | 'current' | 'upcoming';
    date?: string;
    time?: string;
}

interface ProcedureTrackerProps {
    steps: ProcedureStep[];
}

export default function ProcedureTracker({ steps }: ProcedureTrackerProps) {
    return (
        <View style={styles.card}>
            <Text style={styles.title}>Procedure Timeline</Text>

            <View style={styles.timeline}>
                {steps.map((step, index) => (
                    <View key={index} style={styles.stepContainer}>
                        {/* Line */}
                        {index !== steps.length - 1 && (
                            <View style={[styles.line, step.status === 'completed' && styles.lineActive]} />
                        )}

                        {/* Dot */}
                        <View style={[
                            styles.dot,
                            step.status === 'completed' && styles.dotCompleted,
                            step.status === 'current' && styles.dotCurrent
                        ]}>
                            {step.status === 'completed' && <Ionicons name="checkmark" size={12} color="#fff" />}
                            {step.status === 'current' && <View style={styles.innerDot} />}
                        </View>

                        {/* Content */}
                        <View style={styles.content}>
                            <Text style={[
                                styles.stepTitle,
                                (step.status === 'completed' || step.status === 'current') && styles.textActive
                            ]}>
                                {step.title}
                            </Text>
                            {step.date && (
                                <Text style={styles.date}>{step.date} {step.time ? `• ${step.time}` : ''}</Text>
                            )}
                            {step.status === 'current' && (
                                <View style={styles.liveBadge}>
                                    <Text style={styles.liveText}>IN PROGRESS</Text>
                                </View>
                            )}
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
        fontSize: 16,
        fontWeight: '700',
        marginBottom: 20,
        color: '#1a1a1a',
    },
    timeline: {
        paddingLeft: 8,
    },
    stepContainer: {
        flexDirection: 'row',
        paddingBottom: 24,
        position: 'relative',
    },
    line: {
        position: 'absolute',
        left: 11,
        top: 24,
        bottom: 0,
        width: 2,
        backgroundColor: '#f0f0f0',
    },
    lineActive: {
        backgroundColor: '#34C759',
    },
    dot: {
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: '#e5e7eb',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
        borderWidth: 2,
        borderColor: '#fff',
        zIndex: 1,
    },
    dotCompleted: {
        backgroundColor: '#34C759',
    },
    dotCurrent: {
        backgroundColor: '#fff',
        borderColor: '#007AFF',
        borderWidth: 4,
    },
    innerDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#007AFF',
    },
    content: {
        flex: 1,
        marginTop: 2,
    },
    stepTitle: {
        fontSize: 15,
        color: '#9ca3af',
        marginBottom: 2,
        fontWeight: '500',
    },
    textActive: {
        color: '#1f2937',
        fontWeight: '600',
    },
    date: {
        fontSize: 13,
        color: '#6b7280',
    },
    liveBadge: {
        backgroundColor: '#eff6ff',
        alignSelf: 'flex-start',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 4,
        marginTop: 4,
    },
    liveText: {
        fontSize: 11,
        color: '#007AFF',
        fontWeight: '700',
    },
});
