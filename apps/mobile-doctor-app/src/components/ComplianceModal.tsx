import React, { useState } from 'react';
import { Modal, View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../theme';
import apiClient from '../services/api/client';

interface ComplianceModalProps {
    isVisible: boolean;
    onAccept: () => void;
}

export const ComplianceModal = ({ isVisible, onAccept }: ComplianceModalProps) => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleAccept = async () => {
        setLoading(true);
        setError(null);
        try {
            await apiClient.post('/api/doctor/compliance', { accepted: true });
            onAccept();
        } catch (err: any) {
            setError(err?.response?.data?.error || 'Failed to submit acceptance. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal visible={isVisible} transparent animationType="fade">
            <View style={styles.overlay}>
                <View style={styles.content}>
                    <View style={styles.header}>
                        <Ionicons name="shield-checkmark" size={32} color={theme.colors.primary} />
                        <Text style={styles.title}>Legal & Compliance</Text>
                    </View>

                    <ScrollView style={styles.scrollArea}>
                        <Text style={styles.sectionTitle}>Medical Opinion Disclaimer</Text>
                        <Text style={styles.text}>
                            By using this platform, you acknowledge that any medical opinion, treatment plan, or advice provided is based solely on the digital records and information shared by the patient.
                            You agree to provide assessments in accordance with the highest clinical standards and local medical regulations.
                        </Text>

                        <Text style={styles.sectionTitle}>Data Privacy & Confidentiality</Text>
                        <Text style={styles.text}>
                            You agree to maintain strict confidentiality of all patient data. Accessing patient records without a clinical requirement, or sharing patient information outside of this platform, is strictly prohibited and may lead to legal action.
                        </Text>

                        <Text style={styles.sectionTitle}>Professional Ethics</Text>
                        <Text style={styles.text}>
                            You warrant that you are a licensed medical professional in good standing. You agree to disclose any conflicts of interest and acknowledge that the platform logs all interactions for quality and legal audit purposes.
                        </Text>

                        <View style={styles.policyBox}>
                            <Ionicons name="information-circle" size={16} color="#007AFF" />
                            <Text style={styles.policyText}>
                                This acknowledgment is valid for 30 days. You will be required to re-verify your compliance periodically.
                            </Text>
                        </View>
                    </ScrollView>

                    {error && <Text style={styles.errorText}>{error}</Text>}

                    <TouchableOpacity
                        style={[styles.button, loading && styles.buttonDisabled]}
                        onPress={handleAccept}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator color="#fff" />
                        ) : (
                            <Text style={styles.buttonText}>I Accept & Acknowledge</Text>
                        )}
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    content: {
        backgroundColor: '#fff',
        borderRadius: 16,
        width: '100%',
        maxHeight: '85%',
        padding: 24,
        elevation: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
    },
    header: {
        alignItems: 'center',
        marginBottom: 20,
    },
    title: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#333',
        marginTop: 8,
    },
    scrollArea: {
        marginBottom: 20,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: '#333',
        marginTop: 16,
        marginBottom: 8,
    },
    text: {
        fontSize: 14,
        lineHeight: 20,
        color: '#666',
        textAlign: 'justify',
    },
    policyBox: {
        backgroundColor: '#F0F7FF',
        padding: 12,
        borderRadius: 8,
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 20,
        gap: 8,
    },
    policyText: {
        fontSize: 12,
        color: '#007AFF',
        flex: 1,
    },
    button: {
        backgroundColor: theme.colors.primary,
        paddingVertical: 16,
        borderRadius: 12,
        alignItems: 'center',
    },
    buttonDisabled: {
        opacity: 0.7,
    },
    buttonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    errorText: {
        color: '#FF3B30',
        fontSize: 14,
        textAlign: 'center',
        marginBottom: 12,
    }
});
