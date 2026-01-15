import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface VisaStep {
    id: string;
    title: string;
    description: string;
    status: 'pending' | 'completed';
    actionLabel?: string;
    actionType?: 'upload' | 'download' | 'toggle';
}

interface VisaChecklistProps {
    onStatusChange: (status: 'applied' | 'approved') => void;
}

export default function VisaChecklist({ onStatusChange }: VisaChecklistProps) {
    const [steps, setSteps] = useState<VisaStep[]>([
        { id: '1', title: 'Upload Passport', description: 'Upload a clear scan of your passport.', status: 'pending', actionLabel: 'Upload', actionType: 'upload' },
        { id: '2', title: 'Hospital Invitation', description: 'Download the official letter for your visa.', status: 'pending', actionLabel: 'Download', actionType: 'download' },
        { id: '3', title: 'Visa Application', description: 'Mark as done once you have applied.', status: 'pending', actionLabel: 'Mark Applied', actionType: 'toggle' },
        { id: '4', title: 'Visa Approval', description: 'Mark as done once you receive the visa.', status: 'pending', actionLabel: 'Mark Approved', actionType: 'toggle' }
    ]);

    const handleAction = (step: VisaStep) => {
        if (step.status === 'completed') return;

        if (step.actionType === 'upload') {
            Alert.alert("Upload Document", "Mock upload successful!", [{ text: "OK", onPress: () => completeStep(step.id) }]);
        } else if (step.actionType === 'download') {
            Alert.alert("Download Document", "Invitation_Letter.pdf downloaded.", [{ text: "OK", onPress: () => completeStep(step.id) }]);
        } else if (step.actionType === 'toggle') {
            completeStep(step.id);
            if (step.id === '3') onStatusChange('applied');
            if (step.id === '4') onStatusChange('approved');
        }
    };

    const completeStep = (id: string) => {
        setSteps(current => current.map(s => s.id === id ? { ...s, status: 'completed' } : s));
    };

    return (
        <View style={styles.container}>
            <Text style={styles.heading}>Visa Checklist</Text>

            {steps.map((step, index) => (
                <View key={step.id} style={styles.stepContainer}>
                    {/* Connector Line */}
                    {index !== steps.length - 1 && <View style={styles.line} />}

                    <View style={[styles.dot, step.status === 'completed' && styles.activeDot]}>
                        {step.status === 'completed' && <Ionicons name="checkmark" size={12} color="#fff" />}
                    </View>

                    <View style={styles.content}>
                        <Text style={styles.title}>{step.title}</Text>
                        <Text style={styles.desc}>{step.description}</Text>

                        {step.status !== 'completed' && (
                            <TouchableOpacity style={styles.actionButton} onPress={() => handleAction(step)}>
                                <Text style={styles.actionText}>{step.actionLabel}</Text>
                                <Ionicons
                                    name={step.actionType === 'upload' ? 'cloud-upload-outline' : (step.actionType === 'download' ? 'download-outline' : 'checkmark-circle-outline')}
                                    size={16}
                                    color="#007AFF"
                                />
                            </TouchableOpacity>
                        )}
                    </View>
                </View>
            ))}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        padding: 16,
        backgroundColor: '#fff',
        borderRadius: 16,
        marginBottom: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    heading: {
        fontSize: 18,
        fontWeight: '700',
        color: '#1a1a1a',
        marginBottom: 20,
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
    activeDot: {
        backgroundColor: '#34C759',
    },
    content: {
        flex: 1,
        paddingTop: 2,
    },
    title: {
        fontSize: 15,
        fontWeight: '600',
        color: '#333',
        marginBottom: 4,
    },
    desc: {
        fontSize: 13,
        color: '#666',
        marginBottom: 12,
        lineHeight: 18,
    },
    actionButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#eff6ff',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 8,
        alignSelf: 'flex-start',
        gap: 6,
    },
    actionText: {
        fontSize: 13,
        fontWeight: '600',
        color: '#007AFF',
    },
});
