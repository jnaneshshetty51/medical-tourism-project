import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../theme';

interface TimelineProps {
    currentStatus: string;
}

const STEPS = [
    'Enquiry',
    'Reports Submitted',
    'Opinion Ready',
    'Estimate Shared',
    'Hospital Confirmed',
    'Travel & Visa',
    'Treatment Ongoing',
    'Discharged',
    'Follow-up',
    'Closed',
];

export default function CaseTimeline({ currentStatus }: TimelineProps) {
    const currentIndex = STEPS.indexOf(currentStatus);

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Case Timeline</Text>
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                {STEPS.map((step, index) => {
                    const isActive = index === currentIndex;
                    const isCompleted = index < currentIndex;
                    const isPending = index > currentIndex;

                    return (
                        <View key={step} style={styles.stepContainer}>
                            <View style={styles.iconContainer}>
                                <View
                                    style={[
                                        styles.circle,
                                        isActive && styles.activeCircle,
                                        isCompleted && styles.completedCircle,
                                        isPending && styles.pendingCircle,
                                    ]}
                                >
                                    {isCompleted ? (
                                        <Ionicons name="checkmark" size={14} color="#fff" />
                                    ) : (
                                        <View
                                            style={[
                                                styles.innerDot,
                                                isActive && styles.activeInnerDot,
                                                isPending && styles.pendingInnerDot,
                                            ]}
                                        />
                                    )}
                                </View>
                                {index < STEPS.length - 1 && (
                                    <View
                                        style={[
                                            styles.line,
                                            (isCompleted || isActive) ? styles.completedLine : styles.pendingLine,
                                        ]}
                                    />
                                )}
                            </View>
                            <Text
                                style={[
                                    styles.stepLabel,
                                    isActive && styles.activeLabel,
                                    isCompleted && styles.completedLabel,
                                    isPending && styles.pendingLabel,
                                ]}
                            >
                                {step}
                            </Text>
                        </View>
                    );
                })}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#fff',
        paddingVertical: 20,
        marginBottom: 16,
        borderRadius: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
        elevation: 3,
        borderWidth: 1,
        borderColor: theme.colors.elevation.level2,
    },
    title: {
        fontSize: 20,
        fontWeight: '700',
        color: theme.colors.text.primary,
        marginBottom: 20,
        paddingHorizontal: 20,
    },
    scrollContent: {
        paddingHorizontal: 20,
    },
    stepContainer: {
        alignItems: 'flex-start',
        width: 100,
    },
    iconContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
        width: '100%',
    },
    circle: {
        width: 24,
        height: 24,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1,
    },
    activeCircle: {
        backgroundColor: theme.colors.primary.subtle,
        borderWidth: 3,
        borderColor: theme.colors.primary,
        width: 28,
        height: 28,
        borderRadius: 14,
    },
    completedCircle: {
        backgroundColor: theme.colors.primary,
    },
    pendingCircle: {
        backgroundColor: theme.colors.elevation.level1,
        borderWidth: 2,
        borderColor: theme.colors.elevation.level2,
    },
    innerDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
    },
    activeInnerDot: {
        backgroundColor: theme.colors.primary,
    },
    pendingInnerDot: {
        backgroundColor: theme.colors.text.tertiary,
    },
    line: {
        height: 3,
        flex: 1,
        marginLeft: -2,
        marginRight: -4,
    },
    completedLine: {
        backgroundColor: theme.colors.primary,
    },
    pendingLine: {
        backgroundColor: theme.colors.elevation.level2,
    },
    stepLabel: {
        fontSize: 11,
        fontWeight: '600',
        paddingRight: 10,
        textAlign: 'center',
    },
    activeLabel: {
        color: theme.colors.primary,
        fontWeight: '700',
    },
    completedLabel: {
        color: theme.colors.text.primary,
    },
    pendingLabel: {
        color: theme.colors.text.tertiary,
    },
});
